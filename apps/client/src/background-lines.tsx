/*
 * The mockups' two background lines (decision 008), inline so they can move: each draws itself in, drifts on its own
 * rhythm, and a lime pulse runs along it like current in a neon tube (motion.css, decision 012).
 */
const LINES = [
  "M147.619 -12.7681C286.011 59.5218 -61.0606 -29.2305 121.067 44.2076C303.194 117.646 457.426 213.034 304.329 229.93C181.851 243.447 340.365 348.411 434.931 399.204",
  "M310.699 945.177C182.659 825.806 -23.7321 594.45 175.031 623.995C423.484 660.925 219.868 446.448 -36.8533 255.003C-293.575 63.5585 216.908 347.65 28.6801 176.178L-36.8533 110.645",
]

export function BackgroundLines() {
  return (
    <svg
      viewBox="0 0 390 844"
      fill="none"
      aria-hidden
      focusable="false"
      className="pointer-events-none absolute top-0 left-1/2 -z-10 h-211 w-97.5 max-w-none -translate-x-1/2 overflow-visible group-has-[[data-camera]]/app:hidden"
    >
      {LINES.map((d, i) => (
        <g key={d} data-line={i + 1} className="lines-drift">
          <path d={d} pathLength={1000} className="lines-base stroke-fg-primary" strokeOpacity={0.4} strokeLinejoin="round" />
          <path d={d} pathLength={1000} className="lines-spark stroke-brand-strong" strokeOpacity={0.14} strokeWidth={7} strokeLinecap="round" />
          <path d={d} pathLength={1000} className="lines-spark stroke-brand-strong" strokeOpacity={0.9} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}
