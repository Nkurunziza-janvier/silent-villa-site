import { useId, type SVGProps } from 'react'

type BrandLogoProps = {
  /** `dark` = for dark navy/slate backgrounds, `light` = for white/light backgrounds */
  variant?: 'dark' | 'light'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  /** Optional subtitle below the wordmark */
  showSubtitle?: boolean
  /** Optional italic signature tagline */
  showTagline?: boolean
}

/**
 * Circular Silent Villa emblem: a symmetric villa with a pitched roof,
 * a rising sun and the Kigali hills, drawn in fine linework.
 * Crisp teal on light surfaces, crisp white/teal on dark surfaces.
 */
export function BrandEmblem({
  variant = 'light',
  className,
  ...props
}: SVGProps<SVGSVGElement> & { variant?: 'dark' | 'light' }) {
  const rawId = useId().replace(/:/g, '')
  const strokeId = `sv-stroke-${rawId}`
  const isDark = variant === 'dark'

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id={strokeId} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? '#FFFFFF' : '#4A9B9B'} />
          <stop offset="100%" stopColor={isDark ? '#A5D8D8' : '#357676'} />
        </linearGradient>
      </defs>

      {/* Fine double ring */}
      <circle
        cx="32"
        cy="32"
        r="30"
        fill={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(74,155,155,0.04)'}
        stroke={`url(#${strokeId})`}
        strokeWidth="1.3"
      />
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke={isDark ? '#FFFFFF' : '#4A9B9B'}
        strokeOpacity="0.22"
        strokeWidth="0.7"
      />

      {/* Sun */}
      <circle cx="32" cy="16.8" r="3.2" stroke={isDark ? '#FFFFFF' : '#4A9B9B'} strokeWidth="1.2" />

      {/* Villa */}
      <path
        d="M22 42.5V31.2L32 22.9L42 31.2V42.5"
        stroke={`url(#${strokeId})`}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M19.2 31.8L32 21.2L44.8 31.8"
        stroke={`url(#${strokeId})`}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M30.2 42.5V37.1C30.2 36.1 31 35.3 32 35.3C33 35.3 33.8 36.1 33.8 37.1V42.5"
        stroke={`url(#${strokeId})`}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="25" y="34.4" width="2.6" height="3.2" rx="0.5" fill={isDark ? '#FFFFFF' : '#4A9B9B'} />
      <rect x="36.4" y="34.4" width="2.6" height="3.2" rx="0.5" fill={isDark ? '#FFFFFF' : '#4A9B9B'} />

      {/* Kigali hills */}
      <path
        d="M13 44.6C20.5 43.2 27 43.2 32 44.1C37 45 43.5 45 51 43.6"
        stroke={`url(#${strokeId})`}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function BrandLogo({
  variant = 'light',
  size = 'md',
  className = '',
  showSubtitle = false,
  showTagline = false,
}: BrandLogoProps) {
  const isDark = variant === 'dark'

  const emblemSizes = {
    sm: 'h-9 w-9',
    md: 'h-10 w-10 sm:h-11 sm:w-11',
    lg: 'h-12 w-12 sm:h-13 sm:w-13',
  }[size]

  const wordmarkSizes = {
    sm: 'text-[19px]',
    md: 'text-[22px] sm:text-[26px]',
    lg: 'text-[26px] sm:text-[30px]',
  }[size]

  const gap = size === 'sm' ? 'gap-2.5' : 'gap-3'

  return (
    <span className={`group inline-flex select-none items-center ${gap} ${className}`}>
      <span className="relative inline-flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-[1.03]">
        <BrandEmblem variant={variant} className={emblemSizes} />
      </span>

      <span className="flex min-w-0 flex-col text-left">
        <span
          className={`font-cormorant font-medium leading-none tracking-[0.03em] ${wordmarkSizes} ${
            isDark ? 'text-white' : 'text-brand-teal'
          }`}
        >
          Silent Villa
        </span>

        {showSubtitle && (
          <span
            className={`mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] ${
              isDark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Guest House
          </span>
        )}

        {showTagline && (
          <span
            className={`mt-1 font-cormorant text-xs italic leading-tight ${
              isDark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Where comfort meets silence
          </span>
        )}
      </span>
    </span>
  )
}
