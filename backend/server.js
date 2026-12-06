import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import multer from 'multer'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mysql from 'mysql2/promise'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import crypto from 'node:crypto'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const app = express()
const PORT = process.env.PORT || 3001
const jwtSecret = process.env.JWT_SECRET

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('Set JWT_SECRET to a random value at least 32 characters long.')
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'silent_villa',
  ssl: process.env.DB_SSL === 'true'
    ? {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
        ...(process.env.DB_SSL_CA ? { ca: fs.readFileSync(process.env.DB_SSL_CA) } : {}),
      }
    : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  timezone: 'Z',
})

// Keep uploads and media beneath the public asset directory so the deployed API can serve
// both existing room photos and newly uploaded room/gallery images.
const uploadDir = path.resolve(dirname, '../public/uploads')
const mediaDir = path.resolve(dirname, '../public/media')
fs.mkdirSync(uploadDir, { recursive: true })
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
// CLIENT_ORIGIN accepts a comma-separated list, e.g. "http://localhost:5173,http://localhost:5174",
// so a Vite dev server that picked a different port cannot silently break API requests.
const clientOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
app.use(cors({ origin: clientOrigins }))
app.use(express.json({ limit: '1mb' }))
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  next()
})
app.use('/uploads', express.static(uploadDir, { maxAge: '7d' }))
app.use('/media', express.static(mediaDir, { maxAge: '7d' }))
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }))

const imageStorage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, callback) => {
    const extension = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[file.mimetype] || path.extname(file.originalname).toLowerCase()
    callback(null, `${crypto.randomUUID()}${extension}`)
  },
})
const imageUpload = multer({
  storage: imageStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(new Error('Choose a JPG, PNG, or WebP image.'))
      return
    }
    callback(null, true)
  },
})

function requireAdmin(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' })
  try {
    req.admin = jwt.verify(token, jwtSecret)
    return next()
  } catch {
    return res.status(401).json({ error: 'Your admin session has expired. Please sign in again.' })
  }
}

const emailIsValid = (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const dateIsValid = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}
const timeIsValid = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)

function addHoursToDateTime(dateStr, timeStr, hours) {
  const [hh, mm] = (timeIsValid(timeStr) ? timeStr : '10:00').split(':').map(Number)
  const startMs = Date.parse(`${dateStr}T00:00:00Z`) + (hh * 60 + mm) * 60_000
  const endMs = startMs + Number(hours) * 3_600_000
  const endDate = new Date(endMs)
  const outDate = endDate.toISOString().slice(0, 10)
  const outTime = endDate.toISOString().slice(11, 16)
  return { startMs, endMs, outDate, outTime }
}

function bookingIntervalMs(record) {
  const checkIn = String(record.checkIn || record.check_in).slice(0, 10)
  const checkOut = String(record.checkOut || record.check_out || checkIn).slice(0, 10)
  const stayType = record.stayType || record.stay_type || (checkIn === checkOut ? 'short_stay' : 'overnight')
  const checkInTime = record.checkInTime || record.check_in_time
  const checkOutTime = record.checkOutTime || record.check_out_time
  const durationHours = Number(record.durationHours || record.duration_hours || 0)

  if (stayType === 'short_stay' || checkIn === checkOut) {
    const inTime = timeIsValid(checkInTime) ? checkInTime : '09:00'
    if (durationHours > 0) {
      const { startMs, endMs } = addHoursToDateTime(checkIn, inTime, durationHours)
      return { startMs, endMs }
    }
    const outTime = timeIsValid(checkOutTime) ? checkOutTime : '13:00'
    const startMs = Date.parse(`${checkIn}T${inTime}:00Z`)
    let endMs = Date.parse(`${checkOut}T${outTime}:00Z`)
    if (endMs <= startMs) endMs = startMs + 3 * 3_600_000
    return { startMs, endMs }
  }

  const inTime = timeIsValid(checkInTime) ? checkInTime : '14:00'
  const outTime = timeIsValid(checkOutTime) ? checkOutTime : '11:00'
  const startMs = Date.parse(`${checkIn}T${inTime}:00Z`)
  let endMs = Date.parse(`${checkOut}T${outTime}:00Z`)
  if (endMs <= startMs) endMs = startMs + 12 * 3_600_000
  return { startMs, endMs }
}

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok' })
  } catch {
    res.status(503).json({ status: 'database unavailable' })
  }
})

