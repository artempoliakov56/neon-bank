/*
 * Identity document, step by step (decision 009):
 *   Choose Your Document — issuing country, then the document type (UX audit: the mockups go straight to a scanner
 *     that does not know what it is looking for);
 *   Camera Access — mockups 2.2.1 / 2.3.2: a card with a switch; if access is refused, a dialog says how to allow it;
 *   Scanner — mockup 2.4.1: the camera under a dimmed layer, a frame that turns lime once the document is in it,
 *     «Analyzing…», a shutter button; one side at a time;
 *   Check the Photo — mine (UX audit): the shot with what was checked, Retake or Use Photo; a failed check says
 *     what to fix.
 * The prototype has no camera: the «camera» shows a drawn specimen, and the server switch decides whether the shot
 * passes (Success), fails a check (Error) or never uploads (No response).
 */
import { useEffect, useState } from "react"
import { LoaderCircleIcon } from "lucide-react"
import { Button } from "@neon/ui/components/button"
import { ChoiceCard, ChoiceGroup } from "@neon/ui/components/choice"
import { Dialog } from "@neon/ui/components/dialog"
import { FieldDescription, FieldError } from "@neon/ui/components/field"
import { CheckIcon, ChevronDownIcon, CloseIcon } from "@neon/ui/components/icons"
import { Select } from "@neon/ui/components/select"
import { Switch } from "@neon/ui/components/switch"
import { COUNTRY_ITEMS, countryName, docTypesFor, type DocType } from "@/kyc/data"
import { DocumentDrawing } from "@/kyc/illustrations"
import { NO_CONNECTION, useRespond } from "@/prototype"
import { Screen } from "@/screen"
import { useScreenStart } from "@/screen-start"

export function ChooseDocument({ country, type, onBack, onNext }: {
  country: string | null
  type: DocType | null
  onBack: () => void
  onNext: (country: string, type: DocType) => void
}) {
  const [c, setC] = useState(country)
  const [t, setT] = useState<DocType | null>(type)
  const types = docTypesFor(c)
  const typeOk = t !== null && types.some((d) => d.value === t)

  return (
    <Screen
      onBack={onBack}
      title="Choose Your Document"
      lede="It must be valid and show your photo. We use it to confirm your identity."
      actions={<Button block disabled={!c || !typeOk} onClick={() => c && t && onNext(c, t)}>Continue</Button>}
    >
      <Select id="doc-country" label="Issuing country" items={COUNTRY_ITEMS} value={c} valid={Boolean(c)} onValueChange={(v) => setC(v)} />
      {c && (
        <ChoiceGroup aria-label="Document type" value={typeOk ? t : null} onValueChange={(v) => setT(v as DocType)}>
          {types.map((d) => (
            <ChoiceCard key={d.value} value={d.value} title={d.title} description={d.description} />
          ))}
        </ChoiceGroup>
      )}
    </Screen>
  )
}

export function CameraAccess({ onBack, onGranted }: { onBack: () => void; onGranted: () => void }) {
  const respond = useRespond()
  const [on, setOn] = useState(false)
  const [asking, setAsking] = useState(false)
  const [refused, setRefused] = useState(false)
  const [error, setError] = useState("")

  async function ask(next: boolean) {
    if (!next) return setOn(false)
    setAsking(true)
    setError("")
    const answer = await respond()
    setAsking(false)
    if (answer === "success") setOn(true)
    else if (answer === "error") setRefused(true)
    else setError("The camera did not answer. Close other apps that use it and try again")
  }

  return (
    <Screen
      onBack={onBack}
      title="Camera Access"
      lede="To scan your document and take a selfie, allow NEON BANK to use the camera."
      actions={<Button block disabled={!on} onClick={onGranted}>Continue</Button>}
    >
      <section className="flex flex-col gap-4 rounded-(--nb-field-radius) bg-(--nb-field-bg) p-4">
        <div className="flex items-center gap-2">
          <span className="flex-1 text-base font-semibold" id="camera-label">Camera</span>
          <Switch aria-labelledby="camera-label" aria-describedby="camera-why" checked={on} disabled={asking} onCheckedChange={ask} />
        </div>
        <p id="camera-why" className="text-sm">Used only while you scan your document and take a selfie. Nothing is recorded outside these steps.</p>
      </section>
      {error && <FieldError>{error}</FieldError>}
      <FieldDescription>Prototype: Success allows the camera, Error refuses it.</FieldDescription>
      <Dialog
        open={refused}
        onOpenChange={setRefused}
        title="How to Allow the Camera"
        description="Camera access is turned off for NEON BANK. Open the settings, allow the camera for this app, then come back."
        actions={
          <>
            <Button variant="secondary" onClick={() => setRefused(false)}>Cancel</Button>
            <Button onClick={() => { setRefused(false); setOn(true) }}>I Allowed It</Button>
          </>
        }
      />
    </Screen>
  )
}

