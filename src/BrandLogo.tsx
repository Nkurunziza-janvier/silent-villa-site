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
 * Clean circular Silent Villa emblem matching the airy circular monogram style:
 * crisp teal linework on light surfaces, crisp white/teal linework on dark surfaces.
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
        <linearGradient id={strokeId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? '#FFFFFF' : '#4A9B9B'} />
          <stop offset="100%" stopColor={isDark ? '#A5D8D8' : '#357676'} />
        </linearGradient>
      </defs>

      {/* Outer circular ring */}
      <circle
        cx="32"
        cy="32"
        r="29.5"
        fill={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(74,155,155,0.05)'}
        stroke={`url(#${strokeId})`}
        strokeWidth="1.6"
      />
      <circle
        cx="32"
        cy="32"
        r="25.5"
        stroke={isDark ? '#FFFFFF' : '#4A9B9B'}
        strokeOpacity="0.28"
        strokeWidth="0.8"
      />

      {/* Sun / Halo */}
      <circle
        cx="32"
        cy="22"
        r="4.2"
        stroke={isDark ? '#FFFFFF' : '#4A9B9B'}
        strokeWidth="1.35"
      />

      {/* Villa silhouette */}
      <path
        d="M31 43V29.5L39.5 22L48 29.5V43Z"
        stroke={`url(#${strokeId})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M16 43V33.5L23.5 26.5L31 33.5V43Z"
        stroke={`url(#${strokeId})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Windows */}
      <rect x="20.2" y="36" width="2.5" height="3.6" rx="0.5" fill={isDark ? '#FFFFFF' : '#4A9B9B'} />
      <rect x="24.5" y="36" width="2.5" height="3.6" rx="0.5" fill={isDark ? '#FFFFFF' : '#4A9B9B'} />
      <rect x="35.8" y="33.2" width="2.5" height="4.2" rx="0.5" fill={isDark ? '#FFFFFF' : '#4A9B9B'} />
      <rect x="40.3" y="33.2" width="2.5" height="4.2" rx="0.5" fill={isDark ? '#FFFFFF' : '#4A9B9B'} />

      {/* Ground / Kigali hill curve */}
      <path
        d="M13 43.2c6.2-1.4 11.8-1.4 19-0.1 7.2 1.2 13 1.1 19-0.2"
        stroke={`url(#${strokeId})`}
        strokeWidth="1.4"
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
    md: 'h-9 w-9 sm:h-11 sm:w-11',
    lg: 'h-11 w-11 sm:h-12 sm:w-12',
  }[size]

  const wordmarkSizes = {
    sm: 'text-[19px]',
    md: 'text-[21px] sm:text-[26px]',
    lg: 'text-[24px] sm:text-[28px]',
  }[size]

  const gap = size === 'sm' ? 'gap-2.5' : 'gap-3'

  return (
    <span className={`group inline-flex select-none items-center ${gap} ${className}`}>
      <span className="relative inline-flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-[1.03]">
        <BrandEmblem variant={variant} className={emblemSizes} />
      </span>

      <span className="flex min-w-0 flex-col text-left">
        <span
          className={`font-cormorant font-normal leading-none tracking-[0.02em] ${wordmarkSizes} ${
            isDark ? 'text-white' : 'text-brand-teal-soft'
          }`}
        >
          Silent Villa
        </span>

        {showSubtitle && (
          <span
            className={`mt-1 text-[9px] font-semibold uppercase tracking-[0.26em] ${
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