app.get('/api/rooms', async (_req, res, next) => {
  try {
    const [rooms] = await pool.query('SELECT id, name, price, image_url AS imageUrl, description FROM rooms WHERE is_active = TRUE ORDER BY id ASC')
    res.json(rooms)
  } catch (error) { next(error) }
})

app.get('/api/gallery', async (_req, res, next) => {
  try {
    const [images] = await pool.query('SELECT id, title, alt_text AS altText, image_url AS imageUrl, created_at AS createdAt FROM gallery_images ORDER BY created_at DESC')
    res.json(images)
  } catch (error) { next(error) }
})

app.get('/api/bookings/availability', async (req, res, next) => {
  try {
    const roomId = Number(req.query.roomId)
    const date = String(req.query.date || '').trim()
    if (!Number.isInteger(roomId) || roomId < 1 || !dateIsValid(date)) {
      return res.json([])
    }
    const [rows] = await pool.query(
      `SELECT id, stay_type AS stayType, check_in AS checkIn, check_out AS checkOut,
              check_in_time AS checkInTime, check_out_time AS checkOutTime, duration_hours AS durationHours, status
         FROM bookings
        WHERE room_id = ? AND status IN ('pending', 'confirmed')
          AND check_in <= ? AND check_out >= ?
        ORDER BY check_in ASC, check_in_time ASC`,
      [roomId, date, date],
    )
    res.json(rows)
  } catch (error) {
    next(error)
  }
})

