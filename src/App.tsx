import { lazy, Suspense, type ReactNode, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, imageUrl, type GalleryImage, type Room } from './api'
import BrandLogo from './BrandLogo'
import PageLoader from './PageLoader'
import { LanguageSwitch, useLanguage } from './i18n'
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  ChevronDown,
  Clock3,
  Coffee,
  Compass,
  Eye,
  HeartHandshake,
  Lock,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Play,
  ShieldCheck,
  Star,
  Users,
  Wifi,
  X,
} from 'lucide-react'

// Route-level code splitting keeps the public homepage light.
const BookingPage = lazy(() => import('./BookingPage'))
const AdminDashboard = lazy(() => import('./AdminDashboard'))

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Rooms', href: '/rooms' },
  { label: 'Experiences', href: '/#experiences' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Find us', href: '/#location' },
]

const villaVideo = '/media/WhatsApp%20Video%202026-11-10%20at%2019.53.06.mp4'

const heroShowcaseSlides = [
  {
    src: '/media/room-1.jpg',
    title: 'Executive King Suites',
  },
  {
    src: '/media/si.jpeg',
    title: 'Serene Interior Comfort',
  },
  {
    src: '/media/room-2.jpg',
    title: 'Handcrafted Hospitality',
  },
  {
    src: '/media/WhatsApp%20Image%202026-11-10%20at%2019.54.25.jpeg',
    title: 'Peaceful Guesthouse Retreat',
  },
]

function RoomCard({ room }: { room: Room }) {
  const { t } = useLanguage()

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-64 overflow-hidden bg-slate-100">
        <img
          src={imageUrl(room.imageUrl)}
          alt={room.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute right-3.5 top-3.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-sm backdrop-blur-md">
          RWF {Number(room.price).toLocaleString()}{' '}
          <span className="font-normal text-slate-500">/ {t('night')}</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="font-manrope text-xl font-normal text-slate-900">{room.name}</h3>
          <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-slate-600">
            {room.description || t('A comfortable, welcoming room for a peaceful stay.')}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
              <Wifi size={12} className="text-brand-teal" /> {t('High-speed Wi-Fi')}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
              <Coffee size={12} className="text-brand-teal" /> {t('Breakfast & Coffee')}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
              <ShieldCheck size={12} className="text-brand-teal" /> {t('Private Suite')}
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-xs font-medium text-slate-500">{t('Available')}</span>
          <Link
            to={`/book?room=${room.id}`}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-brand-teal px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
          >
            {t('Book this room')} <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  )
}

