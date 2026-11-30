/*
 * Avatar — ours, not a shadcn file (decisions 023, 036): the round mark that stands for a person, a shop or a top-up.
 * 44 px in a list row, as the mockups' contacts; 48 px in a header. The mockups' photos are of real people, so a
 * person gets a generated face instead (036): a small SVG drawn from a `seed` (the person's id), the same face for
 * the same seed every time. It is built from parts (the background's gradient and its direction, a head of four
 * shapes, seven kinds of hair, four of eyes, four mouths, glasses now and then) on the mockups' pastel gradients,
 * the round actions' own tokens (`tile.*`), with the features in their ink (`tile.ink`, 4.5:1 on every pastel by the
 * token checks). Not AI-made faces (they read as real people) and not initials alone (one look repeated).
 * Without a seed it shows `initials`: a shop's letters, «+» for a top-up; a customer known by a card ending, `card`.
 * The name is said once by the row beside it, so the mark is decorative unless a `label` is given.
 */
import { useId } from "react"
import { cn } from "cn"
import { CameraIcon, CardIcon } from "./icons"

// The three gradients of the round actions (tokens `tile.add-*`, `tile.send-*`, `tile.request-*`). Full class
// strings, so Tailwind finds them.
const PAIRS = [
  { from: "[stop-color:var(--nb-color-tile-add-from)]", to: "[stop-color:var(--nb-color-tile-add-to)]", head: "fill-tile-add-from", body: "fill-tile-add-to" },
  { from: "[stop-color:var(--nb-color-tile-send-from)]", to: "[stop-color:var(--nb-color-tile-send-to)]", head: "fill-tile-send-to", body: "fill-tile-send-from" },
  { from: "[stop-color:var(--nb-color-tile-request-from)]", to: "[stop-color:var(--nb-color-tile-request-to)]", head: "fill-tile-request-to", body: "fill-tile-request-from" },
]
// Where the background's gradient runs: down, across, and the two diagonals.
const DIRECTIONS = [
  { x1: 0, y1: 0, x2: 0, y2: 1 },
  { x1: 0, y1: 0, x2: 1, y2: 0 },
  { x1: 0, y1: 0, x2: 1, y2: 1 },
  { x1: 1, y1: 0, x2: 0, y2: 1 },
]

const HEADS = [
  <circle key="round" cx="24" cy="22" r="10" />,
  <ellipse key="long" cx="24" cy="22" rx="9" ry="11" />,
  <rect key="square" x="14" y="11.5" width="20" height="21" rx="8" />,
  <ellipse key="wide" cx="24" cy="22.5" rx="11" ry="9.5" />,
]
// Hair in front of the head, and hair that falls behind it (drawn first).
const HAIR: { front?: string; back?: string; bun?: boolean }[] = [
  {},
  { front: "M13.5 20C13.5 12 18 9.5 24 9.5S34.5 12 34.5 20C31 15.5 27 14.5 24 16C21 14.5 17 15.5 13.5 20Z" },
  { front: "M14 18C15 12 19 10.5 24 10.5S33 12 34 18C30 14.5 18 14.5 14 18Z", bun: true },
  { front: "M13.5 21C13 13 18 9.5 25 10C31 10.5 35 14 34.5 19C29 18 24 15 21 13C19 16 16.5 18.5 13.5 21Z" },
  { front: "M15 14.5a4 4 0 0 1 7-3.5a4.5 4.5 0 0 1 8 0.5a4 4 0 0 1 3 6C29 14 19 14 15 17.5Z" },
  { back: "M12 33C11 15 16 9 24 9S37 15 36 33Z", front: "M14 17C16 12 20 10.5 24 10.5S32 12 34 17C29 14 19 14 14 17Z" },
  { back: "M13 27C12 14 17 9.5 24 9.5S36 14 35 27Z" },
]

const EYES = ["dots", "tall", "closed", "wink"] as const
const MOUTHS = ["smile", "flat", "open", "grin"] as const

/** FNV-1a: a seed to a number, the same on every device. */
function hash(seed: string) {
  let h = 0x811c9dc5
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 0x01000193)
  return h >>> 0
}

/** The parts of one face, picked from the seed. */
export function faceParts(seed: string) {
  let n = hash(seed)
  const pick = (count: number) => {
    const value = n % count
    n = Math.floor(n / count)
    return value
  }
  const background = pick(PAIRS.length)
  return {
    background,
    // The head and the shoulders in another gradient's colours than the background, so the face stands out.
    skin: (background + 1 + pick(PAIRS.length - 1)) % PAIRS.length,
    direction: pick(DIRECTIONS.length),
    head: pick(HEADS.length),
    hair: pick(HAIR.length),
    eyes: EYES[pick(EYES.length)]!,
    mouth: MOUTHS[pick(MOUTHS.length)]!,
    glasses: pick(4) === 0,
  }
}

