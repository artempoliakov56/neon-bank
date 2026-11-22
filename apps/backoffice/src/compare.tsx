/*
 * The comparison page (docs/rules.md, section 5, «Variants before the screen»): the layouts with the same case
 * and the same width, each a real viewport in a frame, scaled to fit. Not the product; it goes to the archive once
 * a layout is chosen.
 */
import { useLayoutEffect, useRef, useState } from "react"
import { EXAMPLES } from "@neon/case/examples"
import { Button, buttonVariants } from "@neon/ui/components/button"
import { Select } from "@neon/ui/components/select"
import { fullName } from "./application/checks.ts"
import { STATUS } from "./application/view.ts"
import { variantUrl, VARIANTS, type Variant } from "./variants.ts"

const VIEWS = { "1440": [1440, 900], "768": [768, 1024], "375": [375, 812] } as const
type View = keyof typeof VIEWS

// Listed: the keys of an object that read as numbers come out smallest first.
const VIEW_ORDER: View[] = ["1440", "768", "375"]

const SAME_CASES: [id: string, label: string][] = [
  ["NB-00000001", "Normal"],
  ["NB-00000002", "Problem"],
  ["NB-00000008", "Waiting for Client"],
  ["NB-00000003", "Very Long"],
]
const CASE_ITEMS = EXAMPLES.map((a) => ({ value: a.id, label: `${a.id.slice(-2)} · ${fullName(a.personal)} · ${STATUS[a.status].label}` }))

function Frame({ variant, id, view }: { variant: Variant; id: string; view: View }) {
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(0)
  const [width, height] = VIEWS[view]
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setRoom(entry!.contentRect.width))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  const scale = Math.min(1, room / width)
  return (
    <div ref={box} className="w-full min-w-0">
      {room > 0 && (
        // Scaling a whole viewport: these numbers are the frame's geometry, not layout values.
        <div className="relative overflow-hidden rounded-(--nb-radius-block) bg-surface-card shadow-card" style={{ width: width * scale, height: height * scale }}>
          <iframe
            title={`${VARIANTS[variant].title}, ${view} wide`}
            src={variantUrl(variant, id)}
            className="absolute top-0 left-0 max-w-none origin-top-left"
            style={{ width, height, transform: `scale(${scale})` }}
          />
        </div>
      )}
    </div>
  )
}

export function Compare() {
  const [id, setId] = useState(SAME_CASES[0]![0])
  const [view, setView] = useState<View>("1440")
  return (
    <div className="flex min-h-dvh flex-col gap-(--nb-section-gap) bg-surface-panel p-(--nb-page-px)">
      <header className="flex flex-col gap-3">
        <h1 className="text-xl font-semibold">Application Screen: Four Layouts</h1>
        <div data-density="s" className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-fg-secondary">Case</span>
          {SAME_CASES.map(([value, label]) => (
            <Button key={value} variant={value === id ? "primary" : "secondary"} aria-pressed={value === id} onClick={() => setId(value)}>{label}</Button>
          ))}
          <div className="w-80 max-w-full min-w-0">
            <Select inRow label="Every case" items={CASE_ITEMS} value={id} onValueChange={setId} />
          </div>
          <span className="text-sm text-fg-secondary">Width</span>
          {VIEW_ORDER.map((value) => (
            <Button key={value} variant={value === view ? "primary" : "secondary"} aria-pressed={value === view} onClick={() => setView(value)}>{value}</Button>
          ))}
        </div>
      </header>
      <main className="grid items-start gap-(--nb-section-gap) md:grid-cols-2">
        {(Object.keys(VARIANTS) as Variant[]).map((variant) => (
          <section key={variant} aria-label={VARIANTS[variant].title} className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-col gap-1 md:min-h-28 lg:min-h-24">
              <h2 className="text-base font-semibold">{VARIANTS[variant].title}</h2>
              <p className="text-sm text-fg-secondary">{VARIANTS[variant].idea}</p>
              <a href={variantUrl(variant, id)} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "link", className: "self-start focus-visible:focus-ring" })}>
                Open Full Size
              </a>
            </div>
            <Frame variant={variant} id={id} view={view} />
          </section>
        ))}
      </main>
    </div>
  )
}
