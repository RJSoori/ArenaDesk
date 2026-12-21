/** Top-down futsal court in line art (20 m x 40 m, 9 units per metre). Decorative only. */
export function CourtPlan({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 400" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="10" y="10" width="180" height="380" />
      <line x1="10" y1="200" x2="190" y2="200" />
      <circle cx="100" cy="200" r="27" />
      <circle cx="100" cy="200" r="1.5" fill="currentColor" />
      <path d="M32.5 10 A54 54 0 0 0 86.5 64 L113.5 64 A54 54 0 0 0 167.5 10" />
      <path d="M32.5 390 A54 54 0 0 1 86.5 336 L113.5 336 A54 54 0 0 1 167.5 390" />
      <circle cx="100" cy="100" r="1.5" fill="currentColor" />
      <circle cx="100" cy="300" r="1.5" fill="currentColor" />
      <rect x="86.5" y="2" width="27" height="8" />
      <rect x="86.5" y="390" width="27" height="8" />
    </svg>
  )
}
