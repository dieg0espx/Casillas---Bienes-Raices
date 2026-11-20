import type { ReactNode } from 'react'

type IconProps = { size?: number; className?: string }

function base(
  size: number,
  className: string | undefined,
  children: ReactNode,
) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {children}
    </svg>
  )
}

export function IconBed({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M3 7v11" />
      <path d="M21 14v4" />
      <path d="M3 14h18" />
      <path d="M3 11a3 3 0 0 1 3-3h8a4 4 0 0 1 4 4v2" />
      <path d="M7 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </>,
  )
}

export function IconBath({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M4 12h16a1 1 0 0 1 1 1v2a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-2a1 1 0 0 1 1-1Z" />
      <path d="M6 12V5a2 2 0 0 1 2-2h1" />
      <path d="M6 19v2" />
      <path d="M18 19v2" />
    </>,
  )
}

export function IconArea({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M5 5h6v6H5z" />
      <path d="M13 13h6v6h-6z" />
      <path d="M11 8h3a2 2 0 0 1 2 2v3" />
    </>,
  )
}

export function IconParking({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
    </>,
  )
}

export function IconMapPin({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>,
  )
}

export function IconMail({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>,
  )
}

export function IconPhone({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M6.5 3.5 9 3l1.8 4.4-2.1 1.3a13 13 0 0 0 5.6 5.6l1.3-2.1L20 14l-.5 2.5A2 2 0 0 1 17.5 19 15.5 15.5 0 0 1 5 6.5a2 2 0 0 1 1.5-3Z" />
    </>,
  )
}

export function IconHome({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="m4 10 8-7 8 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5h4v5" />
    </>,
  )
}

export function IconKey({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M11.5 12.5 20 4" />
      <path d="M16 4h4v4" />
    </>,
  )
}

export function IconShield({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M12 3 5 6v6c0 5 3.5 8.5 7 9 3.5-.5 7-4 7-9V6l-7-3Z" />
      <path d="m9.5 12 1.8 1.8 3.7-3.8" />
    </>,
  )
}

export function IconCalendar({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
    </>,
  )
}

export function IconChat({ size = 16, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M4.5 3.75A2.25 2.25 0 0 1 6.75 1.5h10.5a2.25 2.25 0 0 1 2.25 2.25v9a2.25 2.25 0 0 1-2.25 2.25H9.31l-3.72 2.79c-.7.52-1.69.03-1.69-.82V3.75Z" />
      <circle cx="8.25" cy="8.25" r="1" fill="#0a0a0a" />
      <circle cx="12" cy="8.25" r="1" fill="#0a0a0a" />
      <circle cx="15.75" cy="8.25" r="1" fill="#0a0a0a" />
    </svg>
  )
}

export function IconStar({ size = 16, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="m12 3 2.4 5.4 5.9.6-4.5 3.9 1.4 5.7L12 15.8 6.8 18.6l1.4-5.7L3.7 9l5.9-.6L12 3Z" />
    </svg>
  )
}

export function IconCheck({ size = 16, className }: IconProps) {
  return base(size, className, <path d="m5 12 4.5 4.5L19 7" />)
}

export function IconTrend({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M3 17 10 10l4 4 7-7" />
      <path d="M14 7h7v7" />
    </>,
  )
}

export function IconFile({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M7 3h7l5 5v13H7V3Z" />
      <path d="M14 3v5h5" />
      <path d="M10 13h6" />
      <path d="M10 17h6" />
    </>,
  )
}

export function IconClock({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5l2.5 1.5" />
    </>,
  )
}

export function IconBuilding({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16" />
      <path d="M14 10h5a1 1 0 0 1 1 1v10" />
      <path d="M8 8h2" />
      <path d="M8 12h2" />
      <path d="M8 16h2" />
      <path d="M4 21h16" />
    </>,
  )
}

export function IconSend({ size = 16, className }: IconProps) {
  return base(size, className, <path d="M4 12 20 4l-6 16-2-7-7-3Z" />)
}

export function IconMenu({ size = 24, className }: IconProps) {
  return base(size, className, <path d="M4 7h16M4 12h16M4 17h16" />)
}

export function IconClose({ size = 24, className }: IconProps) {
  return base(size, className, <path d="M6 6l12 12M18 6L6 18" />)
}

export function IconCamera({ size = 16, className }: IconProps) {
  return base(
    size,
    className,
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>,
  )
}