app.post('/api/bookings', async (req, res, next) => {
  const {
    roomId,
    name,
    email,
    phone,
    checkIn,
    checkOut: rawCheckOut,
    guests = 1,
    specialRequests = '',
    stayType: rawStayType,
    checkInTime: rawCheckInTime,
    checkOutTime: rawCheckOutTime,
    durationHours: rawDurationHours,
  } = req.body || {}

  const stayType = ['short_stay', 'long_stay', 'overnight'].includes(rawStayType)
    ? rawStayType
    : rawCheckOut && rawCheckOut === checkIn
      ? 'short_stay'
      : 'overnight'

  const checkInTime = timeIsValid(rawCheckInTime)
    ? rawCheckInTime
    : stayType === 'short_stay'
      ? '10:00'
      : '14:00'

  const durationHours =
    stayType === 'short_stay'
      ? Math.min(Math.max(Number.isInteger(Number(rawDurationHours)) ? Number(rawDurationHours) : 3, 1), 24)
      : null

  let checkOut = typeof rawCheckOut === 'string' && dateIsValid(rawCheckOut) ? rawCheckOut : checkIn
  let checkOutTime = timeIsValid(rawCheckOutTime) ? rawCheckOutTime : stayType === 'short_stay' ? '13:00' : '11:00'

  if (stayType === 'short_stay' && dateIsValid(checkIn)) {
    const computed = addHoursToDateTime(checkIn, checkInTime, durationHours || 3)
    checkOut = computed.outDate
    if (!timeIsValid(rawCheckOutTime)) {
      checkOutTime = computed.outTime
    }
  }

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const invalidEmailType = email !== undefined && email !== null && typeof email !== 'string'
  const invalidEmail = normalizedEmail.length > 0 && (!emailIsValid(normalizedEmail) || normalizedEmail.length > 190)

  if (
    !Number.isInteger(Number(roomId)) ||
    typeof name !== 'string' ||
    !name.trim() ||
    name.trim().length > 120 ||
    invalidEmailType ||
    invalidEmail ||
    typeof phone !== 'string' ||
    !phone.trim() ||
    phone.trim().length > 40 ||
    !dateIsValid(checkIn) ||
    !dateIsValid(checkOut) ||
    !Number.isInteger(Number(guests)) ||
    Number(guests) < 1 ||
    Number(guests) > 20 ||
    typeof specialRequests !== 'string' ||
    specialRequests.length > 2000
  ) {
    return res.status(400).json({ error: 'Please check the required details and try again.' })
  }

  const minAllowedDate = new Date(Date.now() - 14 * 3_600_000).toISOString().slice(0, 10)
  if (checkIn < minAllowedDate || checkOut < checkIn) {
    return res.status(400).json({ error: 'Please choose a valid check-in date and time for your stay.' })
  }
  if (stayType !== 'short_stay' && checkOut <= checkIn) {
    return res.status(400).json({ error: 'For overnight or long stays, please choose a check-out date after check-in, or switch to Short Stay (Hourly) for a same-day visit.' })
  }

  const requestedInterval = bookingIntervalMs({
    stayType,
    checkIn,
    checkOut,
    checkInTime,
    checkOutTime,
    durationHours,
  })

  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [rooms] = await connection.query('SELECT id FROM rooms WHERE id = ? AND is_active = TRUE FOR UPDATE', [Number(roomId)])
    if (!rooms.length) {
      await connection.rollback()
      return res.status(404).json({ error: 'That room is no longer available.' })
    }
    const [candidates] = await connection.query(
      `SELECT id, stay_type AS stayType, check_in AS checkIn, check_out AS checkOut,
              check_in_time AS checkInTime, check_out_time AS checkOutTime, duration_hours AS durationHours
         FROM bookings
        WHERE room_id = ? AND status IN ('pending', 'confirmed')
          AND check_in <= ? AND check_out >= ?`,
      [Number(roomId), checkOut, checkIn],
    )
    const conflicting = candidates.find((existing) => {
      const existingInterval = bookingIntervalMs(existing)
      return requestedInterval.startMs < existingInterval.endMs && requestedInterval.endMs > existingInterval.startMs
    })
    if (conflicting) {
      await connection.rollback()
      const busyWindow =
        conflicting.checkInTime && conflicting.checkOutTime
          ? ` (${conflicting.checkInTime} – ${conflicting.checkOutTime})`
          : ''
      return res.status(409).json({
        error: `This room is already reserved during that time window${busyWindow}. Please choose different hours on the same day or another date.`,
      })
    }
    const [result] = await connection.query(
      `INSERT INTO bookings
        (room_id, guest_name, email, phone, stay_type, check_in, check_out, check_in_time, check_out_time, duration_hours, guests, special_requests)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(roomId),
        name.trim(),
        normalizedEmail,
        phone.trim(),
        stayType,
        checkIn,
        checkOut,
        checkInTime,
        checkOutTime,
        durationHours,
        Number(guests),
        String(specialRequests).trim() || null,
      ],
    )
    await connection.commit()
    res.status(201).json({
      id: result.insertId,
      message: 'Thank you for booking with Silent Villa! To confirm your booking, please pay on *182*8*1*23000737#.',
    })
  } catch (error) {
    await connection.rollback()
    next(error)
  } finally { connection.release() }
})

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const [admins] = await pool.query('SELECT id, email, password_hash FROM admins WHERE email = ? LIMIT 1', [email])
    if (!admins.length || !(await bcrypt.compare(password, admins[0].password_hash))) {
      return res.status(401).json({ error: 'Email or password is incorrect.' })
    }
    const token = jwt.sign({ id: admins[0].id, email: admins[0].email }, jwtSecret, { expiresIn: '12h' })
    res.json({ token, email: admins[0].email })
  } catch (error) { next(error) }
})

app.get('/api/admin/bookings', requireAdmin, async (req, res, next) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.id, b.room_id AS roomId, r.name AS roomName, r.image_url AS roomImage, r.price AS roomPrice,
       b.guest_name AS name, b.email, b.phone, b.stay_type AS stayType,
       b.check_in AS checkIn, b.check_out AS checkOut,
       b.check_in_time AS checkInTime, b.check_out_time AS checkOutTime, b.duration_hours AS durationHours,
       b.guests, b.special_requests AS specialRequests, b.status, b.notification_read AS notificationRead, b.created_at AS createdAt
       FROM bookings b JOIN rooms r ON r.id = b.room_id ORDER BY b.created_at DESC LIMIT 200`,
    )
    res.json(bookings)
  } catch (error) { next(error) }
})

