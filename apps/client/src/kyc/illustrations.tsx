/*
 * What the prototype's «camera» shows: a drawn document and a drawn face, never a photo (the mockups use a real-looking
 * ID card and a stock face; this repository keeps synthetic data only). Colours are roles, so they follow the theme.
 * The one place with sizes by hand: text sizes inside a drawing are in the drawing's own units, and the blur is part
 * of the picture (decision 011).
 */
import { READ_FROM_DOCUMENT as D } from "@/kyc/data"

export function DocumentDrawing({ side, country, blurred, className }: { side: "front" | "back"; country: string; blurred?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 300 190" role="img" aria-label={`Drawn ${side} side of a specimen document`} className={`${className ?? ""} ${blurred ? "blur-[2px]" : ""}`}>
      <rect width="300" height="190" rx="14" className="fill-surface-inset stroke-line-input" />
      {side === "front" ? (
        <>
          <rect x="0" y="0" width="300" height="30" rx="14" className="fill-surface-skeleton" />
          <rect x="0" y="16" width="300" height="14" className="fill-surface-skeleton" />
          <text x="16" y="20" className="fill-fg-primary text-[10px] font-semibold tracking-wider">{country.toUpperCase()} · IDENTITY DOCUMENT</text>
          <text x="150" y="110" transform="rotate(-18 150 110)" textAnchor="middle" className="fill-surface-skeleton text-[34px] font-semibold">SPECIMEN</text>
          <rect x="16" y="44" width="78" height="100" rx="6" className="fill-surface-skeleton" />
          <circle cx="55" cy="80" r="18" className="fill-fg-placeholder" />
          <path d="M25 144c4-24 18-34 30-34s26 10 30 34z" className="fill-fg-placeholder" />
          {[
            ["SURNAME", D.lastName.toUpperCase(), 52],
            ["GIVEN NAMES", D.firstName.toUpperCase(), 84],
            ["DATE OF BIRTH", D.dateOfBirth.replaceAll("/", "."), 116],
          ].map(([k, v, y]) => (
            <g key={k}>
              <text x="108" y={Number(y)} className="fill-fg-secondary text-[7px]">{k}</text>
              <text x="108" y={Number(y) + 13} className="fill-fg-primary text-[12px] font-semibold">{v}</text>
            </g>
          ))}
          <text x="108" y="166" className="fill-fg-secondary text-[9px]">No. {D.documentNumber} · valid to {D.expires}</text>
        </>
      ) : (
        <>
          {Array.from({ length: 34 }, (_, i) => (
            <rect key={i} x={16 + i * 6} y="22" width={i % 3 ? 2 : 4} height="44" className="fill-fg-placeholder" />
          ))}
          <rect x="16" y="82" width="268" height="40" rx="4" className="fill-surface-skeleton" />
          <text x="22" y="140" className="fill-fg-secondary font-mono text-[11px]">{`IDNEO${D.documentNumber}<<<<<<<<<<<`}</text>
          <text x="22" y="156" className="fill-fg-secondary font-mono text-[11px]">{`9403146F3108XXX<<<<<<<<<<<0`}</text>
          <text x="22" y="172" className="fill-fg-secondary font-mono text-[11px]">{`${D.lastName.toUpperCase()}<<${D.firstName.toUpperCase()}<<<<<<<<<<<<<<<`}</text>
        </>
      )}
    </svg>
  )
}

export function FaceDrawing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 260" role="img" aria-label="Drawn face in the frame" className={className}>
      <ellipse cx="100" cy="104" rx="52" ry="64" className="fill-fg-placeholder" />
      <path d="M10 260c8-60 46-86 90-86s82 26 90 86z" className="fill-fg-placeholder" />
      <ellipse cx="80" cy="98" rx="6" ry="8" className="fill-surface-skeleton" />
      <ellipse cx="120" cy="98" rx="6" ry="8" className="fill-surface-skeleton" />
      <path d="M82 134c10 8 26 8 36 0" strokeWidth="5" strokeLinecap="round" fill="none" className="stroke-surface-skeleton" />
    </svg>
  )
}
