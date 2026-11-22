/*
 * The two overview screens of verification, as in the mockups (decision 009):
 *   Verify Your Identity — mockups 2.1.1 / 2.5.1 / 2.7.1 «Let's continue!»: a card for the document and one for the
 *     face check, «Scan» until done, then the card turns lime and offers «Retake»; Continue once both are done;
 *     «Skip» at the top right becomes «Later» (UX audit: say what skipping means — the account stays limited);
 *   Personal Data — mockups 2.9.1 / 2.12.1 / 2.14.1: personal information and the address, «Add» then «Edit».
 */
import { Button } from "@neon/ui/components/button"
import { FaceScanIcon, HomeIcon, IdCardIcon, PersonIcon } from "@neon/ui/components/icons"
import { TaskCard } from "@neon/ui/components/task-card"
import { docTitle, countryName } from "@/kyc/data"
import type { Kyc } from "@/kyc/state"
import { Screen } from "@/screen"

function Later({ onLater }: { onLater: () => void }) {
  return <Button variant="ghost" className="-mr-3 h-11 px-3 text-sm font-normal" onClick={onLater}>Later</Button>
}

export function IdentityHub({ kyc, onBack, onLater, onDocument, onFace, onContinue }: {
  kyc: Kyc
  onBack: () => void
  onLater: () => void
  onDocument: () => void
  onFace: () => void
  onContinue: () => void
}) {
  return (
    <Screen
      onBack={onBack}
      aside={<Later onLater={onLater} />}
      title="Verify Your Identity"
      lede="Use your phone's camera to capture the following:"
      actions={<Button block disabled={!kyc.docDone || !kyc.faceDone} onClick={onContinue}>Continue</Button>}
    >
      <TaskCard
        icon={<IdCardIcon />}
        title="Identity Document"
        description={kyc.docDone ? `${docTitle(kyc.docType)}, ${countryName(kyc.docCountry)}` : "Passport, national ID card, driving licence or residence permit"}
        done={kyc.docDone}
        action={<Button block variant={kyc.docDone ? "secondary" : "primary"} onClick={onDocument}>{kyc.docDone ? "Retake" : "Scan"}</Button>}
      />
      <TaskCard
        icon={<FaceScanIcon />}
        title="Face Check"
        description="A few head moves in front of the camera, to show it is really you"
        done={kyc.faceDone}
        action={<Button block variant={kyc.faceDone ? "secondary" : "primary"} onClick={onFace}>{kyc.faceDone ? "Retake" : "Start"}</Button>}
      />
    </Screen>
  )
}

export function PersonalHub({ kyc, onLater, onPersonal, onAddress, onContinue }: {
  kyc: Kyc
  onLater: () => void
  onPersonal: () => void
  onAddress: () => void
  onContinue: () => void
}) {
  const personalDone = Boolean(kyc.personal && kyc.background)
  return (
    <Screen
      aside={<Later onLater={onLater} />}
      title="Personal Data"
      lede="Last step: your details and where you live. We need them to open your account and to send you a card."
      actions={<Button block disabled={!personalDone || !kyc.address} onClick={onContinue}>Continue</Button>}
    >
      <TaskCard
        icon={<PersonIcon />}
        title="Personal Information"
        description="Name, date of birth, tax residence"
        done={personalDone}
        action={<Button block variant={personalDone ? "secondary" : "primary"} onClick={onPersonal}>{personalDone ? "Edit" : "Add Data"}</Button>}
      />
      <TaskCard
        icon={<HomeIcon />}
        title="Residence Address"
        description="Where you live now, with a recent proof"
        done={Boolean(kyc.address)}
        action={<Button block variant={kyc.address ? "secondary" : "primary"} onClick={onAddress}>{kyc.address ? "Edit" : "Add Address"}</Button>}
      />
    </Screen>
  )
}
