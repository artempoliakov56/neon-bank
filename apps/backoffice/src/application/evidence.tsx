/* The evidence of an application, drawn from its data: photos of the document, the two faces, the bill (decision 015). */
import { countryName, formatDay, type Application, type Side } from "@neon/case"
import { SpecimenBill, SpecimenFace, SpecimenPhoto, SpecimenPortrait } from "@neon/ui/components/specimen"
import { faceLook, portraitLook, specimenDocument } from "./view.ts"

export function DocumentPhoto({ application, side }: { application: Application; side: Side }) {
  return (
    <SpecimenPhoto
      side={side}
      data={specimenDocument(application)}
      look={portraitLook(application)}
      blurred={application.document.photos.find((p) => p.side === side)?.image === "specimen-blurred"}
      label={`Photo of the ${side} side of the specimen document`}
      className="h-auto w-full"
    />
  )
}

/** `row`: two pictures side by side, each a fixed share of a narrow column (layout D). */
export function FacePair({ application, compact, row }: { application: Application; compact?: boolean; row?: boolean }) {
  const picture = compact ? "h-32 w-auto max-w-full rounded-sm" : "h-auto w-full rounded-sm"
  return (
    <div className={row ? "grid w-full max-w-60 grid-cols-2 gap-2" : compact ? "flex gap-4" : "grid max-w-120 grid-cols-2 gap-4"}>
      <figure className="flex min-w-0 flex-col gap-1">
        <SpecimenPortrait look={portraitLook(application)} label="Portrait on the document" className={picture} />
        <figcaption className="text-xs text-fg-secondary">On the document</figcaption>
      </figure>
      <figure className="flex min-w-0 flex-col gap-1">
        <SpecimenFace look={faceLook(application)} label="Frame from the face check" className={picture} />
        <figcaption className="text-xs text-fg-secondary">At the face check</figcaption>
      </figure>
    </div>
  )
}

export function ProofPhoto({ application }: { application: Application }) {
  const { holder, address, issued } = application.address.proof.read
  const lines = [address.line1, address.line2, [address.postcode, address.city, address.region].filter(Boolean).join(", "), countryName(address.country)].filter(Boolean)
  return <SpecimenBill data={{ holder, lines, issued: formatDay(issued) }} label="Specimen utility bill sent as proof of address" className="h-auto w-full" />
}
