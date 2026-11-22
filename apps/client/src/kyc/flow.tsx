/*
 * Identity verification, slice 2 of the client flow (decision 009). The mockups' order, with the UX audit's steps
 * put inside it:
 *   Verify Your Identity (hub) → document: choose → camera access (once) → scan → check the photo → [back side]
 *                              → face: consent → face check
 *   → Documents Received → Personal Data (hub) → Personal Information → Background Information; Residence Address
 *   → Check Your Details → In Review.
 * Edits from «Check Your Details» come back to it. The steps are a typed state, as in app.tsx (decision 007).
 * A document being chosen or scanned is a draft: it replaces the scanned one only when its last photo is accepted,
 * so going back never leaves a document in the details that was not scanned.
 */
import { useState } from "react"
import { Button } from "@neon/ui/components/button"
import { AddressForm } from "@/kyc/address"
import { DOC_TYPES, READ_FROM_DOCUMENT } from "@/kyc/data"
import { CameraAccess, CheckPhoto, ChooseDocument, Scanner } from "@/kyc/document"
import { FaceCheck, FaceConsent } from "@/kyc/face"
import { IdentityHub, PersonalHub } from "@/kyc/hubs"
import { BackgroundInfo, PersonalInfo } from "@/kyc/personal"
import { EMPTY_KYC, type Kyc } from "@/kyc/state"
import { InReview, Summary } from "@/kyc/summary"
import { SuccessScreen } from "@/success"

type Side = "front" | "back"
type Step =
  | { at: "hub" }
  | { at: "choose" }
  | { at: "camera"; then: "document" | "face" }
  | { at: "scan"; side: Side }
  | { at: "check"; side: Side }
  | { at: "face-consent" }
  | { at: "face" }
  | { at: "received" }
  | { at: "personal-hub" }
  | { at: "personal" }
  | { at: "background" }
  | { at: "address" }
  | { at: "summary" }
  | { at: "in-review" }

export type KycStart = "hub" | "personal-hub" | "summary"

