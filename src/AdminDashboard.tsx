import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  Bell,
  BedDouble,
  CalendarDays,
  CheckCheck,
  Clock3,
  DoorOpen,
  Eye,
  Images,
  LayoutDashboard,
  LoaderCircle,
  Lock,
  LogOut,
  Mail,
  Menu,
  Search,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { api, imageUrl, type Booking, type GalleryImage, type Room } from './api'
import AdminGalleryPanel from './AdminGalleryPanel'
import AdminRoomPanel from './AdminRoomPanel'
import BrandLogo from './BrandLogo'
import { LanguageSwitch, useLanguage } from './i18n'

type AdminRoom = Room & { isActive: boolean }
type Tab = 'overview' | 'bookings' | 'rooms' | 'gallery' | 'notifications'
const tokenKey = 'silent-villa-admin-token'

function alertTone() {
  try {
    const AudioContextClass =
      window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(880, context.currentTime)
    oscillator.frequency.setValueAtTime(1046, context.currentTime + 0.14)
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.17, context.currentTime + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.42)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.44)
    oscillator.onended = () => void context.close()
  } catch {
    /* Sound is a convenience; do not block dashboard use. */
  }
}

function Login({ onLogin }: { onLogin: (token: string, email: string) => void }) {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await api.login(email, password)
      onLogin(result.token, result.email)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-[100svh] place-items-center bg-slate-50 px-4 py-6 sm:px-6 sm:py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_28px_90px_rgba(11,19,43,0.12)] sm:rounded-[2rem] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BrandLogo variant="light" size="md" />
          <LanguageSwitch light />
        </div>
        <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-teal sm:mt-8 sm:text-xs">
          {t('Silent Villa · Management')}
        </p>
        <h1 className="mt-2 font-manrope text-3xl text-slate-900 sm:text-4xl">{t('Welcome back.')}</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
          {t('Sign in to manage your rooms, reservations, and guest notifications.')}
        </p>

        <form onSubmit={submit} className="mt-7 space-y-4 sm:mt-8 sm:space-y-5">
          <label className="block">
            <span className="sv-label">{t('Admin email')}</span>
            <div className="relative">
              <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-teal" />
              <input
                className="sv-input sv-input-icon mt-2"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@silentvilla.com"
              />
            </div>
          </label>

          <label className="block">
            <span className="sv-label">{t('Password')}</span>
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-teal" />
              <input
                className="sv-input sv-input-icon mt-2"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
              />
            </div>
          </label>

          {error && (
            <p role="alert" className="break-words rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {t(error)}
            </p>
          )}

          <button
            disabled={busy}
            className="min-h-12 w-full rounded-full bg-brand-teal px-5 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(11,19,43,0.18)] transition hover:bg-brand-teal-hover disabled:opacity-60"
          >
            {busy ? t('Signing in…') : t('Sign in to dashboard')}
          </button>
        </form>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
          <ShieldCheck size={14} className="shrink-0 text-brand-teal" /> {t('Secure administrator access')}
        </p>
      </div>
    </main>
  )
}