/** Full-bleed camera layout: dimmed «camera» with a frame, a top bar, an instruction and a bottom bar. */
function CameraLayout({ title, onBack, instruction, children, bottom }: {
  title: string
  onBack: () => void
  instruction: string
  children: React.ReactNode
  bottom: React.ReactNode
}) {
  const root = useScreenStart<HTMLDivElement>()
  return (
    <div ref={root} data-camera className="relative flex flex-1 flex-col bg-surface-panel">
      <div className="flex h-12.5 shrink-0 items-center gap-2 bg-(--nb-overlay) px-(--nb-page-px)">
        <button type="button" aria-label="Back" onClick={onBack} className="-m-2.5 flex size-11 items-center justify-center rounded-full outline-none focus-visible:focus-ring">
          <ChevronDownIcon className="size-8 rotate-90" />
        </button>
        <h1 tabIndex={-1} className="flex-1 text-center text-base font-semibold outline-none">{title}</h1>
        <span className="size-6" />
      </div>
      <p className="px-8 py-8 text-center text-sm font-semibold">{instruction}</p>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-(--nb-page-px) pb-8">{children}</div>
      <div className="flex shrink-0 flex-col items-center gap-4 bg-(--nb-overlay) px-(--nb-page-px) pt-4 pb-6">{bottom}</div>
    </div>
  )
}

export function Scanner({ side, sides, country, onBack, onShot }: {
  side: "front" | "back"
  sides: 1 | 2
  country: string
  onBack: () => void
  onShot: () => void
}) {
  const [aligned, setAligned] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setAligned(true), 1200)
    return () => clearTimeout(t)
  }, [side])

  const name = sides === 1 ? "Photo Page" : side === "front" ? "Front Side" : "Back Side"
  return (
    <CameraLayout
      title={`Scan ${name}`}
      onBack={onBack}
      instruction={aligned ? "Hold still and take the photo" : "Place the whole document inside the frame, in good light"}
      bottom={
        <>
          <p role="status" className="flex h-5 items-center gap-2 text-sm text-fg-secondary">
            {aligned ? "Document found" : <>Looking for the document… <LoaderCircleIcon aria-hidden className="size-4 animate-spin text-brand-strong" /></>}
          </p>
          <button
            type="button"
            aria-label="Take photo"
            disabled={!aligned}
            onClick={onShot}
            className="flex size-17.5 items-center justify-center rounded-full ring-4 ring-fg-primary outline-none focus-visible:focus-ring disabled:ring-fg-disabled"
          >
          </button>
          {sides === 2 && <p className="text-sm text-fg-secondary">Side {side === "front" ? 1 : 2} of 2</p>}
        </>
      }
    >
      <div
        data-aligned={aligned || undefined}
        className="w-full rounded-(--nb-radius-block) p-2 ring-4 ring-line-input transition-colors data-aligned:ring-(--nb-step-done)"
      >
        <DocumentDrawing side={side} country={countryName(country)} className="w-full" />
      </div>
    </CameraLayout>
  )
}

// [passed, failed]
const CHECKS: [string, string][] = [
  ["All four corners are in the photo", "A corner is cut off"],
  ["The text is sharp and readable", "The text is blurry"],
  ["No glare on the photo or the text", "Glare covers part of the document"],
]

export function CheckPhoto({ side, country, onRetake, onUse }: {
  side: "front" | "back"
  country: string
  onRetake: () => void
  onUse: () => void
}) {
  const respond = useRespond()
  // One check per photo: the switch sets the next answer, it must not change a result already on screen.
  const [check] = useState(() => respond)
  const [state, setState] = useState<"checking" | "ok" | "blurry" | "offline">("checking")

  useEffect(() => {
    let live = true
    check().then((a) => live && setState(a === "success" ? "ok" : a === "error" ? "blurry" : "offline"))
    return () => { live = false }
  }, [check])

  return (
    <Screen
      onBack={onRetake}
      title="Check the Photo"
      lede={state === "blurry" ? "The photo is not sharp enough to read. Retake it: hold the phone still, in good light, without flash." : "Make sure everything on the document can be read."}
      actions={
        <>
          {state === "offline" && <FieldError>{NO_CONNECTION}</FieldError>}
          {state === "ok" && <Button block onClick={onUse}>Use Photo</Button>}
          <Button block variant={state === "ok" ? "secondary" : "primary"} disabled={state === "checking"} onClick={onRetake}>Retake</Button>
        </>
      }
    >
      <div className="rounded-(--nb-radius-block) bg-surface-panel p-2">
        <DocumentDrawing side={side} country={countryName(country)} className={`w-full ${state === "blurry" ? "blur-[2px]" : ""}`} />
      </div>
      <ul aria-label="Photo checks" className="flex flex-col gap-2">
        {CHECKS.map(([passed, failedText], i) => {
          const failed = state === "blurry" && i === 1
          const mark = state === "checking" ? "wait" : state === "offline" ? "none" : failed ? "fail" : "ok"
          return (
            <li key={passed} className="flex items-center gap-2 text-base text-fg-secondary">
              {mark === "ok" && <CheckIcon aria-hidden className="size-4 shrink-0 rounded-full bg-(--nb-step-done) text-(color:--nb-step-done-mark)" />}
              {mark === "fail" && <CloseIcon aria-hidden className="size-4 shrink-0 rounded-full bg-destructive-fill text-destructive-on-fill" />}
              {mark === "wait" && <LoaderCircleIcon aria-hidden className="size-4 shrink-0 animate-spin text-brand-strong" />}
              {mark === "none" && <span aria-hidden className="size-4 shrink-0 rounded-full ring-1 ring-line-input ring-inset" />}
              <span className={failed ? "text-error-text" : undefined}>{failed ? failedText : passed}</span>
              <span className="sr-only">{{ ok: "passed", fail: "failed", wait: "checking", none: "not checked" }[mark]}</span>
            </li>
          )
        })}
      </ul>
    </Screen>
  )
}
