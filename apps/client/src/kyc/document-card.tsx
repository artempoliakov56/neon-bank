/*
 * The specimen document lying on the table of the scanner's scene. An invented card of no country: no emblem, no
 * flag, «SPECIMEN» across it, the invented Alex Morgan (rules: synthetic data only). It stands where the
 * mockup's photo has a template of a real state's ID card (decision 012).
 * A picture of a physical thing: its colours are its own and do not follow the theme (decision 008, point 1).
 */
import { useId } from "react"
import { docTitle, formatDay, SPECIMEN, type DocType } from "@neon/case"

export const CARD = { width: 732, height: 452 }

const { personal: P, document: D } = SPECIMEN
const [expiryYear, expiryMonth] = D.expires.split("-")

const INK = "#1d2340", LABEL = "#4a5aa8"

export function DocumentCard({ side, type }: { side: "front" | "back"; type: DocType | null }) {
  const id = useId()
  const url = (name: string) => `url(#${id}-${name})`
  const fields: [string, string, number, number][] = [
    ["SURNAME", P.lastName.toUpperCase(), 262, 124],
    ["GIVEN NAMES", P.firstName.toUpperCase(), 262, 186],
    ["DATE OF BIRTH", formatDay(P.dateOfBirth).replaceAll("/", "."), 262, 248],
    ["SEX", "F", 430, 248],
    ["DOCUMENT NO.", D.number, 262, 310],
    ["DATE OF EXPIRY", `${expiryMonth}.${expiryYear}`, 262, 372],
  ]

  return (
    <g fontFamily="var(--nb-font-sans)">
      <defs>
        <linearGradient id={`${id}-base`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4ead9" />
          <stop offset="0.42" stopColor="#dde3f2" />
          <stop offset="0.72" stopColor="#e9dcef" />
          <stop offset="1" stopColor="#d9cfbd" />
        </linearGradient>
        <linearGradient id={`${id}-holo`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#8ff3ff" />
          <stop offset="0.3" stopColor="#d7b8ff" />
          <stop offset="0.5" stopColor="#f2ff53" />
          <stop offset="0.72" stopColor="#ffb8d9" />
          <stop offset="1" stopColor="#8fb8ff" />
        </linearGradient>
        <linearGradient id={`${id}-glint`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-shape`}>
          <rect width={CARD.width} height={CARD.height} rx="24" />
        </clipPath>
      </defs>

      <rect x="2" y="6" width={CARD.width} height={CARD.height} rx="24" fill="#000000" fillOpacity="0.18" />
      <g clipPath={url("shape")}>
        <rect width={CARD.width} height={CARD.height} fill={url("base")} />
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M-20 ${i * 24} C170 ${i * 24 - 70} 330 ${i * 24 + 74} 760 ${i * 24 - 24}`} fill="none" stroke={LABEL} strokeOpacity="0.13" />
        ))}
        <text x="366" y="290" transform="rotate(-17 366 250)" textAnchor="middle" fontSize="118" fontWeight="600" letterSpacing="8" fill={LABEL} fillOpacity="0.15">
          SPECIMEN
        </text>

        {side === "front" ? (
          <>
            <rect width={CARD.width} height="78" fill="#26305f" />
            <circle cx="50" cy="39" r="18" fill="none" stroke={url("holo")} strokeWidth="7" />
            <text x="86" y="38" fontSize="27" fontWeight="600" letterSpacing="1.5" fill="#ffffff">
              {(docTitle(type) || "Identity Document").toUpperCase()}
            </text>
            <text x="86" y="62" fontSize="15" letterSpacing="3" fill="#c9d2f5">SPECIMEN · NOT A VALID DOCUMENT</text>

            <g transform="translate(30 106)">
              <rect width="204" height="262" rx="10" fill="#cbd3e6" />
              <path d="M18 262c4-58 36-84 84-84s80 26 84 84z" fill="#3a4470" />
              <path d="M78 150h48v38l-24 22-24-22z" fill="#d7a989" />
              <path d="M44 120c-6-62 22-96 58-96s64 34 58 96c-2 30-8 56-20 70H64c-12-14-18-40-20-70z" fill="#5a3d35" />
              <ellipse cx="102" cy="108" rx="42" ry="54" fill="#e6bb9c" />
              <path d="M58 98c4-34 22-52 46-52 26 0 40 18 44 52-30-4-52-16-62-32-4 14-12 24-28 32z" fill="#5a3d35" />
            </g>
            <text x="30" y="410" fontSize="20" letterSpacing="2" fill={INK}>{D.number}</text>

            {fields.map(([label, value, x, y]) => (
              <g key={label}>
                <text x={x} y={y} fontSize="14" fontWeight="600" letterSpacing="1" fill={LABEL}>{label}</text>
                <text x={x} y={y + 30} fontSize="28" fontWeight="500" fill={INK}>{value}</text>
              </g>
            ))}

            <g transform="translate(522 148)">
              <path d="M22 4l138 8c18 2 26 14 24 30l-8 78c-2 16-16 24-30 22L24 130C8 128 0 116 2 100l4-80C8 10 12 4 22 4z" fill={url("holo")} fillOpacity="0.72" />
              <circle cx="94" cy="72" r="38" fill="none" stroke="#ffffff" strokeWidth="9" strokeOpacity="0.75" />
              <circle cx="94" cy="72" r="20" fill="none" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.75" />
            </g>
          </>
        ) : (
          <>
            <rect y="34" width={CARD.width} height="70" fill="#30364f" />
            {Array.from({ length: 62 }, (_, i) => (
              <rect key={i} x={42 + i * 7} y="138" width={i % 4 === 0 ? 5 : i % 3 === 0 ? 3 : 2} height="66" fill={INK} />
            ))}
            <rect x="530" y="136" width="158" height="104" rx="18" fill={url("holo")} fillOpacity="0.72" />
            <rect x="42" y="228" width="440" height="38" rx="4" fill="#ffffff" fillOpacity="0.6" />
            {[
              `IDUTO${D.number}<<<<<<<<<<<<<<<`,
              `9403146F3108311UTO<<<<<<<<<<<0`,
              `${P.lastName.toUpperCase()}<<${P.firstName.toUpperCase()}<<<<<<<<<<<<<<<<`,
            ].map((line, i) => (
              <text key={i} x="42" y={324 + i * 40} fontFamily="var(--nb-font-mono)" fontSize="29" letterSpacing="3" fill={INK}>{line}</text>
            ))}
          </>
        )}
        <rect data-glint x="-220" y="-40" width="200" height="540" fill={url("glint")} />
      </g>
    </g>
  )
}