export default function AdminDashboard() {
  const { t } = useLanguage()
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey) || '')
  const [email, setEmail] = useState('')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [rooms, setRooms] = useState<AdminRoom[]>([])
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([])
  const [tab, setTab] = useState<Tab>('overview')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [soundOn, setSoundOn] = useState(() => localStorage.getItem('silent-villa-alert-sound') === 'on')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [bookingToDelete, setBookingToDelete] = useState<Booking | null>(null)
  const [deletingBooking, setDeletingBooking] = useState(false)
  const [loading, setLoading] = useState(true)
  const knownIds = useRef<Set<number> | null>(null)
  const audioEnabled = useRef(soundOn)

  useEffect(() => {
    audioEnabled.current = soundOn
    localStorage.setItem('silent-villa-alert-sound', soundOn ? 'on' : 'off')
  }, [soundOn])

  const logout = useCallback(() => {
    localStorage.removeItem(tokenKey)
    setToken('')
    setBookings([])
    setRooms([])
    setGalleryImages([])
    knownIds.current = null
  }, [])

  const refresh = useCallback(
    async (announce = false) => {
      if (!token) return
      try {
        const [newBookings, newRooms, newGallery] = await Promise.all([
          api.bookings(token),
          api.adminRooms(token),
          api.adminGallery(token),
        ])
        if (
          knownIds.current &&
          announce &&
          newBookings.some((booking) => !knownIds.current?.has(booking.id)) &&
          audioEnabled.current
        ) {
          alertTone()
        }
        knownIds.current = new Set(newBookings.map((booking) => booking.id))
        setBookings(newBookings)
        setRooms(newRooms)
        setGalleryImages(newGallery)
      } catch (err) {
        if ((err as Error).message.includes('session') || (err as Error).message.includes('sign in')) logout()
        else setNotice((err as Error).message)
      } finally {
        setLoading(false)
      }
    },
    [logout, token],
  )

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    void refresh()
    const interval = window.setInterval(() => void refresh(true), 12000)
    return () => window.clearInterval(interval)
  }, [refresh, token])

  useEffect(() => {
    if (!bookingToDelete) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deletingBooking) setBookingToDelete(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [bookingToDelete, deletingBooking])

  const onLogin = (newToken: string, adminEmail: string) => {
    localStorage.setItem(tokenKey, newToken)
    setEmail(adminEmail)
    setToken(newToken)
    setLoading(true)
  }

  const unread = bookings.filter((booking) => !booking.notificationRead).length
  const pending = bookings.filter((booking) => booking.status === 'pending').length
  const confirmed = bookings.filter((booking) => booking.status === 'confirmed').length
  const displayed = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          (filter === 'all' || booking.status === filter) &&
          `${booking.name} ${booking.email} ${booking.roomName}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [bookings, filter, search],
  )

  const changeStatus = async (booking: Booking, status: Booking['status']) => {
    try {
      await api.updateBooking(token, booking.id, status)
      await refresh()
      setNotice(t('Booking status updated.'))
    } catch (err) {
      setNotice((err as Error).message)
    }
  }

  const removeBooking = async () => {
    if (!bookingToDelete || deletingBooking) return
    setDeletingBooking(true)
    try {
      await api.deleteBooking(token, bookingToDelete.id)
      setBookings((current) => current.filter((item) => item.id !== bookingToDelete.id))
      if (selectedBooking?.id === bookingToDelete.id) setSelectedBooking(null)
      setBookingToDelete(null)
      setNotice(t('Booking deleted.'))
      await refresh()
    } catch (err) {
      setNotice((err as Error).message)
    } finally {
      setDeletingBooking(false)
    }
  }

  const markNotificationsRead = async () => {
    const ids = bookings.filter((booking) => !booking.notificationRead).map((booking) => booking.id)
    if (!ids.length) return
    try {
      await api.markRead(token, ids)
      await refresh()
    } catch (err) {
      setNotice((err as Error).message)
    }
  }

  if (!token) return <Login onLogin={onLogin} />

  const nav: { id: Tab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays, badge: pending },
    { id: 'rooms', label: 'Rooms', icon: BedDouble },
    { id: 'gallery', label: 'Gallery', icon: Images },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unread },
  ]

  const statusStyle: Record<Booking['status'], string> = {
    pending: 'bg-amber-50 text-amber-700 ring-amber-200',
    confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    cancelled: 'bg-slate-100 text-slate-500 ring-slate-200',
  }

  const formatBookingSchedule = (booking: Booking) => {
    const isShort = booking.stayType === 'short_stay' || booking.checkIn === booking.checkOut
    if (isShort) {
      const hoursLabel =
        booking.checkInTime && booking.checkOutTime
          ? `${booking.checkInTime} → ${booking.checkOutTime}`
          : booking.checkInTime || ''
      const durationLabel = booking.durationHours ? ` (${booking.durationHours}h)` : ''
      return `${booking.checkIn}${hoursLabel ? ` · ${hoursLabel}` : ''}${durationLabel}`
    }
    const arrivalLabel = booking.checkInTime ? ` (${booking.checkInTime})` : ''
    return `${booking.checkIn}${arrivalLabel} → ${booking.checkOut}`
  }

  const formatStayBadge = (booking: Booking) =>
    booking.stayType === 'short_stay' || booking.checkIn === booking.checkOut
      ? t('Short Stay')
      : t('Nightly Stay')

  const bookingTable = (items: Booking[]) => (
    <>
      {/* Mobile & Tablet Card Grid */}
      <div className="grid gap-3.5 md:grid-cols-2 xl:hidden">
        {items.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-slate-200 bg-white px-5 py-12 text-center">
            <CalendarDays className="mx-auto text-slate-300" size={26} />
            <p className="mt-3 text-sm text-slate-500">{t('No bookings to show yet.')}</p>
          </div>
        ) : (
          items.map((booking) => (
            <article
              key={booking.id}
              className="flex min-w-0 flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
            >
              <div>
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{booking.name}</p>
                    {booking.email ? (
                      <a
                        href={`mailto:${booking.email}`}
                        className="mt-1 block break-all text-xs text-slate-500 hover:text-brand-teal"
                      >
                        {booking.email}
                      </a>
                    ) : (
                      <span className="mt-1 block text-xs italic text-slate-400">{t('Not provided')}</span>
                    )}
                    <a href={`tel:${booking.phone}`} className="mt-1 block text-xs font-medium text-slate-500">
                      {booking.phone}
                    </a>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ring-1 ring-inset ${
                      statusStyle[booking.status]
                    }`}
                  >
                    {t(booking.status)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {t('Room & dates')}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 font-medium text-slate-800">
                      <span className="truncate">{booking.roomName}</span>
                      <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-brand-teal">
                        {formatStayBadge(booking)}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatBookingSchedule(booking)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{t('Guests')}</p>
                    <p className="mt-1 font-medium text-slate-700">{booking.guests}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(booking)}
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  <Eye size={14} />
                  {t('Details')}
                </button>
                {booking.status === 'pending' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void changeStatus(booking, 'confirmed')}
                      className="min-h-10 flex-1 rounded-full bg-brand-teal px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-teal-hover"
                    >
                      {t('Confirm')}
                    </button>
                    <button
                      type="button"
                      onClick={() => void changeStatus(booking, 'cancelled')}
                      className="min-h-10 flex-1 rounded-full border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      {t('Decline')}
                    </button>
                  </>
                ) : (
                  <select
                    aria-label={t('Update booking status')}
                    value={booking.status}
                    onChange={(event) => void changeStatus(booking, event.target.value as Booking['status'])}
                    className="sv-input sv-select min-h-10 flex-1 rounded-full py-1.5 pl-3.5 text-xs font-medium capitalize text-slate-700"
                  >
                    <option value="confirmed">{t('confirmed')}</option>
                    <option value="pending">{t('pending')}</option>
                    <option value="cancelled">{t('cancelled')}</option>
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => setBookingToDelete(booking)}
                  aria-label={t('Delete booking')}
                  title={t('Delete booking')}
                  className="inline-flex min-h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Desktop XL Table */}
      <div className="hidden overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xs xl:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              <tr>
                <th className="px-5 py-4">{t('Guest')}</th>
                <th className="px-5 py-4">{t('Room & dates')}</th>
                <th className="px-5 py-4">{t('Guests')}</th>
                <th className="px-5 py-4">{t('Status')}</th>
                <th className="px-5 py-4">{t('Manage')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((booking) => (
                <tr key={booking.id} className="transition hover:bg-slate-50/60">
                  <td className="max-w-[230px] px-5 py-4">
                    <p className="truncate font-semibold text-slate-900">{booking.name}</p>
                    {booking.email ? (
                      <a
                        href={`mailto:${booking.email}`}
                        className="mt-1 block break-all text-xs text-slate-500 hover:text-brand-teal"
                      >
                        {booking.email}
                      </a>
                    ) : (
                      <span className="mt-1 block text-xs italic text-slate-400">{t('Not provided')}</span>
                    )}
                    <a href={`tel:${booking.phone}`} className="mt-0.5 block text-xs text-slate-400">
                      {booking.phone}
                    </a>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-slate-800">{booking.roomName}</p>
                      <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-brand-teal">
                        {formatStayBadge(booking)}
                      </span>
                    </div>
                    <p className="mt-1 whitespace-nowrap text-xs text-slate-500">
                      {formatBookingSchedule(booking)}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-sm font-medium text-slate-600">{booking.guests}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-medium capitalize ring-1 ring-inset ${
                        statusStyle[booking.status]
                      }`}
                    >
                      {t(booking.status)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(booking)}
                        aria-label={t('View details')}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                      >
                        <Eye size={14} /> {t('Details')}
                      </button>
                      {booking.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void changeStatus(booking, 'confirmed')}
                            className="min-h-9 rounded-full bg-brand-teal px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-teal-hover"
                          >
                            {t('Confirm')}
                          </button>
                          <button
                            type="button"
                            onClick={() => void changeStatus(booking, 'cancelled')}
                            className="min-h-9 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            {t('Decline')}
                          </button>
                        </>
                      ) : (
                        <select
                          aria-label={t('Update booking status')}
                          value={booking.status}
                          onChange={(event) => void changeStatus(booking, event.target.value as Booking['status'])}
                          className="sv-input sv-select sv-select-compact min-h-9 rounded-full py-1.5 pl-3 pr-8 text-xs font-medium capitalize text-slate-700"
                        >
                          <option value="confirmed">{t('confirmed')}</option>
                          <option value="pending">{t('pending')}</option>
                          <option value="cancelled">{t('cancelled')}</option>
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={() => setBookingToDelete(booking)}
                        aria-label={t('Delete booking')}
                        title={t('Delete booking')}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="px-6 py-14 text-center">
              <CalendarDays className="mx-auto text-slate-300" size={25} />
              <p className="mt-3 text-sm text-slate-500">{t('No bookings to show yet.')}</p>
            </div>
          )}
        </div>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 lg:pb-0">
      {sidebarOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs lg:hidden"
          aria-label={t('Close menu')}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(276px,calc(100vw-2rem))] flex-col overflow-y-auto bg-brand-navy px-4 py-5 text-white shadow-2xl transition-transform duration-300 sm:px-5 sm:py-6 lg:translate-x-0 lg:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <a href="/" className="flex items-center gap-3">
            <BrandLogo variant="dark" size="sm" />
          </a>
          <button
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-slate-300 hover:bg-white/10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label={t('Close sidebar')}
          >
            <X size={17} />
          </button>
        </div>

        <p className="mb-3 mt-10 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">
          {t('Workspace')}
        </p>

        <nav className="space-y-1.5">
          {nav.map(({ id, label, icon: Icon, badge }) => (
            <button
              key={id}
              onClick={() => {
                setTab(id)
                setSidebarOpen(false)
                if (id === 'notifications') void markNotificationsRead()
              }}
              className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-sm font-medium transition ${
                tab === id
                  ? 'bg-brand-teal text-white shadow-md'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span className="flex-1">{t(label)}</span>
              {Boolean(badge) && (
                <span
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10px] font-bold ${
                    tab === id ? 'bg-brand-navy text-white' : 'bg-white/15 text-slate-100'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-brand-teal">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {t('All systems operational')}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            {t('Bookings sync automatically with your database.')}
          </p>
        </div>

        <button
          onClick={logout}
          className="mt-4 flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/8 hover:text-white"
        >
          <LogOut size={17} /> {t('Sign out')}
        </button>
      </aside>

      <div className="min-w-0 lg:pl-[276px]">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 flex min-h-[68px] flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-slate-200/80 bg-white/95 px-3 py-2 backdrop-blur-xl sm:min-h-[76px] sm:flex-nowrap sm:px-6 sm:py-0 lg:px-10">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <button
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label={t('Open menu')}
            >
              <Menu size={19} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:tracking-[0.2em]">
                <span className="hidden sm:inline">Silent Villa / </span>
                <span className="text-brand-teal">{t(tab)}</span>
              </p>
              <p className="mt-0.5 max-w-[44vw] truncate text-xs font-semibold text-slate-800 sm:max-w-none sm:text-sm">
                {t('Good day')}
                {email ? `, ${email.split('@')[0]}` : ''}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <LanguageSwitch compact light />
            <button
              onClick={() => {
                const next = !soundOn
                setSoundOn(next)
                if (next) alertTone()
              }}
              className={`inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full border p-0 text-xs font-medium transition sm:h-auto sm:w-auto sm:px-3.5 sm:py-2 ${
                soundOn
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
              }`}
              title={t('Sound is only available while the dashboard is open')}
            >
              <span className={`hidden h-1.5 w-1.5 rounded-full sm:inline-block ${soundOn ? 'bg-emerald-500' : 'bg-slate-300'}`} />
              {soundOn ? (
                <>
                  <Volume2 size={15} />
                  <span className="hidden sm:inline">{t('Sound on')}</span>
                </>
              ) : (
                <>
                  <VolumeX size={15} />
                  <span className="hidden sm:inline">{t('Enable sound')}</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setTab('notifications')
                void markNotificationsRead()
              }}
              className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:text-slate-900"
              aria-label={t('Unread notifications')}
            >
              <Bell size={17} />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-teal" />
              )}
            </button>

            <span className="hidden h-10 w-10 place-items-center rounded-full bg-brand-teal font-manrope text-sm font-semibold text-white sm:grid">
              {email ? email[0].toUpperCase() : 'A'}
            </span>
          </div>
        </header>

        <main className="mx-auto min-w-0 max-w-[1500px] px-3 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {notice && (
            <div
              role="status"
              className="mb-5 flex min-w-0 items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-700 shadow-2xs"
            >
              <span className="min-w-0 break-words">{notice}</span>
              <button
                className="shrink-0 rounded-full p-1 hover:bg-black/5"
                onClick={() => setNotice('')}
                aria-label={t('Dismiss message')}
              >
                <X size={15} />
              </button>
            </div>
          )}

          {tab === 'overview' && (
            <>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-teal">
                    {t('Your property at a glance')}
                  </p>
                  <h1 className="mt-2 font-manrope text-4xl tracking-tight sm:text-5xl">{t('Overview')}</h1>
                  <p className="mt-2 text-sm text-slate-500">{t('Here’s what’s happening at Silent Villa today.')}</p>
                </div>
                <button
                  onClick={() => setTab('bookings')}
                  className="inline-flex min-h-11 self-start items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-teal-hover sm:self-auto"
                >
                  {t('View bookings')} <CalendarDays size={15} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 xl:grid-cols-4">
                {[
                  { label: 'Total bookings', value: bookings.length, icon: CalendarDays, note: 'All time' },
                  { label: 'Needs attention', value: pending, icon: Clock3, note: 'Awaiting your response' },
                  { label: 'Confirmed stays', value: confirmed, icon: CheckCheck, note: 'Ready to welcome' },
                  { label: 'Rooms listed', value: rooms.length, icon: DoorOpen, note: 'Available to guests' },
                ].map(({ label, value, icon: Icon, note }, index) => (
                  <div
                    key={label}
                    className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">{t(label)}</p>
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl sm:h-10 sm:w-10 ${
                          index === 1 && value ? 'bg-amber-50 text-amber-700' : 'bg-brand-teal/10 text-brand-teal'
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                    </div>
                    <p className="mt-4 font-manrope text-3xl text-slate-900 sm:mt-5 sm:text-4xl">{value}</p>
                    <p className="mt-1 truncate text-[11px] text-slate-400 sm:text-xs">{t(note)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 grid gap-6 xl:grid-cols-[1.55fr_0.8fr]">
                <section>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="font-manrope text-2xl">{t('Recent bookings')}</h2>
                      <p className="mt-1 text-xs text-slate-500">{t('Latest activity from your guests')}</p>
                    </div>
                    <button
                      onClick={() => setTab('bookings')}
                      className="text-xs font-semibold text-brand-teal hover:text-slate-900"
                    >
                      {t('See all →')}
                    </button>
                  </div>
                  {loading ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
                      {t('Loading bookings…')}
                    </div>
                  ) : (
                    bookingTable(bookings.slice(0, 5))
                  )}
                </section>

                <aside className="rounded-3xl bg-brand-navy p-6 text-white shadow-lg sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-brand-teal">
                      <Bell size={18} />
                    </span>
                    {unread > 0 && (
                      <span className="rounded-full bg-brand-teal px-3 py-1 text-[10px] font-bold text-white">
                        {unread} {t('new')}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-6 font-manrope text-3xl">{t('Stay in the loop.')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {t(
                      'Get a sound alert as soon as a new booking request arrives. Keep this dashboard open and enable sound.',
                    )}
                  </p>
                  <button
                    onClick={() => setSoundOn(true)}
                    className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-teal-hover"
                  >
                    <Volume2 size={15} /> {soundOn ? t('Sound alerts enabled') : t('Enable sound alerts')}
                  </button>
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                      {t('Notification status')}
                    </p>
                    <p className="mt-2 text-sm">
                      {unread ? `${unread} ${t('Bookings need your attention')}` : t('You’re all caught up.')}
                    </p>
                  </div>
                </aside>
              </div>
            </>
          )}

          {tab === 'bookings' && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-teal">
                    {t('Guest management')}
                  </p>
                  <h1 className="mt-2 font-manrope text-4xl sm:text-5xl">{t('Bookings')}</h1>
                  <p className="mt-2 text-sm text-slate-500">
                    {t('Review guest details and manage reservation requests.')}
                  </p>
                </div>
                <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-2xs">
                  {bookings.length} {t('total')}
                </span>
              </div>

              <div className="my-5 flex flex-col gap-3 sm:my-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-md sm:flex-1">
                  <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-teal" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t('Search guest or room')}
                    className="sv-input sv-input-icon rounded-full pr-9"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="flex w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs sm:w-auto sm:rounded-full">
                  {['all', 'pending', 'confirmed', 'cancelled'].map((value) => (
                    <button
                      key={value}
                      onClick={() => setFilter(value)}
                      className={`flex-1 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium capitalize transition sm:flex-none sm:rounded-full ${
                        filter === value ? 'bg-brand-teal text-white shadow-xs' : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {t(value)}
                    </button>
                  ))}
                </div>
              </div>

              {bookingTable(displayed)}
            </>
          )}

          {tab === 'rooms' && (
            <AdminRoomPanel
              token={token}
              rooms={rooms}
              onRefresh={refresh}
              onNotice={setNotice}
              onRoomUpdated={(updatedRoom) =>
                setRooms((current) => current.map((room) => (room.id === updatedRoom.id ? updatedRoom : room)))
              }
            />
          )}

          {tab === 'gallery' && (
            <AdminGalleryPanel token={token} images={galleryImages} onRefresh={refresh} onNotice={setNotice} />
          )}

          {tab === 'notifications' && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-teal">
                    {t('Activity center')}
                  </p>
                  <h1 className="mt-2 font-manrope text-4xl sm:text-5xl">{t('Notifications')}</h1>
                  <p className="mt-2 text-sm text-slate-500">
                    {t('New booking requests appear here automatically.')}
                  </p>
                </div>
                {unread > 0 && (
                  <button
                    onClick={() => void markNotificationsRead()}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                  >
                    <CheckCheck size={15} /> {t('Mark all read')}
                  </button>
                )}
              </div>

              <div className="mt-7 space-y-3">
                {bookings.length === 0 ? (
                  <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
                    <Bell className="mx-auto text-slate-300" size={28} />
                    <p className="mt-4 font-manrope text-2xl">{t('Nothing new just yet.')}</p>
                    <p className="mt-2 text-sm text-slate-500">
                      {t('We’ll let you know when a guest makes a booking.')}
                    </p>
                  </div>
                ) : (
                  bookings.map((booking) => (
                    <button
                      key={booking.id}
                      onClick={() => setTab('bookings')}
                      className={`flex w-full items-start gap-4 rounded-3xl border p-4 text-left shadow-2xs transition hover:border-slate-300 sm:p-5 ${
                        booking.notificationRead ? 'border-slate-200 bg-white' : 'border-brand-teal/40 bg-teal-50/40'
                      }`}
                    >
                      <span
                        className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
                          booking.notificationRead ? 'bg-slate-100 text-slate-500' : 'bg-brand-teal/15 text-brand-teal'
                        }`}
                      >
                        <CalendarDays size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {t('New booking request from')} {booking.name}
                          </span>
                          {!booking.notificationRead && (
                            <span className="rounded-full bg-brand-teal/15 px-2.5 py-0.5 text-[10px] font-semibold text-brand-teal">
                              {t('New')}
                            </span>
                          )}
                        </span>
                        <span className="mt-1 block text-sm text-slate-500">
                          {booking.roomName} ({formatStayBadge(booking)}) · {formatBookingSchedule(booking)} · {booking.guests}{' '}
                          {t(booking.guests === 1 ? 'guest' : 'guests')}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </main>

        {/* Booking Details Modal */}
        {selectedBooking && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-detail-title"
            className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-brand-navy/70 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedBooking(null)
            }}
          >
            <section className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-8 sm:py-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-brand-teal">
                    {t('Booking details')} · #{selectedBooking.id}
                  </p>
                  <h2 id="booking-detail-title" className="mt-1.5 font-manrope text-3xl text-slate-900">
                    {selectedBooking.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  aria-label={t('Close')}
                  className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 hover:bg-slate-100"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="grid gap-6 p-5 sm:grid-cols-[160px_1fr] sm:p-8">
                <img
                  src={imageUrl(selectedBooking.roomImage)}
                  alt={selectedBooking.roomName}
                  className="h-40 w-full rounded-2xl object-cover sm:h-36"
                />
                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {[
                    [t('Email address'), selectedBooking.email || t('Not provided')],
                    [t('Phone number'), selectedBooking.phone],
                    [t('Room'), selectedBooking.roomName],
                    [t('Stay type'), formatStayBadge(selectedBooking)],
                    [t('Schedule'), formatBookingSchedule(selectedBooking)],
                    [t('Status'), t(selectedBooking.status)],
                    [t('Guests'), String(selectedBooking.guests)],
                    [t('Room rate'), `RWF ${Number(selectedBooking.roomPrice).toLocaleString()} / ${t('per night')}`],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">{label}</p>
                      <p className="mt-1 break-words text-sm font-medium text-slate-800">{value}</p>
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                      {t('Special requests')}
                    </p>
                    <p className="mt-1.5 whitespace-pre-wrap rounded-2xl border border-slate-200/80 bg-white p-3.5 text-sm leading-relaxed text-slate-700">
                      {selectedBooking.specialRequests || t('No special requests provided.')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 bg-white px-5 py-4 sm:px-8">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBooking(null)
                    setBookingToDelete(selectedBooking)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50/60 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                >
                  <Trash2 size={14} />
                  {t('Delete booking')}
                </button>
                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  {selectedBooking.status !== 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => {
                        void changeStatus(selectedBooking, 'confirmed')
                        setSelectedBooking((current) => (current ? { ...current, status: 'confirmed' } : null))
                      }}
                      className="rounded-full bg-brand-teal px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-teal-hover"
                    >
                      {t('Confirm')}
                    </button>
                  )}
                  {selectedBooking.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => {
                        void changeStatus(selectedBooking, 'cancelled')
                        setSelectedBooking((current) => (current ? { ...current, status: 'cancelled' } : null))
                      }}
                      className="rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:text-red-600"
                    >
                      {t('Decline')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    className="rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {t('Close')}
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {bookingToDelete && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-booking-title"
            aria-describedby="delete-booking-description"
            className="fixed inset-0 z-[110] grid place-items-center overflow-y-auto bg-brand-navy/70 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !deletingBooking) setBookingToDelete(null)
            }}
          >
            <section className="my-auto w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
              <div className="flex items-start gap-4 p-6 sm:p-7">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-red-50 text-red-600 ring-1 ring-inset ring-red-100">
                  <AlertTriangle size={20} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-red-500">
                    {t('Permanent action')}
                  </p>
                  <h2 id="delete-booking-title" className="mt-1.5 font-manrope text-2xl leading-snug text-slate-900">
                    {t('Delete this booking permanently?')}
                  </h2>
                  <p id="delete-booking-description" className="mt-2 text-sm leading-relaxed text-slate-600">
                    {t('This permanently removes the booking request and the guest’s details. This action cannot be undone.')}
                  </p>
                </div>
              </div>

              <div className="mx-6 rounded-2xl border border-slate-200 bg-white p-4 sm:mx-7">
                <p className="truncate font-semibold text-slate-900">{bookingToDelete.name}</p>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{t('Room')}</dt>
                    <dd className="mt-0.5 truncate font-medium text-slate-700">{bookingToDelete.roomName}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{t('Status')}</dt>
                    <dd className="mt-0.5 font-medium capitalize text-slate-700">{t(bookingToDelete.status)}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{t('Dates')}</dt>
                    <dd className="mt-0.5 font-medium text-slate-700">
                      {bookingToDelete.checkIn} → {bookingToDelete.checkOut}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{t('Booking ID')}</dt>
                    <dd className="mt-0.5 font-mono text-slate-600">#{bookingToDelete.id}</dd>
                  </div>
                </dl>
                {bookingToDelete.status === 'confirmed' && (
                  <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800 ring-1 ring-inset ring-amber-100">
                    {t('This stay is confirmed. Deleting it will release the room for these dates.')}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2.5 p-6 sm:flex-row sm:justify-end sm:p-7">
                <button
                  type="button"
                  autoFocus
                  disabled={deletingBooking}
                  onClick={() => setBookingToDelete(null)}
                  className="min-h-11 rounded-full border border-slate-200 bg-white px-5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  {t('Go back')}
                </button>
                <button
                  type="button"
                  disabled={deletingBooking}
                  onClick={() => void removeBooking()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {deletingBooking ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  {deletingBooking ? t('Deleting…') : t('Yes, delete booking')}
                </button>
              </div>
            </section>
          </div>
        )}

        <footer className="border-t border-slate-200/80 px-5 py-5 text-center text-[11px] text-slate-400 sm:px-8 lg:px-10">
          {t('Silent Villa admin · Booking updates refresh automatically every 12 seconds')}
        </footer>
      </div>

      {/* Mobile Bottom Tab Bar for Effortless One-Handed Dashboard Navigation */}
      <nav
        aria-label="Mobile workspace navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200/90 bg-white/95 px-2 py-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.06)] backdrop-blur-xl lg:hidden"
      >
        {nav.map(({ id, label, icon: Icon, badge }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id)
                if (id === 'notifications') void markNotificationsRead()
              }}
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition ${
                active ? 'font-semibold text-brand-teal' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <span
                className={`relative grid h-7 w-11 place-items-center rounded-full transition ${
                  active ? 'bg-brand-teal text-white' : ''
                }`}
              >
                <Icon size={16} />
                {Boolean(badge) && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-teal px-1 text-[9px] font-bold text-white">
                    {badge}
                  </span>
                )}
              </span>
              <span className="max-w-full truncate px-1">{t(label)}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
