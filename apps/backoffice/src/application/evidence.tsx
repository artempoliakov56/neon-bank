/* The evidence of an application, drawn from its data: photos of the document, the two faces, the bill (decision 015). */
import type { ReactNode } from "react"
import { countryName, formatDay, type Application, type FaceMove, type Side } from "@neon/case"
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

export function FacePair({ application, compact }: { application: Application; compact?: boolean }) {
  const picture = compact ? "h-32 w-auto max-w-full rounded-sm" : "h-auto w-full rounded-sm"
  return (
    <div className={compact ? "flex gap-4" : "grid max-w-120 grid-cols-2 gap-4"}>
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

const MOVE_LABEL: Record<FaceMove, string> = { straight: "Looking straight", left: "Head turned left", right: "Head turned right", smile: "Smiling" }
export const MOVE_SHORT: Record<FaceMove, string> = { straight: "Straight", left: "Left", right: "Right", smile: "Smile" }

/** The pictures of the face check, in the order the viewer pages them: the two to compare, then the four moves. */
export function facePictures(application: Application): { label: string; picture: ReactNode; move?: FaceMove }[] {
  const look = portraitLook(application)
  return [
    { label: "Portrait on the document", picture: <SpecimenPortrait look={look} label="Portrait on the document" className="h-auto w-full rounded-sm" /> },
    { label: "Selfie at the face check", picture: <SpecimenFace look={faceLook(application)} label="Selfie at the face check" className="h-auto w-full rounded-sm" /> },
    ...application.face.frames.map(({ move, image }) => ({
      move,
      label: `Frame: ${MOVE_LABEL[move]}`,
      picture: (
        <SpecimenFace
          look={image === "specimen-other-person" ? "d" : look}
          move={move}
          label={`Frame of the face check: ${MOVE_LABEL[move].toLowerCase()}`}
          className="h-auto w-full rounded-sm"
        />
      ),
    })),
  ]
}

export function ProofPhoto({ application }: { application: Application }) {
  const { holder, address, issued } = application.address.proof.read
  const lines = [address.line1, address.line2, [address.postcode, address.city, address.region].filter(Boolean).join(", "), countryName(address.country)].filter(Boolean)
  return <SpecimenBill data={{ holder, lines, issued: formatDay(issued) }} label="Specimen utility bill sent as proof of address" className="h-auto w-full" />
}