export function KycFlow({ initial, start, onExit, onLater, onHome }: {
  /** Where to open (the prototype's «Jump to»); by default where the client left off. */
  start?: KycStart
  /** What was given before «Later», to carry on from. */
  initial: Kyc | null
  /** Back from the first screen: what was given is kept. */
  onExit: (kyc: Kyc) => void
  /** «Later»: the account stays limited. */
  onLater: (kyc: Kyc) => void
  /** After sending, to the home screen. */
  onHome: (kyc: Kyc) => void
}) {
  const [kyc, setKyc] = useState<Kyc>(initial ?? EMPTY_KYC)
  const [step, setStep] = useState<Step>({ at: start ?? (initial?.docDone && initial.faceDone ? "personal-hub" : "hub") })
  // Consent is asked after camera access, so either of these means access was given.
  const [camera, setCamera] = useState(Boolean(initial?.docDone || initial?.faceConsent))
  const [draft, setDraft] = useState<Pick<Kyc, "docCountry" | "docType"> | null>(null)
  const doc = draft ?? kyc
  const [fromSummary, setFromSummary] = useState(start === "summary")
  const update = (patch: Partial<Kyc>) => setKyc((k) => ({ ...k, ...patch }))
  const go = (s: Step) => setStep(s)
  const sides = DOC_TYPES.find((d) => d.value === doc.docType)?.sides ?? 1
  const afterEdit = (s: Step) => go(fromSummary ? { at: "summary" } : s)

  switch (step.at) {
    case "hub":
      return (
        <IdentityHub
          kyc={kyc}
          onBack={() => onExit(kyc)}
          onLater={() => onLater(kyc)}
          onDocument={() => go({ at: "choose" })}
          onFace={() => go(camera ? { at: "face-consent" } : { at: "camera", then: "face" })}
          onContinue={() => go({ at: "received" })}
        />
      )
    case "choose":
      return (
        <ChooseDocument
          country={doc.docCountry}
          type={doc.docType}
          onBack={() => { setDraft(null); go(fromSummary ? { at: "summary" } : { at: "hub" }) }}
          onNext={(docCountry, docType) => {
            setDraft({ docCountry, docType })
            go(camera ? { at: "scan", side: "front" } : { at: "camera", then: "document" })
          }}
        />
      )
    case "camera":
      return (
        <CameraAccess
          onBack={() => go(step.then === "document" ? { at: "choose" } : { at: "hub" })}
          onGranted={() => { setCamera(true); go(step.then === "document" ? { at: "scan", side: "front" } : { at: "face-consent" }) }}
        />
      )
    case "scan":
      return (
        <Scanner
          key={step.side}
          side={step.side}
          sides={sides}
          country={doc.docCountry ?? ""}
          onBack={() => go(step.side === "back" ? { at: "check", side: "front" } : { at: "choose" })}
          onShot={() => go({ at: "check", side: step.side })}
        />
      )
    case "check":
      return (
        <CheckPhoto
          key={step.side}
          side={step.side}
          country={doc.docCountry ?? ""}
          onRetake={() => go({ at: "scan", side: step.side })}
          onUse={() => {
            if (step.side === "front" && sides === 2) return go({ at: "scan", side: "back" })
            update({ ...draft, docDone: true })
            setDraft(null)
            afterEdit({ at: "hub" })
          }}
        />
      )
    case "face-consent":
      return (
        <FaceConsent
          agreed={kyc.faceConsent}
          onBack={() => go({ at: "hub" })}
          onStart={() => { update({ faceConsent: true }); go({ at: "face" }) }}
        />
      )
    case "face":
      return <FaceCheck onBack={() => go({ at: "face-consent" })} onDone={() => { update({ faceDone: true }); go({ at: "hub" }) }} />
    case "received":
      return (
        <SuccessScreen
          title="Congratulations!"
          message="Your document and face check are received"
          note="Very little is left: your personal details and address."
          actions={<Button block onClick={() => go({ at: "personal-hub" })}>Continue</Button>}
        />
      )
    case "personal-hub":
      return (
        <PersonalHub
          kyc={kyc}
          onLater={() => onLater(kyc)}
          onPersonal={() => go({ at: "personal" })}
          onAddress={() => go({ at: "address" })}
          onContinue={() => { setFromSummary(true); go({ at: "summary" }) }}
        />
      )
    case "personal": {
      const r = READ_FROM_DOCUMENT
      return (
        <PersonalInfo
          initial={kyc.personal ?? { firstName: r.firstName, middleName: r.middleName, lastName: r.lastName, gender: r.gender, dateOfBirth: r.dateOfBirth }}
          fromDocument={!kyc.personal}
          onBack={() => go(fromSummary ? { at: "summary" } : { at: "personal-hub" })}
          onNext={(personal) => { update({ personal }); afterEdit({ at: "background" }) }}
        />
      )
    }
    case "background": {
      const fromPassport = kyc.docType === "passport" || kyc.docType === "id-card"
      return (
        <BackgroundInfo
          initial={kyc.background ?? { residence: null, citizenship: fromPassport ? kyc.docCountry : null, taxCountry: null, taxId: "", funds: null, pep: false }}
          onBack={() => go(fromSummary ? { at: "summary" } : { at: "personal" })}
          onDone={(background) => { update({ background }); afterEdit({ at: "personal-hub" }) }}
        />
      )
    }
    case "address":
      return (
        <AddressForm
          initial={kyc.address ?? { line1: "", line2: "", city: "", region: "", postcode: "", country: kyc.background?.residence ?? null, proof: null }}
          onBack={() => go(fromSummary ? { at: "summary" } : { at: "personal-hub" })}
          onDone={(address) => { update({ address }); afterEdit({ at: "personal-hub" }) }}
        />
      )
    case "summary":
      return (
        <Summary
          kyc={kyc}
          onBack={() => { setFromSummary(false); go({ at: "personal-hub" }) }}
          onEditDocument={() => go({ at: "choose" })}
          onEditPersonal={() => go({ at: "personal" })}
          onEditBackground={() => go({ at: "background" })}
          onEditAddress={() => go({ at: "address" })}
          onSubmitted={() => go({ at: "in-review" })}
        />
      )
    case "in-review":
      return <InReview onHome={() => onHome(kyc)} />
  }
}