function RoomsPage() {
  const { t } = useLanguage()
  const [rooms, setRooms] = useState<Room[]>([])
  const [roomsLoading, setRoomsLoading] = useState(true)
  const [roomsError, setRoomsError] = useState('')

  useEffect(() => {
    let active = true
    const loadRooms = () => {
      if (document.visibilityState === 'hidden') return
      api
        .rooms()
        .then((items) => {
          if (active) {
            setRooms(items)
            setRoomsError('')
          }
        })
        .catch((error: Error) => {
          if (active) setRoomsError(error.message)
        })
        .finally(() => {
          if (active) setRoomsLoading(false)
        })
    }
    loadRooms()
    const interval = window.setInterval(loadRooms, 10000)
    window.addEventListener('focus', loadRooms)
    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', loadRooms)
    }
  }, [])

  return (
    <main>
      {/* Centered Dark Subpage Banner matching Luma & Lua */}
      <section className="relative overflow-hidden bg-brand-hero px-4 py-16 text-center text-white sm:px-6 sm:py-24 lg:px-8">
        <img
          src="/media/room-1.jpg"
          alt="Silent Villa guest rooms in Kigali"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/65 to-slate-950/60" />

        <div className="relative z-10 mx-auto max-w-3xl">
          <Reveal>
            <h1 className="font-manrope text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              {t('Make yourself')} {t('at home.')}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {t('Browse our rooms and send a booking request directly to the Silent Villa team.')}
            </p>
            <p className="mt-4 text-xs font-medium text-slate-300">
              <Link to="/" className="transition hover:text-white">
                {t('Home')}
              </Link>{' '}
              <span className="mx-1.5 text-slate-500">/</span>{' '}
              <span className="text-brand-teal">{t('Rooms')}</span>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-slate-50 px-4 py-14 text-slate-800 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
                {t('Find your fit')}
              </p>
              <h2 className="mt-2 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                {t('Rooms made for rest.')}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                {t('Choose a room and send us your dates. Our team will confirm your reservation.')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/book"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-teal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
              >
                <CalendarDays size={15} /> {t('Book your stay')}
              </Link>
              <a
                href="tel:+250796899937"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand-teal bg-white px-5 py-2.5 text-sm font-semibold text-brand-teal transition hover:bg-brand-teal/10"
              >
                <Phone size={15} /> 0796 899 937
              </a>
            </div>
          </div>

          {roomsError && (
            <p
              role="alert"
              className="mt-8 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm"
            >
              {t('Rooms could not be loaded. Please try again in a moment.')}
            </p>
          )}
          {!roomsError && roomsLoading && (
            <p role="status" className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
              {t('Loading available rooms…')}
            </p>
          )}
          {!roomsError && !roomsLoading && rooms.length === 0 && (
            <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
              {t('Room listings are being prepared. Please contact us by phone to arrange your stay.')}
            </p>
          )}
          {!roomsError && !roomsLoading && rooms.length > 0 && (
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-slate-100 bg-white px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
              {t('Planning a visit?')}
            </p>
            <h2 className="mt-2 font-manrope text-2xl font-normal text-slate-900 sm:text-3xl">
              {t('We’ll help you find the right stay in Nyamirambo / Kivugiza.')}
            </h2>
          </div>
          <Link
            to="/book"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-teal px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
          >
            {t('Book a room')} <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  )
}

function GalleryPage({
  gallery,
  galleryLoading,
  galleryError,
  onSelectImage,
}: {
  gallery: GalleryImage[]
  galleryLoading: boolean
  galleryError: string
  onSelectImage: (index: number) => void
}) {
  const { t } = useLanguage()

  return (
    <main>
      {/* Centered Dark Subpage Banner matching Luma & Lua */}
      <section className="relative overflow-hidden bg-brand-hero px-4 py-16 text-center text-white sm:px-6 sm:py-24 lg:px-8">
        <img
          src="/media/si.jpeg"
          alt="Silent Villa interior gallery"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/65 to-slate-950/60" />

        <div className="relative z-10 mx-auto max-w-3xl">
          <Reveal>
            <h1 className="font-manrope text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              {t('A glimpse of')} {t('your stay.')}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {t('Explore photographs added by the Silent Villa team. Select any image to view it up close.')}
            </p>
            <p className="mt-4 text-xs font-medium text-slate-300">
              <Link to="/" className="transition hover:text-white">
                {t('Home')}
              </Link>{' '}
              <span className="mx-1.5 text-slate-500">/</span>{' '}
              <span className="text-brand-teal">{t('Gallery')}</span>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-slate-50 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-center justify-between border-b border-slate-200 pb-4">
            <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
              {t('The villa, in real life')}
            </p>
            {!galleryLoading && !galleryError && (
              <p className="text-sm font-medium text-slate-500">
                {gallery.length} {t('photographs')}
              </p>
            )}
          </div>
          {galleryError ? (
            <p role="alert" className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
              {t('The gallery could not be loaded. Please try again later.')}
            </p>
          ) : galleryLoading ? (
            <p role="status" className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
              {t('Loading gallery…')}
            </p>
          ) : gallery.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600 shadow-sm">
              {t('No photos have been added to the gallery yet.')}
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:auto-rows-[250px] lg:grid-flow-dense lg:grid-cols-12">
              {gallery.map((image, index) => (
                <div
                  key={image.id}
                  className={`rounded-2xl ${
                    index === 0
                      ? 'h-[320px] sm:col-span-2 sm:h-[420px] lg:col-span-7 lg:row-span-2 lg:h-full'
                      : 'h-[240px] lg:col-span-5 lg:h-full'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectImage(index)}
                    aria-label={`Open full-size image: ${image.altText || image.title}`}
                    className="group relative h-full w-full overflow-hidden rounded-2xl border border-slate-100 bg-slate-200 text-left shadow-sm transition hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal"
                  >
                    <img
                      src={imageUrl(image.imageUrl)}
                      alt={image.altText || image.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
                    <span className="absolute bottom-5 left-5 text-white">
                      <span className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-teal">
                        Silent Villa · 0{index + 1}
                      </span>
                      <span className="mt-1 block font-manrope text-xl font-medium">{image.title}</span>
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 flex flex-col gap-4 border-t border-slate-200 pt-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-manrope text-2xl font-normal text-slate-900">
              {t('Seen enough to imagine your stay?')}
            </p>
            <a
              href="tel:+250796899937"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-teal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
            >
              {t('Contact the villa')} <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}

const reviewItems = [
  {
    id: 'nj',
    name: 'Nkurunziza Janvier',
    initials: 'NJ',
    meta: 'Recent guest',
    time: 'Just now',
    isNew: true,
    rating: 5,
    text: 'you are the best i have ever seen good service customer care and respect for you customer really it is beautiful place to feel safe',
    ownerResponse: '',
  },
  {
    id: 'ib',
    name: 'Isiaka Baba Elega',
    initials: 'IB',
    meta: 'Local Guide · 74 reviews · 5 photos',
    time: '6 months ago',
    isNew: false,
    rating: 5,
    text: 'Lodge there and have a good time on my visit to Kigali,well secure and give you a good customer service',
    ownerResponse: 'Thanks',
  },
]

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          strokeWidth={1.5}
          aria-hidden="true"
          className={
            value <= Math.round(rating)
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-200 text-slate-300'
          }
        />
      ))}
    </span>
  )
}

function ReviewsSection() {
  const { t } = useLanguage()
  const total = reviewItems.length
  const average = (reviewItems.reduce((sum, review) => sum + review.rating, 0) / total).toFixed(1)
  const distribution = [5, 4, 3, 2, 1].map((value) => ({
    value,
    count: reviewItems.filter((review) => review.rating === value).length,
  }))

  return (
    <section
      id="reviews"
      className="scroll-mt-24 border-t border-slate-100 bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">{t('Guest stories')}</p>
            <h2 className="mt-2 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {t('Loved by our guests.')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {t('Real words from people who stayed with us in Kigali.')}
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8">
          {/* Rating summary */}
          <Reveal>
            <div className="flex h-full flex-col rounded-2xl border border-slate-100 bg-slate-50 p-6 sm:p-8">
              <div className="flex items-end gap-3">
                <p className="font-manrope text-6xl leading-none text-slate-900">{average}</p>
                <div className="pb-1">
                  <Stars rating={Number(average)} size={16} />
                  <p className="mt-1 text-xs text-slate-500">
                    {total} {t('guest reviews')}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                {distribution.map(({ value, count }) => {
                  const percent = total ? Math.round((count / total) * 100) : 0
                  return (
                    <div key={value} className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="w-3 text-right font-medium text-slate-600">{value}</span>
                      <Star size={12} aria-hidden="true" className="fill-amber-400 text-amber-400" />
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <span
                          className="block h-full rounded-full bg-amber-400"
                          style={{ width: `${percent}%` }}
                        />
                      </span>
                      <span className="w-4 text-right">{count}</span>
                    </div>
                  )
                })}
              </div>

              <a
                href="https://maps.google.com/?q=227V%2BFJ+Kigali"
                target="_blank"
                rel="noreferrer"
                className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-teal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
              >
                {t('Write a review')} <ArrowRight size={15} />
              </a>
              <p className="mt-3 text-center text-[11px] text-slate-400">
                {t('Reviews are hosted on Google Maps.')}
              </p>
            </div>
          </Reveal>

          {/* Review cards */}
          <div className="grid gap-5 sm:gap-6">
            {reviewItems.map((review, index) => (
              <Reveal key={review.id} delay={0.06 * (index + 1)}>
                <article className="h-full rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-teal/10 font-manrope text-sm font-semibold text-brand-teal"
                      >
                        {review.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                          {review.name}
                          {review.isNew && (
                            <span className="rounded-full bg-brand-teal/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                              {t('New')}
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{t(review.meta)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Stars rating={review.rating} size={13} />
                      <p className="mt-1 text-[11px] text-slate-400">{t(review.time)}</p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600">“{review.text}”</p>

                  {review.ownerResponse && (
                    <div className="mt-4 rounded-xl border-l-2 border-brand-teal bg-slate-50 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                        {t('Response from the owner')}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{review.ownerResponse}</p>
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  const { t } = useLanguage()
  const shouldReduceMotion = useReducedMotion()
  const [openQuestion, setOpenQuestion] = useState<number | null>(0)
  const questions = [
    [
      'How do I book a room?',
      'Choose a room and submit the booking request form. The Silent Villa team will contact you to confirm your stay.',
    ],
    [
      'Can multiple guests book the same room on the same day?',
      'Yes. On our booking page, you can select Short Stay (Same-day hourly) to choose your check-in hour and duration, or choose Nightly & Long Stays.',
    ],
    [
      'Where is Silent Villa located?',
      'Silent Villa is located in Nyamirambo / Kivugiza on KN 288 St in Kigali, Rwanda (Google Maps Plus Code: 227V+FJ Kigali).',
    ],
    [
      'How can I contact the team?',
      'Call 0796 899 937 or start a conversation on WhatsApp at +250 796 899 937.',
    ],
    [
      'Can I change or cancel my request?',
      'Please contact Silent Villa directly by phone or WhatsApp, and the team will help with your request.',
    ],
  ]

  return (
    <section id="faqs" className="border-t border-slate-100 bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
            {t('A little help')}
          </p>
          <h2 className="mt-2 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {t('Your questions, answered.')}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 sm:text-base">
            {t('Find the details you need before choosing your room.')}
          </p>
          <a
            href="tel:+250796899937"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand-teal px-5 py-2.5 text-sm font-semibold text-brand-teal transition hover:bg-brand-teal/10"
          >
            {t('Still have a question?')} <Phone size={15} />
          </a>
        </Reveal>

        <div className="space-y-3">
          {questions.map(([question, answer], index) => {
            const isOpen = openQuestion === index
            const answerId = `faq-answer-${index}`
            return (
              <motion.article
                key={question}
                initial={false}
                className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50 shadow-xs transition hover:border-slate-200"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => setOpenQuestion(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <span className="font-manrope text-lg font-medium text-slate-900 sm:text-xl">
                    {t(question)}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition ${
                      isOpen
                        ? 'border-brand-teal bg-brand-teal text-white'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <ChevronDown size={17} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={answerId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-slate-200/70 bg-white px-5 py-4 text-sm leading-relaxed text-slate-600 sm:px-6 sm:py-5 sm:text-base">
                        {t(answer)}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function VillaSite() {
  const { t } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const currentPath = location.pathname.replace(/\/+$/, '') || '/'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  const [villaVideoStarted, setVillaVideoStarted] = useState(false)
  const [villaVideoError, setVillaVideoError] = useState('')
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const [heroSlide, setHeroSlide] = useState(0)
  const [rooms, setRooms] = useState<Room[]>([])
  const [roomsLoading, setRoomsLoading] = useState(true)
  const [roomsError, setRoomsError] = useState('')
  const [gallery, setGallery] = useState<GalleryImage[]>([])
  const [galleryLoading, setGalleryLoading] = useState(true)
  const [galleryError, setGalleryError] = useState('')
  const [quickBook, setQuickBook] = useState({
    checkIn: new Date().toISOString().slice(0, 10),
    stayType: 'long_stay',
    guests: '2',
  })

  const villaVideoRef = useRef<HTMLVideoElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })

  useEffect(() => {
    if (shouldReduceMotion) return
    const timer = window.setInterval(() => {
      setHeroSlide((current) => (current + 1) % heroShowcaseSlides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [shouldReduceMotion])

  useEffect(() => {
    let active = true
    const loadRooms = () => {
      if (document.visibilityState === 'hidden') return
      api
        .rooms()
        .then((items) => {
          if (active) {
            setRooms(items)
            setRoomsError('')
          }
        })
        .catch((error: Error) => {
          if (active) setRoomsError(error.message)
        })
        .finally(() => {
          if (active) setRoomsLoading(false)
        })
    }
    loadRooms()
    const interval = window.setInterval(loadRooms, 10000)
    window.addEventListener('focus', loadRooms)
    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', loadRooms)
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadGallery = () => {
      if (document.visibilityState === 'hidden') return
      api
        .gallery()
        .then((items) => {
          if (active) {
            setGallery(items)
            setGalleryError('')
          }
        })
        .catch((error: Error) => {
          if (active) setGalleryError(error.message)
        })
        .finally(() => {
          if (active) setGalleryLoading(false)
        })
    }
    loadGallery()
    const interval = window.setInterval(loadGallery, 10000)
    window.addEventListener('focus', loadGallery)
    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', loadGallery)
    }
  }, [])

  useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }),
      )
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    setActiveSection(currentPath === '/rooms' ? 'rooms' : currentPath === '/gallery' ? 'gallery' : 'home')
    const updateScrollState = () => setIsScrolled(window.scrollY > 24)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visibleSection) setActiveSection(visibleSection.target.id)
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: [0, 0.2, 0.5] },
    )
    document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section))

    return () => {
      window.removeEventListener('scroll', updateScrollState)
      observer.disconnect()
    }
  }, [currentPath, location.hash])

  useEffect(() => {
    if (selectedImage === null || gallery.length === 0) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedImage(null)
      if (event.key === 'ArrowRight') {
        setSelectedImage((current) => (current === null ? 0 : (current + 1) % gallery.length))
      }
      if (event.key === 'ArrowLeft') {
        setSelectedImage((current) =>
          current === null ? 0 : (current - 1 + gallery.length) % gallery.length,
        )
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [gallery.length, selectedImage])

  const playVillaVideo = async () => {
    const video = villaVideoRef.current
    if (!video) return
    setVillaVideoError('')
    try {
      await video.play()
      setVillaVideoStarted(true)
    } catch {
      setVillaVideoError('The video could not be played. Please try again.')
    }
  }

  const services = [
    {
      title: 'Short Stay',
      desc: 'A comfortable base for short visits and weekend escapes.',
      icon: Compass,
    },
    {
      title: 'Long Stays',
      desc: 'A calm, comfortable setting for longer stays, with kitchen services.',
      icon: BedDouble,
    },
    {
      title: 'Family Stays',
      desc: 'Flexible stays with comfort and privacy for the whole family.',
      icon: Users,
    },
    {
      title: 'Food & Beverages',
      desc: 'Food and beverage options during your stay.',
      icon: Coffee,
    },
    {
      title: 'Massage & Wellness',
      desc: 'Massage and wellness to help you unwind.',
      icon: HeartHandshake,
    },
  ]

  const currentHero = heroShowcaseSlides[heroSlide] || heroShowcaseSlides[0]
  const collagePhotos = [
    gallery[0]?.imageUrl ? imageUrl(gallery[0].imageUrl) : '/media/si.jpeg',
    gallery[1]?.imageUrl ? imageUrl(gallery[1].imageUrl) : '/media/room-2.jpg',
    gallery[2]?.imageUrl ? imageUrl(gallery[2].imageUrl) : '/media/aaka.jpeg',
    gallery[3]?.imageUrl
      ? imageUrl(gallery[3].imageUrl)
      : '/media/WhatsApp%20Image%202026-11-10%20at%2019.54.25.jpeg',
  ]

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <motion.div
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-brand-teal"
        style={{ scaleX: scrollProgress }}
        aria-hidden="true"
      />

      {/* Sticky White Header matching Luma & Lua */}
      <header
        className={`sticky top-0 z-50 border-b border-slate-100 bg-white transition-shadow duration-300 ${
          isScrolled ? 'shadow-md' : 'shadow-sm'
        }`}
      >
        {/* Top Contact Utility Bar */}
        <div className="hidden border-b border-slate-100 bg-white md:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs text-slate-600 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <a href="tel:+250796899937" className="transition hover:text-brand-teal">
                <strong className="font-semibold text-slate-700">Tel:</strong> +250 796 899 937
              </a>
              <span className="text-slate-300">·</span>
              <span>Nyamirambo / Kivugiza, KN 288 St, Kigali</span>
              <span className="text-slate-300">·</span>
              <span>227V+FJ Kigali</span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="https://wa.me/250796899937"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-200"
              >
                <MessageCircle size={13} className="text-brand-teal" />
                <span>WhatsApp · 0796 899 937</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Nav Bar */}
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal"
            aria-label="Silent Villa home"
            onClick={() => setMobileMenuOpen(false)}
          >
            <BrandLogo variant="light" size="md" />
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) => {
              const isCurrent =
                (item.href === '/' && currentPath === '/' && activeSection === 'home') ||
                (item.href === '/rooms' && currentPath === '/rooms') ||
                (item.href === '/gallery' && currentPath === '/gallery') ||
                (item.href.startsWith('/#') && currentPath === '/' && activeSection === item.href.slice(2))
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`nav-link text-sm transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal ${
                    isCurrent ? 'font-semibold text-brand-teal' : 'font-medium text-slate-700 hover:text-brand-teal'
                  }`}
                >
                  {t(item.label)}
                </Link>
              )
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <LanguageSwitch light />
            <Link
              to="/book"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-teal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
            >
              <CalendarDays size={15} /> {t('Book your stay')}
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <span className="hidden min-[360px]:inline-flex">
              <LanguageSwitch compact light />
            </span>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
              onClick={() => setMobileMenuOpen((current) => !current)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
              animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? {} : { opacity: 0, y: -8 }}
              id="mobile-navigation"
              className="absolute inset-x-0 top-full border-t border-slate-100 bg-white shadow-xl lg:hidden"
            >
              <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                      (item.href === '/rooms' && currentPath === '/rooms') ||
                      (item.href === '/' && currentPath === '/') ||
                      (item.href === '/gallery' && currentPath === '/gallery')
                        ? 'bg-brand-teal/10 font-semibold text-brand-teal'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t(item.label)}
                  </Link>
                ))}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link
                    to="/book"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-teal px-4 py-3 text-sm font-semibold text-white"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t('Book your stay')}
                  </Link>
                  <a
                    href="tel:+250796899937"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-teal px-4 py-3 text-sm font-semibold text-brand-teal"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Phone size={15} /> {t('Call to enquire')}
                  </a>
                </div>
                <div className="mt-2 flex justify-center min-[360px]:hidden">
                  <LanguageSwitch compact light />
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {currentPath === '/rooms' ? (
        <RoomsPage />
      ) : currentPath === '/gallery' ? (
        <GalleryPage
          gallery={gallery}
          galleryLoading={galleryLoading}
          galleryError={galleryError}
          onSelectImage={setSelectedImage}
        />
      ) : (
        <main>
          {/* CENTERED FULL-BLEED HERO MATCHING LUMA & LUA */}
          <section
            id="home"
            className="relative isolate flex min-h-[70vh] flex-col items-center justify-center overflow-hidden bg-brand-hero px-4 pt-20 pb-32 text-center text-white sm:px-6 sm:pt-28 sm:pb-36 lg:px-8 2xl:max-h-[900px]"
          >
            <AnimatePresence initial={false}>
              <motion.img
                key={currentHero.src}
                src={currentHero.src}
                alt={currentHero.title}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.03 }}
                animate={{ opacity: 0.48, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="absolute inset-0 -z-20 h-full w-full object-cover"
              />
            </AnimatePresence>

            <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/60 via-slate-900/60 to-slate-950/50" />

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="mx-auto max-w-4xl"
            >
              <h1 className="font-manrope text-3xl font-bold tracking-tight text-white drop-shadow-md sm:text-6xl lg:text-7xl">
                Silent Villa
              </h1>

              <p className="mt-3 font-manrope text-sm font-medium uppercase tracking-[2px] text-slate-200 sm:text-xl">
                {t('Guest House · Kigali')} · {t('Where comfort meets silence')}
              </p>

              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {t(
                  'Welcome to Silent Villa, a peaceful escape where comfort meets calm. Enjoy your stay in a quiet, relaxing environment designed for rest and refreshment.',
                )}
              </p>

              <div className="mx-auto mt-8 grid w-full max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center">
                <a
                  href="#rooms"
                  className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-teal px-4 py-3 text-xs font-semibold text-white shadow-lg transition hover:bg-brand-teal-hover sm:col-auto sm:px-6 sm:text-sm"
                >
                  <BedDouble size={16} /> {t('Explore rooms')}
                </a>
                <Link
                  to="/book"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-2 py-3 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:gap-2 sm:px-6 sm:text-sm"
                >
                  <CalendarDays size={16} className="shrink-0" /> {t('Book your stay')}
                </Link>
                <a
                  href="tel:+250796899937"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-2 py-3 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:gap-2 sm:px-6 sm:text-sm"
                >
                  <Phone size={15} className="shrink-0" /> {t('Call to enquire')}
                </a>
              </div>
            </motion.div>
          </section>

          {/* OVERLAPPING FLOATING RESERVATION BAR (-mt-12) */}
          <div className="relative z-20 mx-auto -mt-12 max-w-5xl px-4 sm:px-6 lg:px-8">
            <form
              onSubmit={(event) => {
                event.preventDefault()
                const params = new URLSearchParams({
                  checkIn: quickBook.checkIn,
                  stayType: quickBook.stayType,
                  guests: quickBook.guests,
                })
                navigate(`/book?${params.toString()}`)
              }}
              className="grid overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xl md:grid-cols-4 md:divide-x md:divide-slate-100"
            >
              <label className="flex cursor-pointer flex-col justify-center border-b border-slate-100 p-4 transition hover:bg-slate-50/70 sm:p-5 md:border-b-0">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <CalendarDays size={13} className="text-brand-teal" /> {t('Check-in')}
                </span>
                <input
                  type="date"
                  value={quickBook.checkIn}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setQuickBook({ ...quickBook, checkIn: e.target.value })}
                  className="mt-1.5 w-full cursor-pointer bg-transparent font-manrope text-base font-semibold text-slate-900 outline-none"
                />
              </label>

              <label className="flex cursor-pointer flex-col justify-center border-b border-slate-100 p-4 transition hover:bg-slate-50/70 sm:p-5 md:border-b-0">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Clock3 size={13} className="text-brand-teal" /> {t('Stay type')}
                </span>
                <select
                  value={quickBook.stayType}
                  onChange={(e) => setQuickBook({ ...quickBook, stayType: e.target.value })}
                  className="mt-1.5 w-full cursor-pointer bg-transparent font-manrope text-base font-semibold text-slate-900 outline-none"
                >
                  <option value="long_stay">{t('Nightly & Long Stays')}</option>
                  <option value="short_stay">{t('Short Stay (Hourly)')}</option>
                </select>
              </label>

              <label className="flex cursor-pointer flex-col justify-center border-b border-slate-100 p-4 transition hover:bg-slate-50/70 sm:p-5 md:border-b-0">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Users size={13} className="text-brand-teal" /> {t('Guests')}
                </span>
                <select
                  value={quickBook.guests}
                  onChange={(e) => setQuickBook({ ...quickBook, guests: e.target.value })}
                  className="mt-1.5 w-full cursor-pointer bg-transparent font-manrope text-lg font-medium text-slate-900 outline-none"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {String(n).padStart(2, '0')} {t(n === 1 ? 'guest' : 'guests')}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col justify-center bg-slate-50/50 p-4 sm:p-5">
                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-brand-teal">
                  <MapPin size={12} /> Nyamirambo / Kivugiza
                </span>
                <button
                  type="submit"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brand-teal px-4 py-2.5 font-manrope text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-brand-teal-hover"
                >
                  {t('Check Room Availability')}
                </button>
              </div>
            </form>
          </div>

          {/* STORY / WELCOME SPLIT SECTION (bg-white) */}
          <section className="bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
            <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
                  {t('Where comfort meets silence')}
                </p>
                <h2 className="mt-3 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  {t('A stay made for Kigali.')}
                </h2>
                <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  <p>
                    {t(
                      'Welcome to Silent Villa in Nyamirambo / Kivugiza — a peaceful guesthouse where comfort meets calm. Reserve a room for a Short Stay (by the hour) or an Overnight / Extended Stay.',
                    )}
                  </p>
                  <p>
                    {t(
                      'Escape the noise of the city and discover true comfort. Every detail is designed for relaxation, privacy, and peace of mind — your perfect home away from home in Kigali.',
                    )}
                  </p>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/rooms"
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-teal px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
                  >
                    {t('Explore rooms')}
                  </Link>
                  <Link
                    to="/book"
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-teal px-6 py-3 text-sm font-semibold text-brand-teal transition hover:bg-brand-teal/10"
                  >
                    {t('Book your stay')}
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <div className="relative">
                  <div className="overflow-hidden rounded-2xl shadow-xl">
                    <img
                      src="/media/room-1.jpg"
                      alt="Silent Villa suite in Nyamirambo, Kigali"
                      className="h-[340px] w-full object-cover sm:h-[460px]"
                    />
                  </div>
                  <div className="mt-4 rounded-xl border border-slate-100 bg-white p-4 shadow-xl sm:absolute sm:bottom-6 sm:-left-6 sm:mt-0 sm:max-w-xs sm:p-5">
                    <p className="text-xs font-semibold text-slate-900">Nyamirambo / Kivugiza · KN 288 St</p>
                    <p className="mt-1 text-xs text-slate-600">
                      {t('Short Stay (Same-day hourly)')} &amp; {t('Nightly & Long Stays')}
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>

          {/* AVAILABLE ROOMS SECTION (bg-slate-50) */}
          <section id="rooms" className="scroll-mt-24 border-t border-slate-100 bg-slate-50 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <div className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
                  {t('Find your fit')}
                </p>
                <h2 className="mt-2 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  {t('Available rooms')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {t('Choose a room and send us your dates. Our team will confirm your reservation.')}
                </p>
              </div>

              {roomsError ? (
                <p role="alert" className="mt-10 rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 shadow-sm">
                  {t('Rooms could not be loaded right now. Please try again shortly.')}
                </p>
              ) : roomsLoading ? (
                <p role="status" className="mt-10 rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
                  {t('Loading available rooms…')}
                </p>
              ) : rooms.length === 0 ? (
                <p className="mt-10 rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 shadow-sm">
                  {t('There are no rooms listed right now. Please check back soon or contact Silent Villa.')}
                </p>
              ) : (
                <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {rooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                      whileInView={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ delay: shouldReduceMotion ? 0 : Math.min(index, 5) * 0.06, duration: 0.5 }}
                    >
                      <RoomCard room={room} />
                    </motion.div>
                  ))}
                </div>
              )}

              <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/rooms"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-900 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  {t('View all rooms')} <ArrowRight size={15} />
                </Link>
                <a
                  href="tel:+250796899937"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-brand-teal hover:text-brand-teal"
                >
                  {t('Ask about a room')} <Phone size={15} />
                </a>
              </div>
            </div>
          </section>

          {/* EXPERIENCES & STAGGERED COLLAGE SPLIT SECTION (bg-white) */}
          <section id="experiences" className="scroll-mt-24 bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
            <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
              {/* Staggered 2x2 Photo Collage matching Luma & Lua */}
              <Reveal>
                <div className="grid grid-cols-2 items-start gap-4">
                  <div className="space-y-4">
                    <div className="overflow-hidden rounded-xl shadow-md">
                      <img
                        src={collagePhotos[0]}
                        alt="Silent Villa suite interior"
                        loading="lazy"
                        className="h-52 w-full object-cover sm:h-64"
                      />
                    </div>
                    <div className="overflow-hidden rounded-xl shadow-md">
                      <img
                        src={collagePhotos[2]}
                        alt="Silent Villa comfortable guest room"
                        loading="lazy"
                        className="h-40 w-full object-cover sm:h-48"
                      />
                    </div>
                  </div>
                  <div className="space-y-4 pt-6">
                    <div className="overflow-hidden rounded-xl shadow-md">
                      <img
                        src={collagePhotos[1]}
                        alt="Handcrafted wooden headboard at Silent Villa"
                        loading="lazy"
                        className="h-40 w-full object-cover sm:h-48"
                      />
                    </div>
                    <div className="overflow-hidden rounded-xl shadow-md">
                      <img
                        src={collagePhotos[3]}
                        alt="Peaceful retreat at Silent Villa"
                        loading="lazy"
                        className="h-52 w-full object-cover sm:h-64"
                      />
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Right Content & Slate-50 Info Box */}
              <Reveal delay={0.08}>
                <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
                  {t('Made for your kind of stay')}
                </p>
                <h2 className="mt-2 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  <span className="block">{t('Stay a night.')}</span>
                  <span className="block">{t('Stay a while.')}</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {t(
                    'Escape the noise of the city and discover true comfort. Every detail is designed for relaxation, privacy, and peace of mind — your perfect home away from home in Kigali.',
                  )}
                </p>

                <div className="mt-6 grid gap-4 rounded-xl border border-slate-100 bg-slate-50 p-5 sm:grid-cols-2">
                  {services.map(({ title, desc, icon: Icon }) => (
                    <div key={title} className="flex items-start gap-3">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-teal/10 text-brand-teal">
                        <Icon size={16} />
                      </span>
                      <div>
                        <h3 className="font-manrope text-sm font-medium text-slate-900">{t(title)}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{t(desc)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/book"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-teal px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
                  >
                    {t('Book your stay')} <ArrowRight size={15} />
                  </Link>
                  <a
                    href="tel:+250796899937"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-teal px-6 py-3 text-sm font-semibold text-brand-teal transition hover:bg-brand-teal/10"
                  >
                    <Phone size={15} /> {t('Call Silent Villa')}
                  </a>
                </div>
              </Reveal>
            </div>
          </section>

          {/* VIDEO TOUR SECTION (bg-slate-50) */}
          <section id="villa-video" className="border-t border-slate-100 bg-slate-50 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <div className="mx-auto max-w-2xl text-center">
                <Reveal>
                  <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
                    {t('A look around')}
                  </p>
                  <h2 className="mt-2 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                    {t('See Silent Villa for yourself.')}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {t('Take a short look at the villa and picture your stay in Kigali.')}
                  </p>
                </Reveal>
              </div>

              <Reveal delay={0.08}>
                <div className="group relative mx-auto mt-10 aspect-video w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-xl">
                  <video
                    ref={villaVideoRef}
                    className="absolute inset-0 h-full w-full object-cover"
                    controls={villaVideoStarted}
                    playsInline
                    preload="metadata"
                    poster="/media/WhatsApp%20Image%202026-11-10%20at%2019.54.25.jpeg"
                    aria-label={t('Video tour of Silent Villa')}
                    onPlay={() => setVillaVideoStarted(true)}
                    onError={() =>
                      setVillaVideoError('The video could not be loaded. Please try again later.')
                    }
                  >
                    <source src={villaVideo} type="video/mp4" />
                  </video>
                  {!villaVideoStarted && (
                    <button
                      type="button"
                      onClick={() => void playVillaVideo()}
                      className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-t from-slate-950/70 via-slate-900/35 to-slate-950/30 text-white transition hover:from-slate-950/80"
                      aria-label={t('Play the Silent Villa video')}
                    >
                      <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-teal text-white shadow-xl transition duration-300 group-hover:scale-110 group-hover:bg-brand-teal-hover sm:h-20 sm:w-20">
                        <Play size={26} fill="currentColor" className="ml-1" />
                      </span>
                      <span className="rounded-lg border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[1.5px] backdrop-blur-sm">
                        {t('Play villa video')}
                      </span>
                    </button>
                  )}
                  {villaVideoError && (
                    <p
                      role="alert"
                      className="absolute inset-x-3 bottom-3 rounded-lg bg-slate-950/85 px-4 py-3 text-center text-xs text-white sm:inset-x-6 sm:bottom-6 sm:text-sm"
                    >
                      {t(villaVideoError)}
                    </p>
                  )}
                </div>
              </Reveal>
            </div>
          </section>

          {/* GALLERY PREVIEW SECTION (bg-white) */}
          <section className="bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
                    {t('A glimpse inside')}
                  </p>
                  <h2 className="mt-2 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                    {t('Made for the moments in between.')}
                  </h2>
                </div>
                <Link
                  to="/gallery"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  {t('Explore the full gallery')} <ArrowRight size={15} />
                </Link>
              </div>
              {galleryError ? (
                <p role="alert" className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  {t('The gallery could not be loaded right now.')}
                </p>
              ) : galleryLoading ? (
                <p role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
                  {t('Loading gallery…')}
                </p>
              ) : gallery.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                  {t('Gallery photos will appear here when they are added by the Silent Villa team.')}
                </p>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {gallery.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedImage(gallery.indexOf(item))}
                      className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-100 bg-slate-100 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <img
                        src={imageUrl(item.imageUrl)}
                        alt={item.altText || item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent opacity-80" />
                      <span className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white">
                        <span className="truncate font-manrope text-base font-medium">{item.title}</span>
                        <Eye size={15} className="shrink-0 text-brand-teal" />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          <ReviewsSection />

          {/* LOCATION & ADDRESS SECTION (bg-slate-50, white card container) */}
          <section id="location" className="scroll-mt-24 border-t border-slate-100 bg-slate-50 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-7xl rounded-2xl border border-slate-100 bg-white p-6 shadow-lg sm:p-10 lg:p-12">
              <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
                <Reveal>
                  <p className="text-xs font-bold uppercase tracking-[2px] text-brand-teal">
                    {t('Find your way')}
                  </p>
                  <h2 className="mt-2 font-manrope text-2xl font-normal leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                    {t('A Kigali welcome awaits in Nyamirambo / Kivugiza.')}
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
                    {t(
                      'Find Silent Villa in Nyamirambo / Kivugiza on KN 288 St in Kigali, or use our Google Maps Plus Code (227V+FJ Kigali) to navigate directly to the guesthouse.',
                    )}
                  </p>

                  <div className="mt-7 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-brand-teal">
                        {t('Your destination')}
                      </p>
                      <p className="mt-1 font-manrope text-lg font-medium text-slate-900">
                        Nyamirambo / Kivugiza
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">KN 288 St, Kigali, Rwanda</p>
                      <p className="mt-1 text-xs text-slate-500">Plus Code: 227V+FJ Kigali</p>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-brand-teal">
                        {t('Direct Reservation')}
                      </p>
                      <p className="mt-1 font-manrope text-lg font-medium text-slate-900">
                        {t('Flexible Stays')}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {t('Reserve online or contact our reception team directly')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href="https://maps.google.com/?q=227V%2BFJ+Kigali"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-teal px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
                    >
                      <MapPin size={16} /> {t('Get directions')}
                    </a>
                    <a
                      href="https://wa.me/250796899937"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand-teal px-6 py-3 text-sm font-semibold text-brand-teal transition hover:bg-brand-teal/10"
                    >
                      <MessageCircle size={16} /> WhatsApp +250 796 899 937
                    </a>
                  </div>
                </Reveal>

                <Reveal delay={0.1}>
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
                    <iframe
                      title="Silent Villa Nyamirambo Kivugiza Kigali Map"
                      src="https://www.google.com/maps?q=227V%2BFJ+Kigali&output=embed"
                      className="h-72 w-full border-0 sm:h-96"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          <FaqSection />
        </main>
      )}

      {/* DARK NAVY FOOTER (#0B132B) MATCHING LUMA & LUA */}
      <footer className="relative overflow-hidden bg-brand-navy px-4 pb-28 pt-14 text-gray-300 sm:px-6 sm:py-16 lg:px-8">
        <img
          src="/media/room-1.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10 mix-blend-luminosity"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/90 to-brand-navy/95" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <BrandLogo variant="dark" size="lg" showTagline />
              <p className="mt-5 max-w-md text-sm leading-relaxed text-gray-300">
                {t('Guest rooms in Nyamirambo / Kivugiza, Kigali. Choose a room and book directly with Silent Villa.')}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href="https://wa.me/250796899937"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-teal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-teal-hover"
                >
                  <MessageCircle size={16} /> WhatsApp · 0796 899 937
                </a>
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  {t('Book your stay')}
                </Link>
              </div>
            </div>

            <div>
              <p className="font-manrope text-base font-semibold text-white">{t('Contact')}</p>
              <ul className="mt-4 space-y-3 text-sm text-gray-300">
                <li className="flex items-start gap-2.5">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-brand-teal" />
                  <span>Nyamirambo / Kivugiza · KN 288 St, Kigali (227V+FJ)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone size={16} className="shrink-0 text-brand-teal" />
                  <a href="tel:+250796899937" className="transition hover:text-white">
                    +250 796 899 937
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <MessageCircle size={16} className="shrink-0 text-brand-teal" />
                  <a
                    href="https://wa.me/250796899937"
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-white"
                  >
                    WhatsApp
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-manrope text-base font-semibold text-white">{t('Quick Links')}</p>
              <ul className="mt-4 space-y-2.5 text-sm text-gray-300">
                <li>
                  <Link to="/" className="transition hover:text-white">
                    {t('Home')}
                  </Link>
                </li>
                <li>
                  <Link to="/rooms" className="transition hover:text-white">
                    {t('Rooms')}
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="transition hover:text-white">
                    {t('Gallery')}
                  </Link>
                </li>
                <li>
                  <Link to="/book" className="transition hover:text-white">
                    {t('Book a room')}
                  </Link>
                </li>
                <li>
                  <a
                    href="https://maps.google.com/?q=227V%2BFJ+Kigali"
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-white"
                  >
                    {t('Get directions')}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-gray-800 pt-8 text-sm text-gray-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Silent Villa Guest House · Nyamirambo / Kivugiza, Kigali.</p>
            <div className="flex items-center gap-5">
              <Link to="/admin" className="inline-flex items-center gap-1.5 text-gray-400 transition hover:text-white">
                <Lock size={13} /> {t('Staff Login')}
              </Link>
              <a href="tel:+250796899937" className="inline-flex items-center gap-1.5 text-brand-teal transition hover:text-white">
                <Phone size={14} /> {t('Call to enquire')}
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Quick Contact Bar */}
      <AnimatePresence>
        {isScrolled && !mobileMenuOpen && selectedImage === null && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? {} : { opacity: 0, y: 18 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-[45] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
          >
            <nav
              aria-label="Quick contact"
              className="pointer-events-auto mx-auto flex max-w-lg gap-2 rounded-xl border border-slate-200 bg-white/95 p-2 shadow-xl backdrop-blur-xl"
            >
              <a
                href="https://wa.me/250796899937"
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-navy px-3 text-white transition hover:bg-slate-800"
              >
                <MessageCircle size={18} strokeWidth={1.8} className="text-brand-teal" />
                <span className="text-sm font-semibold">WhatsApp</span>
              </a>
              <a
                href="tel:+250796899937"
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-teal px-3 text-white transition hover:bg-brand-teal-hover"
              >
                <Phone size={17} strokeWidth={1.8} />
                <span className="text-sm font-semibold">Call · 0796 899 937</span>
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {selectedImage !== null && gallery[selectedImage] && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={shouldReduceMotion ? {} : { opacity: 1 }}
            exit={shouldReduceMotion ? {} : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Photo gallery"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-navy/90 p-4 backdrop-blur-md"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={shouldReduceMotion ? false : { scale: 0.96, opacity: 0 }}
              animate={shouldReduceMotion ? {} : { scale: 1, opacity: 1 }}
              exit={shouldReduceMotion ? {} : { scale: 0.96, opacity: 0 }}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close image"
                className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900/80 text-white backdrop-blur-sm transition hover:bg-slate-900"
                onClick={() => setSelectedImage(null)}
              >
                <X size={18} />
              </button>

              <img
                src={imageUrl(gallery[selectedImage].imageUrl)}
                alt={gallery[selectedImage].altText || gallery[selectedImage].title}
                className="h-[70vh] w-full bg-black object-contain"
              />

              <div className="flex items-center justify-between gap-4 bg-brand-navy px-5 py-3.5 text-sm text-slate-200">
                <p>
                  {gallery[selectedImage].title}
                  <span className="ml-2 text-xs text-slate-400">
                    {String(selectedImage + 1).padStart(2, '0')} / {gallery.length}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous image"
                    className="rounded-lg border border-white/15 px-3.5 py-1.5 text-xs transition hover:bg-white/10"
                    onClick={() =>
                      setSelectedImage((current) =>
                        current === null ? 0 : (current - 1 + gallery.length) % gallery.length,
                      )
                    }
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    className="rounded-lg border border-white/15 px-3.5 py-1.5 text-xs transition hover:bg-white/10"
                    onClick={() =>
                      setSelectedImage((current) => (current === null ? 0 : (current + 1) % gallery.length))
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const currentPath = location.pathname.replace(/\/+$/, '') || '/'
  const [bootPhase, setBootPhase] = useState<'visible' | 'leaving' | 'done'>('visible')

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setBootPhase('leaving'), 1300)
    const doneTimer = window.setTimeout(() => setBootPhase('done'), 1800)
    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(doneTimer)
    }
  }, [])

  return (
    <>
      {bootPhase !== 'done' && (
        <div
          aria-hidden={bootPhase === 'leaving'}
          className={`fixed inset-0 z-[200] transition-opacity duration-500 ${
            bootPhase === 'leaving' ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <PageLoader />
        </div>
      )}

      {currentPath === '/admin' ? (
        <Suspense fallback={<PageLoader compact />}>
          <AdminDashboard />
        </Suspense>
      ) : currentPath === '/book' ? (
        <Suspense fallback={<PageLoader compact />}>
          <BookingPage />
        </Suspense>
      ) : (
        <VillaSite />
      )}
    </>
  )
}
