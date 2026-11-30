/*
 * The mockups' two background lines (decision 008), inline so they can move: each draws itself in, drifts on its own
 * rhythm, and a lime pulse runs along it like current in a neon tube (motion.css, decision 012).
 * They stay in the content (2026-11-30): clipped under the status bar and above the bottom bar (and the home
 * indicator), with a short fade at both edges, so no line runs through «9:41» or seems to go on under the tabs.
 * The drawing keeps the phone's coordinates: the clip moves, the lines do not.
 */
const LINES = [
  "M147.619 -12.7681C286.011 59.5218 -61.0606 -29.2305 121.067 44.2076C303.194 117.646 457.426 213.034 304.329 229.93C181.851 243.447 340.365 348.411 434.931 399.204",
  "M310.699 945.177C182.659 825.806 -23.7321 594.45 175.031 623.995C423.484 660.925 219.868 446.448 -36.8533 255.003C-293.575 63.5585 216.908 347.65 28.6801 176.178L-36.8533 110.645",
]

export function BackgroundLines() {
  return (
    <div
      aria-hidden
      data-lines
      className={[
        "pointer-events-none absolute inset-x-0 top-0 bottom-0 -z-10 overflow-hidden",
        // Under the status bar (44) and above the home indicator (34), which the frame draws from `sm`; above the tabs (56).
        "sm:top-11 sm:bottom-8.5 group-has-[[data-slot=bottom-nav]]/app:bottom-14 sm:group-has-[[data-slot=bottom-nav]]/app:bottom-22.5",
        "[mask-image:linear-gradient(to_bottom,transparent,black_calc(var(--spacing)*6),black_calc(100%-var(--spacing)*6),transparent)]",
        "group-has-[[data-camera]]/app:hidden",
      ].join(" ")}
    >
      <svg
        viewBox="0 0 390 844"
        fill="none"
        focusable="false"
        className="absolute top-0 left-1/2 h-211 w-97.5 max-w-none -translate-x-1/2 overflow-visible sm:-top-11"
      >
        {LINES.map((d, i) => (
          <g key={d} data-line={i + 1} className="lines-drift">
            <path d={d} pathLength={1000} className="lines-base stroke-decor-line" strokeLinejoin="round" />
            <path d={d} pathLength={1000} className="lines-spark stroke-brand-strong" strokeOpacity={0.14} strokeWidth={7} strokeLinecap="round" />
            <path d={d} pathLength={1000} className="lines-spark stroke-brand-strong" strokeOpacity={0.9} strokeWidth={1.4} strokeLinecap="round" />
          </g>
        ))}
      </svg>
    </div>
  )
}