function Face({ seed }: { seed: string }) {
  // React's id carries colons or guillemets; a url(#…) reference wants plain letters.
  const id = `face${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const f = faceParts(seed)
  const bg = PAIRS[f.background]!
  const skin = PAIRS[f.skin]!
  const hair = HAIR[f.hair]!
  const eye = (x: number, kind: (typeof EYES)[number]) =>
    kind === "dots" ? <circle key={x} cx={x} cy="21" r="1.4" /> :
    kind === "tall" ? <ellipse key={x} cx={x} cy="21" rx="1.1" ry="1.8" /> :
    <path key={x} d={`M${x - 1.6} 21.6q1.6-1.8 3.2 0`} className="fill-none stroke-tile-ink" strokeWidth="1.4" strokeLinecap="round" />
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-full">
      <defs>
        <linearGradient id={`${id}-bg`} {...DIRECTIONS[f.direction]}>
          <stop offset="0" className={bg.from} />
          <stop offset="1" className={bg.to} />
        </linearGradient>
        <clipPath id={`${id}-round`}>
          <circle cx="24" cy="24" r="24" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-round)`}>
        <rect width="48" height="48" fill={`url(#${id}-bg)`} />
        {hair.back && <path d={hair.back} className="fill-tile-ink" />}
        <path d="M8 48C8 38 15 33.5 24 33.5S40 38 40 48Z" className={skin.body} />
        <g className={skin.head}>{HEADS[f.head]}</g>
        {hair.bun && <circle cx="24" cy="8.5" r="4" className="fill-tile-ink" />}
        {hair.front && <path d={hair.front} className="fill-tile-ink" />}
        <g className="fill-tile-ink">
          {eye(20.5, f.eyes === "wink" ? "dots" : f.eyes)}
          {eye(27.5, f.eyes === "wink" ? "closed" : f.eyes)}
        </g>
        {f.glasses && (
          <g className="fill-none stroke-tile-ink" strokeWidth="1.2">
            <circle cx="20.5" cy="21" r="3.2" />
            <circle cx="27.5" cy="21" r="3.2" />
            <path d="M23.7 21h0.6" />
          </g>
        )}
        {f.mouth === "smile" && <path d="M20.8 26q3.2 3 6.4 0" className="fill-none stroke-tile-ink" strokeWidth="1.5" strokeLinecap="round" />}
        {f.mouth === "flat" && <path d="M21.8 27h4.4" className="fill-none stroke-tile-ink" strokeWidth="1.5" strokeLinecap="round" />}
        {f.mouth === "open" && <ellipse cx="24" cy="27" rx="1.6" ry="1.9" className="fill-tile-ink" />}
        {f.mouth === "grin" && <path d="M20.5 25.6h7q-3.5 5-7 0Z" className="fill-tile-ink" />}
      </g>
    </svg>
  )
}

function Avatar({ initials = "", seed, card = false, label, size = "md", className }: {
  initials?: string
  /** A customer known only by a card ending: a card glyph instead of a lone «•» (2026-11-30). */
  card?: boolean
  /** A person: their face is drawn from this (their id). Without it, the initials. */
  seed?: string
  /** Name it only when nothing beside it says who it is. */
  label?: string
  size?: "md" | "lg"
  className?: string
}) {
  return (
    <span
      data-slot="avatar"
      data-face={seed ? "" : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-tag-fill font-semibold text-tag-on-fill select-none",
        size === "md" ? "size-11 text-sm" : "size-12 text-base",
        className
      )}
    >
      {seed ? <Face seed={seed} /> : card ? <CardIcon className="size-5" /> : initials}
    </span>
  )
}

/**
 * The picture as the way to change it (2026-11-25): the avatar is the button, a camera badge at its corner says so,
 * as most apps do; the label names the action («Add Photo», «Change Photo»).
 */
function AvatarButton({ label, onClick, ...avatar }: Parameters<typeof Avatar>[0] & { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} data-slot="avatar-button" className="relative shrink-0 rounded-full outline-none focus-visible:focus-ring">
      <Avatar {...avatar} />
      {/* At the circle's edge, clear of the initials (2026-11-30: at -1 / size 6 it covered the M of «AM»). */}
      <span aria-hidden className="absolute -right-1.5 -bottom-1.5 flex size-5 items-center justify-center rounded-full bg-(--nb-color-action-primary) text-(color:--nb-color-action-on-primary) ring-2 ring-(--nb-color-surface-card)">
        <CameraIcon className="size-3.5" />
      </span>
    </button>
  )
}

export { Avatar, AvatarButton }
