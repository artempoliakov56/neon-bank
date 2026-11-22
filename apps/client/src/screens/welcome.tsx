/*
 * 1.1 Welcome (mockup 1.1.1). From the mockup: the wordmark with the lime O, the tagline, the primary action at the
 * bottom. Mine: «Create Account» (Title Case, says what happens), the tagline fixed («in your hands»).
 * «Already have an account» (log in, 1.3.x) is left for a later slice.
 */
import { Button } from "@neon/ui/components/button"
import { Screen } from "@/screen"

export function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <Screen actions={<Button block onClick={onStart}>Create Account</Button>}>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="text-base text-fg-secondary">Welcome to</p>
        <h1 aria-label="NEON BANK" className="flex flex-col text-3xl font-semibold tracking-[0.4em] indent-[0.4em]">{/* indent balances the spacing after the last letter */}
          <span>
            NE<span className="text-brand-strong">O</span>N
          </span>
          <span>BANK</span>
        </h1>
        <p className="text-base text-fg-secondary">Secure digital banking in your hands</p>
      </div>
    </Screen>
  )
}
