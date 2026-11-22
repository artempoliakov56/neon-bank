/*
 * 1.5 Account created (mockup 1.5.1 «Congratulations!»), drawn as the mockups' success screen (decision 008).
 * Mine (UX audit): one success screen instead of three in a row; the note says what identity verification needs and
 * how long it takes, so the next step is not a surprise; the action names it («Verify Identity», not «Awesome!»).
 */
import { Button } from "@neon/ui/components/button"
import { SuccessScreen } from "@/success"

export function AccountCreated({ onContinue }: { onContinue: () => void }) {
  return (
    <SuccessScreen
      title="Congratulations!"
      message="Your account is created"
      note="Next, verify your identity to use all features: you will need an ID document, a selfie and your address. It takes about 5 minutes."
      actions={<Button block onClick={onContinue}>Verify Identity</Button>}
    />
  )
}
