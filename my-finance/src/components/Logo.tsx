export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-extrabold tracking-tight">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" className="fill-brand" />
        <path d="M16 44V22l16 14 16-14v22" fill="none" stroke="rgb(var(--brand-ink))" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-lg">My Finance</span>
    </span>
  )
}