app.patch('/api/admin/bookings/:id/status', requireAdmin, async (req, res, next) => {
  const { status } = req.body || {}
  const bookingId = Number(req.params.id)
  if (!Number.isSafeInteger(bookingId) || bookingId < 1 || !['pending', 'confirmed', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Choose a valid booking and status.' })
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [rows] = await connection.query(
      `SELECT id, room_id AS roomId, stay_type AS stayType, check_in AS checkIn, check_out AS checkOut,
              check_in_time AS checkInTime, check_out_time AS checkOutTime, duration_hours AS durationHours
         FROM bookings WHERE id = ? FOR UPDATE`,
      [bookingId],
    )
    if (!rows.length) {
      await connection.rollback()
      return res.status(404).json({ error: 'Booking not found.' })
    }
    const booking = rows[0]
    if (status !== 'cancelled') {
      await connection.query('SELECT id FROM rooms WHERE id = ? FOR UPDATE', [booking.roomId])
      const targetInterval = bookingIntervalMs(booking)
      const [candidates] = await connection.query(
        `SELECT id, stay_type AS stayType, check_in AS checkIn, check_out AS checkOut,
                check_in_time AS checkInTime, check_out_time AS checkOutTime, duration_hours AS durationHours
           FROM bookings
          WHERE room_id = ? AND id <> ? AND status IN ('pending', 'confirmed')
            AND check_in <= ? AND check_out >= ?`,
        [booking.roomId, bookingId, booking.checkOut, booking.checkIn],
      )
      const hasConflict = candidates.some((existing) => {
        const existingInterval = bookingIntervalMs(existing)
        return targetInterval.startMs < existingInterval.endMs && targetInterval.endMs > existingInterval.startMs
      })
      if (hasConflict) {
        await connection.rollback()
        return res.status(409).json({ error: 'This booking overlaps another active reservation time window and cannot be reopened.' })
      }
    }
    await connection.query('UPDATE bookings SET status = ? WHERE id = ?', [status, bookingId])
    await connection.commit()
    res.json({ message: 'Booking status updated.' })
  } catch (error) {
    await connection.rollback()
    next(error)
  } finally { connection.release() }
})

app.patch('/api/admin/bookings/read', requireAdmin, async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isInteger) : []
    if (ids.length) await pool.query('UPDATE bookings SET notification_read = TRUE WHERE id IN (?)', [ids])
    res.json({ message: 'Notifications marked as read.' })
  } catch (error) { next(error) }
})

app.delete('/api/admin/bookings/:id', requireAdmin, async (req, res, next) => {
  const bookingId = Number(req.params.id)
  if (!Number.isSafeInteger(bookingId) || bookingId < 1) {
    return res.status(400).json({ error: 'Choose a valid booking to delete.' })
  }
  try {
    const [result] = await pool.query('DELETE FROM bookings WHERE id = ?', [bookingId])
    if (!result.affectedRows) return res.status(404).json({ error: 'Booking not found.' })
    res.json({ message: 'Booking deleted.' })
  } catch (error) { next(error) }
})

app.get('/api/admin/rooms', requireAdmin, async (_req, res, next) => {
  try {
    const [rooms] = await pool.query('SELECT id, name, price, image_url AS imageUrl, description, is_active AS isActive, created_at AS createdAt FROM rooms ORDER BY id ASC')
    res.json(rooms.map((room) => ({ ...room, isActive: Boolean(room.isActive) })))
  } catch (error) { next(error) }
})

app.post('/api/admin/rooms', requireAdmin, imageUpload.single('image'), async (req, res, next) => {
  const { name, price, description = '', isActive } = req.body || {}
  if (!name?.trim() || name.trim().length > 120 || !Number.isFinite(Number(price)) || Number(price) <= 0 || String(description).length > 2000 || !req.file) {
    if (req.file) fs.unlink(req.file.path, () => {})
    return res.status(400).json({ error: 'Room name, positive price, and room image are required.' })
  }
  const active = isActive === undefined ? true : ['true', '1'].includes(String(isActive))
  try {
    const imageUrl = `/uploads/${req.file.filename}`
    const [result] = await pool.query('INSERT INTO rooms (name, price, image_url, description, is_active) VALUES (?, ?, ?, ?, ?)', [name.trim(), Number(price), imageUrl, String(description).trim() || null, active])
    res.status(201).json({ id: result.insertId, name: name.trim(), price: Number(price), imageUrl, description, isActive: active })
  } catch (error) {
    fs.unlink(req.file.path, () => {})
    next(error)
  }
})

