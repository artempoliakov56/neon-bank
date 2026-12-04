/*
 * The drawn face of the face check, never a photo of a person (the mockups use a stock face; this repository keeps
 * synthetic data only). Colours are roles. Head, features and smile move separately (motion.css, decision 012).
 */
export function FaceDrawing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 260" role="img" aria-label="Drawn face in the frame" className={className}>
      <path d="M10 260c8-60 46-86 90-86s82 26 90 86z" className="fill-fg-placeholder" />
      {/* A neck, as every person on the documents has (2026-12-04); it stays when the head turns. */}
      <path d="M80 150h40v30H80z" className="fill-fg-placeholder" />
      <g className="face-head">
        <ellipse cx="100" cy="104" rx="52" ry="64" className="fill-fg-placeholder" />
        <g className="face-features">
          <ellipse cx="80" cy="98" rx="6" ry="8" className="fill-surface-skeleton" />
          <ellipse cx="120" cy="98" rx="6" ry="8" className="fill-surface-skeleton" />
          <path d="M82 134c10 8 26 8 36 0" strokeWidth="5" strokeLinecap="round" fill="none" className="face-smile stroke-surface-skeleton" />
        </g>
      </g>
    </svg>
  )
}
