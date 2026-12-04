/*
 * Specimen pictures, drawn and never photographed: a document of no country, the face of its invented holder, a
 * utility bill of no company. «SPECIMEN» is across each (rules: synthetic data only). Both apps draw from here,
 * so what the client scans is what the operator sees (decisions 012, 015).
 * Pictures of physical things: their colours are their own and do not follow the theme (decision 008, point 1).
 * Plain props, so the kit does not depend on @neon/case.
 */
import { useId } from "react"
import { cn } from "cn"

const SPECIMEN_CARD = { width: 732, height: 452 }
const INK = "#1d2340", LABEL = "#4a5aa8"

/** Invented people, told apart by hair, skin and what they wear. */
type Look = "a" | "b" | "c" | "d"
const LOOKS: Record<Look, { hair: string; skin: string; neck: string; long: boolean }> = {
  a: { hair: "#5a3d35", skin: "#e6bb9c", neck: "#d7a989", long: true },
  b: { hair: "#2b2422", skin: "#c99672", neck: "#b98663", long: false },
  c: { hair: "#8a6a3c", skin: "#eec7a6", neck: "#dcb08f", long: false },
  d: { hair: "#b9b4ad", skin: "#8d5a42", neck: "#7d4c36", long: false },
}

/** In a 204 × 262 box. */
function Head({ look, coat }: { look: Look; coat: string }) {
  const { hair, skin, neck, long } = LOOKS[look]
  return (
    <>
      {/* Long hair falls behind the shoulders and the neck: drawn over them, it hid the neck of one look only, and
          over the coat only it lay in front of the coat (2026-12-04). */}
      {long && <path d="M44 120c-6-62 22-96 58-96s64 34 58 96c-2 30-8 56-20 70H64c-12-14-18-40-20-70z" fill={hair} />}
      <path d="M18 262c4-58 36-84 84-84s80 26 84 84z" fill={coat} />
      <path d="M80 150h44v32l-22 12-22-12z" fill={neck} />
      <ellipse cx="102" cy="108" rx="42" ry="54" fill={skin} />
      <path d="M58 98c4-34 22-52 46-52 26 0 40 18 44 52-30-4-52-16-62-32-4 14-12 24-28 32z" fill={hair} />
    </>
  )
}

/** A face check's move. The document's own picture has no features, as before: the client draws it (decision 012). */
type Move = "straight" | "left" | "right" | "smile"
const MOVE_SHIFT: Record<Move, number> = { straight: 0, left: -12, right: 12, smile: 0 }

/** Eyes, nose and mouth on the head of a 204 × 262 box, turned with the move. */
function Features({ move }: { move: Move }) {
  const dx = MOVE_SHIFT[move]
  const mouth = move === "smile" ? "M86 132q16 14 32 0" : "M91 136q11 5 22 0"
  return (
    <g transform={`translate(${dx} 0)`} fill="none" stroke="#3b2a24" strokeWidth="3" strokeLinecap="round">
      <ellipse cx="86" cy="106" rx="3.5" ry="4.5" fill="#3b2a24" stroke="none" />
      <ellipse cx="118" cy="106" rx="3.5" ry="4.5" fill="#3b2a24" stroke="none" />
      <path d={`M102 110q${dx === 0 ? 0 : dx / 3} 8 -3 12`} strokeWidth="2" />
      <path d={mouth} />
    </g>
  )
}

/** The largest size, up to `size`, at which the text fits the width. Capitals take about 0.7 em. */
const fit = (text: string, size: number, width: number) => Math.min(size, Math.floor(width / (Math.max(text.length, 1) * 0.7)))

type SpecimenDocument = {
  title: string
  surname: string
  givenNames: string
  /** DD.MM.YYYY */
  dateOfBirth: string
  sex: "F" | "M" | "X"
  number: string
  /** MM.YYYY */
  expiry: string
  /** The machine-readable line's two dates, YYMMDD. */
  machineDates: [born: string, expires: string]
}