app.patch('/api/admin/rooms/:id', requireAdmin, imageUpload.single('image'), async (req, res, next) => {
  const id = Number(req.params.id)
  const { name, price, description = '', isActive } = req.body || {}
  if (!Number.isSafeInteger(id) || id < 1) {
    if (req.file) fs.unlink(req.file.path, () => {})
    return res.status(400).json({ error: 'Choose a valid room.' })
  }
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120) {
    if (req.file) fs.unlink(req.file.path, () => {})
    return res.status(400).json({ error: 'Enter a room name between 1 and 120 characters.' })
  }
  if (price === undefined || price === '' || !Number.isFinite(Number(price)) || Number(price) <= 0) {
    if (req.file) fs.unlink(req.file.path, () => {})
    return res.status(400).json({ error: 'Enter a price greater than zero.' })
  }
  if (typeof description !== 'string' || description.length > 2000) {
    if (req.file) fs.unlink(req.file.path, () => {})
    return res.status(400).json({ error: 'Room description must be 2,000 characters or fewer.' })
  }
  if (isActive !== undefined && !['true', 'false', '1', '0'].includes(String(isActive))) {
    if (req.file) fs.unlink(req.file.path, () => {})
    return res.status(400).json({ error: 'Room visibility must be true or false.' })
  }
  try {
    const [existing] = await pool.query('SELECT image_url AS imageUrl, is_active AS isActive FROM rooms WHERE id = ?', [id])
    if (!existing.length) {
      if (req.file) fs.unlink(req.file.path, () => {})
      return res.status(404).json({ error: 'Room not found.' })
    }
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : existing[0].imageUrl
    const active = isActive === undefined
      ? Boolean(existing[0].isActive)
      : ['true', '1'].includes(String(isActive))
    await pool.query('UPDATE rooms SET name = ?, price = ?, description = ?, image_url = ?, is_active = ? WHERE id = ?', [name.trim(), Number(price), String(description).trim() || null, imageUrl, active, id])
    if (req.file && existing[0].imageUrl.startsWith('/uploads/')) {
      fs.unlink(path.join(uploadDir, path.basename(existing[0].imageUrl)), () => {})
    }
    res.json({ id, name: name.trim(), price: Number(price), description: String(description).trim() || null, imageUrl, isActive: active })
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {})
    next(error)
  }
})

app.delete('/api/admin/rooms/:id', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id)
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: 'Choose a valid room.' })
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [existing] = await connection.query('SELECT image_url AS imageUrl FROM rooms WHERE id = ? FOR UPDATE', [id])
    if (!existing.length) {
      await connection.rollback()
      return res.status(404).json({ error: 'Room not found.' })
    }
    await connection.query('DELETE FROM bookings WHERE room_id = ?', [id])
    await connection.query('DELETE FROM rooms WHERE id = ?', [id])
    await connection.commit()
    if (existing[0].imageUrl.startsWith('/uploads/')) fs.unlink(path.join(uploadDir, path.basename(existing[0].imageUrl)), () => {})
    res.json({ message: 'Room deleted.' })
  } catch (error) {
    await connection.rollback()
    next(error)
  } finally { connection.release() }
})

app.get('/api/admin/gallery', requireAdmin, async (_req, res, next) => {
  try {
    const [images] = await pool.query('SELECT id, title, alt_text AS altText, image_url AS imageUrl, created_at AS createdAt FROM gallery_images ORDER BY created_at DESC')
    res.json(images)
  } catch (error) { next(error) }
})

app.post('/api/admin/gallery', requireAdmin, imageUpload.single('image'), async (req, res, next) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : ''
  const altText = typeof req.body?.altText === 'string' ? req.body.altText.trim() : ''
  if (!title || title.length > 160 || altText.length > 250 || !req.file) {
    if (req.file) fs.unlink(req.file.path, () => {})
    return res.status(400).json({ error: 'A title and gallery image are required. Alt text must be under 250 characters.' })
  }
  try {
    const imageUrl = `/uploads/${req.file.filename}`
    const [result] = await pool.query('INSERT INTO gallery_images (title, alt_text, image_url) VALUES (?, ?, ?)', [title, altText || null, imageUrl])
    res.status(201).json({ id: result.insertId, title, altText: altText || null, imageUrl })
  } catch (error) {
    fs.unlink(req.file.path, () => {})
    next(error)
  }
})

