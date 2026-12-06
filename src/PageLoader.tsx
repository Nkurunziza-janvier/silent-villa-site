import { useEffect, useState } from 'react'
import { PenLine } from 'lucide-react'
import { BrandEmblem } from './BrandLogo'
import { useLanguage } from './i18n'

const loadingWords = [
  'Welcome to Silent Villa…',
  'Preparing your quiet escape…',
  'Where comfort meets silence…',
]

/**
 * Branded loading screen: the wordmark is "written" by a gliding pen,
 * a slim progress line fills, and short loading phrases rotate.
 * `compact` is used as a route-level fallback inside the page.
 */
export default function PageLoader({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage()
  const [wordIndex, setWordIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(
      () => setWordIndex((current) => (current + 1) % loadingWords.length),
      1600,
    )
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div
      className={
        compact
          ? 'grid min-h-[70vh] place-items-center bg-slate-50 px-6'
          : 'grid min-h-[100svh] place-items-center bg-[#FCFCFA] px-6'
      }
    >
      <div role="status" aria-live="polite" className="flex w-full max-w-xs flex-col items-center text-center">
        <BrandEmblem variant="light" className={compact ? 'h-12 w-12' : 'h-16 w-16'} />

        <div className="relative mt-6 inline-block">
          <span
            className={`sv-loader-write font-cormorant font-medium leading-none text-slate-900 ${
              compact ? 'text-2xl' : 'text-4xl sm:text-5xl'
            }`}
          >
            Silent Villa
          </span>
          <PenLine
            aria-hidden="true"
            size={compact ? 14 : 18}
            className="sv-loader-pen absolute -top-2 text-brand-teal"
          />
        </div>

        <span aria-hidden="true" className="mt-6 block h-px w-44 overflow-hidden bg-slate-200">
          <span className="sv-loader-progress block h-full bg-brand-teal" />
        </span>

        <p className="mt-4 min-h-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">
          {t(loadingWords[wordIndex])}
        </p>
      </div>
    </div>
  )
}