/** The look of a machine-readable zone, not a valid one: no country, no real check digits. */
function mrz({ number, sex, surname, givenNames, machineDates: [born, expires] }: SpecimenDocument) {
  const line = (text: string, length: number) => text.padEnd(length, "<").slice(0, length)
  return [
    line(`IDUTO${number}`, 29),
    line(`${born}6${sex}${expires}1UTO`, 29) + "0",
    line(`${surname.toUpperCase()}<<${givenNames.toUpperCase()}`, 28),
  ]
}

/** The card as a group inside the caller's svg, in SPECIMEN_CARD units. */
function SpecimenCard({ side, data, look = "a" }: { side: "front" | "back"; data: SpecimenDocument; look?: Look }) {
  const id = useId()
  const url = (name: string) => `url(#${id}-${name})`
  const { title } = data
  const fields: [string, string, number, number][] = [
    ["SURNAME", data.surname.toUpperCase(), 262, 124],
    ["GIVEN NAMES", data.givenNames.toUpperCase(), 262, 186],
    ["DATE OF BIRTH", data.dateOfBirth, 262, 248],
    ["SEX", data.sex, 430, 248],
    ["DOCUMENT NO.", data.number, 262, 310],
    ["DATE OF EXPIRY", data.expiry, 262, 372],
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
          <rect width={SPECIMEN_CARD.width} height={SPECIMEN_CARD.height} rx="24" />
        </clipPath>
      </defs>

      <rect x="2" y="6" width={SPECIMEN_CARD.width} height={SPECIMEN_CARD.height} rx="24" fill="#000000" fillOpacity="0.18" />
      <g clipPath={url("shape")}>
        <rect width={SPECIMEN_CARD.width} height={SPECIMEN_CARD.height} fill={url("base")} />
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M-20 ${i * 24} C170 ${i * 24 - 70} 330 ${i * 24 + 74} 760 ${i * 24 - 24}`} fill="none" stroke={LABEL} strokeOpacity="0.13" />
        ))}
        <text x="366" y="290" transform="rotate(-17 366 250)" textAnchor="middle" fontSize="118" fontWeight="600" letterSpacing="8" fill={LABEL} fillOpacity="0.15">
          SPECIMEN
        </text>

        {side === "front" ? (
          <>
            <rect width={SPECIMEN_CARD.width} height="78" fill="#26305f" />
            <circle cx="50" cy="39" r="18" fill="none" stroke={url("holo")} strokeWidth="7" />
            <text x="86" y="38" fontSize="27" fontWeight="600" letterSpacing="1.5" fill="#ffffff">
              {title.toUpperCase()}
            </text>
            <text x="86" y="62" fontSize="15" letterSpacing="3" fill="#c9d2f5">SPECIMEN · NOT A VALID DOCUMENT</text>

            <g transform="translate(30 106)">
              <rect width="204" height="262" rx="10" fill="#cbd3e6" />
              <Head look={look} coat="#3a4470" />
            </g>
            <text x="30" y="410" fontSize={fit(data.number, 20, 220)} letterSpacing="2" fill={INK}>{data.number}</text>

            {fields.map(([label, value, x, y]) => (
              <g key={label}>
                <text x={x} y={y} fontSize="14" fontWeight="600" letterSpacing="1" fill={LABEL}>{label}</text>
                <text x={x} y={y + 30} fontSize={fit(value, 28, 440)} fontWeight="500" fill={INK}>{value}</text>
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
            <rect y="34" width={SPECIMEN_CARD.width} height="70" fill="#30364f" />
            {Array.from({ length: 62 }, (_, i) => (
              <rect key={i} x={42 + i * 7} y="138" width={i % 4 === 0 ? 5 : i % 3 === 0 ? 3 : 2} height="66" fill={INK} />
            ))}
            <rect x="530" y="136" width="158" height="104" rx="18" fill={url("holo")} fillOpacity="0.72" />
            <rect x="42" y="228" width="440" height="38" rx="4" fill="#ffffff" fillOpacity="0.6" />
            {mrz(data).map((line, i) => (
              <text key={i} x="42" y={324 + i * 40} fontFamily="var(--nb-font-mono)" fontSize="29" letterSpacing="3" fill={INK}>{line}</text>
            ))}
          </>
        )}
        <rect data-glint x="-220" y="-40" width="200" height="540" fill={url("glint")} />
      </g>
    </g>
  )
}

/** The card on its own, as the operator gets it. A blurred one is a photo that cannot be read. */
function SpecimenPhoto({ side, data, look, blurred, label, className }: {
  side: "front" | "back"
  data: SpecimenDocument
  look?: Look
  blurred?: boolean
  label: string
  className?: string
}) {
  const id = useId()
  return (
    <svg data-slot="specimen" viewBox="0 0 732 458" role="img" aria-label={label} className={cn("block", className)}>
      {blurred && (
        <filter id={id}>
          <feGaussianBlur stdDeviation="7" />
        </filter>
      )}
      <g filter={blurred ? `url(#${id})` : undefined}>
        <SpecimenCard side={side} data={data} look={look} />
      </g>
    </svg>
  )
}

/** A frame from the face check: the same head as on the document, another moment and other clothes, a move. */
function SpecimenFace({ look, label, move = "straight", className }: { look: Look; label: string; move?: Move; className?: string }) {
  return (
    <svg data-slot="specimen" viewBox="0 0 204 262" role="img" aria-label={label} className={cn("block", className)}>
      <rect width="204" height="262" fill="#aab4ad" />
      <g transform="translate(-6 -4) scale(1.06)">
        <Head look={look} coat="#6b5560" />
        <Features move={move} />
      </g>
      <text x="102" y="250" textAnchor="middle" fontFamily="var(--nb-font-sans)" fontSize="14" fontWeight="600" letterSpacing="3" fill="#ffffff">SPECIMEN</text>
    </svg>
  )
}

/** The portrait cut from the document. */
function SpecimenPortrait({ look, label, className }: { look: Look; label: string; className?: string }) {
  return (
    <svg data-slot="specimen" viewBox="0 0 204 262" role="img" aria-label={label} className={cn("block", className)}>
      <rect width="204" height="262" fill="#cbd3e6" />
      <Head look={look} coat="#3a4470" />
      <Features move="straight" />
    </svg>
  )
}

type SpecimenBillData = { holder: string; lines: string[]; issued: string }

function SpecimenBill({ data, label, className }: { data: SpecimenBillData; label: string; className?: string }) {
  const { holder, lines, issued } = data
  return (
    <svg data-slot="specimen" viewBox="0 0 732 520" role="img" aria-label={label} className={cn("block", className)} fontFamily="var(--nb-font-sans)">
      <rect width="732" height="520" fill="#f7f5ef" />
      <rect width="732" height="84" fill="#30364f" />
      <text x="36" y="52" fontSize="27" fontWeight="600" fill="#ffffff">SAMPLE UTILITIES</text>
      <text x="696" y="52" textAnchor="end" fontSize="20" fill="#c9d2f5">UTILITY BILL</text>
      <text x="366" y="310" transform="rotate(-17 366 300)" textAnchor="middle" fontSize="118" fontWeight="600" fill={LABEL} fillOpacity="0.15">SPECIMEN</text>
      <text x="36" y="132" fontSize="16" fontWeight="600" fill={LABEL}>BILLED TO</text>
      <text x="36" y="166" fontSize={fit(holder, 28, 560)} fontWeight="600" fill={INK}>{holder}</text>
      {lines.map((line, i) => (
        <text key={i} x="36" y={200 + i * 34} fontSize={fit(line, 24, 540)} fill={INK}>{line}</text>
      ))}
      <text x="36" y="384" fontSize="16" fontWeight="600" fill={LABEL}>DATE OF ISSUE</text>
      <text x="36" y="418" fontSize="28" fill={INK}>{issued}</text>
      <path d="M36 452h660" stroke={LABEL} strokeOpacity="0.4" />
      <text x="36" y="490" fontSize="18" fill={INK}>Not a real bill. No payment is due.</text>
    </svg>
  )
}

export { SPECIMEN_CARD, SpecimenBill, SpecimenCard, SpecimenFace, SpecimenPhoto, SpecimenPortrait }
export type { Look, Move, SpecimenBillData, SpecimenDocument }