app.delete('/api/admin/gallery/:id', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id)
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: 'Choose a valid gallery image.' })
  try {
    const [images] = await pool.query('SELECT image_url AS imageUrl FROM gallery_images WHERE id = ?', [id])
    if (!images.length) return res.status(404).json({ error: 'Gallery image not found.' })
    await pool.query('DELETE FROM gallery_images WHERE id = ?', [id])
    const filename = path.basename(images[0].imageUrl)
    fs.unlink(path.join(uploadDir, filename), (error) => {
      if (error && error.code !== 'ENOENT') console.error('Could not remove gallery image file:', error.message)
    })
    res.json({ message: 'Gallery image removed.' })
  } catch (error) { next(error) }
})

app.use((error, _req, res, _next) => {
  console.error(error)
  if (error instanceof multer.MulterError) return res.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : 'Could not upload image.' })
  if (error.message === 'Choose a JPG, PNG, or WebP image.') return res.status(400).json({ error: error.message })
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

async function start() {
  await pool.query('SELECT 1')
  await pool.query(`CREATE TABLE IF NOT EXISTS gallery_images (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    alt_text VARCHAR(250) NULL,
    image_url VARCHAR(500) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_gallery_created (created_at)
  )`)
  const bookingMigrations = [
    "ALTER TABLE bookings ADD COLUMN stay_type VARCHAR(32) NOT NULL DEFAULT 'overnight'",
    'ALTER TABLE bookings ADD COLUMN check_in_time VARCHAR(10) NULL',
    'ALTER TABLE bookings ADD COLUMN check_out_time VARCHAR(10) NULL',
    'ALTER TABLE bookings ADD COLUMN duration_hours SMALLINT UNSIGNED NULL',
  ]
  for (const sql of bookingMigrations) {
    try {
      await pool.query(sql)
    } catch {
      /* Column already exists */
    }
  }
  const [existingRooms] = await pool.query('SELECT id FROM rooms LIMIT 1')
  if (!existingRooms.length) {
    const defaultRooms = [
      ['Tokyo', 15000, '/media/room-1.jpg', 'Spacious executive room with a tufted king bed, warm lighting, and peaceful ambiance.'],
      ['London', 15000, '/media/si.jpeg', 'Elegant suite featuring a plush king-size bed, modern curtains, and a quiet atmosphere.'],
      ['Paris', 15000, '/media/room-2.jpg', 'Refined guest room with a handcrafted wooden headboard and soft rose-quilted bedding.'],
      ['Convention', 15000, '/media/WhatsApp%20Image%202026-11-11%20at%2000.30.06.jpeg', 'Comfortable executive stay tailored for business and convention guests in Kigali.'],
      ['Muhabura', 10000, '/media/aaka.jpeg', 'Cozy, peaceful room inspired by the Rwandan highlands, crafted for restful nights.'],
      ['Karisimbi', 10000, '/media/WhatsApp%20Image%202026-11-10%20at%2019.54.25.jpeg', 'Quiet sanctuary guest room offering comfort, privacy, and warm hospitality.'],
      ['Inkumburwa', 10000, '/media/room-1.jpg', 'Welcoming guest room designed for a calm and refreshing stay at Silent Villa.'],
      ['Inganji', 10000, '/media/si.jpeg', 'Serene and restful room providing a peaceful home away from home in Kigali.'],
    ]
    for (const [name, price, imageUrl, description] of defaultRooms) {
      await pool.query('INSERT INTO rooms (name, price, image_url, description, is_active) VALUES (?, ?, ?, ?, TRUE)', [name, price, imageUrl, description])
    }
    console.log('Seeded initial 8 Silent Villa rooms.')
  }
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password || password.length < 12) throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.')
  const [admins] = await pool.query('SELECT id FROM admins WHERE email = ?', [email])
  if (!admins.length) {
    const hash = await bcrypt.hash(password, 12)
    await pool.query('INSERT INTO admins (email, password_hash) VALUES (?, ?)', [email, hash])
    console.log(`Created initial admin account: ${email}`)
  }
  app.listen(PORT, () => console.log(`Silent Villa API listening on port ${PORT}`))
}

start().catch((error) => {
  console.error('Could not start API:', error.message)
  process.exit(1)
})
