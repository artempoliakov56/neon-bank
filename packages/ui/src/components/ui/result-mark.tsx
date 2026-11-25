/*
 * ResultMark — ours, not a shadcn file (2026-11-25): the big mark of a result screen, as the mockups' «check_icon /
 * big» (100 px: a filled centre of 60 and two waves of 80 and 100), drawn as a vector so it takes the outcome's
 * colour. The waves are the centre's own colour, each fainter (`result.*-wave-near` 24 %, `-far` 10 %).
 *   success   — lime, the check (the mockups' own path);
 *   attention — lavender, the action's colour, with the «again» arrow: something is asked of the client;
 *   failed    — the failed mark's red with a cross.
 * Decorative (`aria-hidden`): the screen's title says the outcome. The waves move in the client's motion.css
 * (`[data-slot=result-mark] [data-wave]`); here the mark is still.
 */
import { cn } from "cn"
import { CloseIcon, RotateIcon } from "./icons"

type Tone = "success" | "attention" | "failed"

const CENTRE: Record<Tone, string> = {
  success: "fill-(--nb-color-brand-fill) text-(color:--nb-color-brand-on-fill)",
  attention: "fill-(--nb-color-action-primary) text-(color:--nb-color-action-on-primary)",
  failed: "fill-(--nb-mark-failed) text-(color:--nb-mark-failed-ink)",
}
const WAVE: Record<Tone, { near: string; far: string }> = {
  success: { near: "fill-(--nb-color-result-success-wave-near)", far: "fill-(--nb-color-result-success-wave-far)" },
  attention: { near: "fill-(--nb-color-result-attention-wave-near)", far: "fill-(--nb-color-result-attention-wave-far)" },
  failed: { near: "fill-(--nb-color-result-failed-wave-near)", far: "fill-(--nb-color-result-failed-wave-far)" },
}

function ResultMark({ tone = "success", className }: { tone?: Tone; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden focusable="false" data-slot="result-mark" data-tone={tone} className={cn("size-25 overflow-visible", className)}>
      <circle data-wave="far" cx="50" cy="50" r="50" className={WAVE[tone].far} />
      <circle data-wave="near" cx="50" cy="50" r="40" className={WAVE[tone].near} />
      <g data-centre className={CENTRE[tone]}>
        <circle cx="50" cy="50" r="30" />
        {tone === "success" && (
          <path
            fill="currentColor"
            d="M45.2769 56.0817L61.575 39.7836C61.9596 39.399 62.4163 39.2067 62.9452 39.2067C63.474 39.2067 63.9307 39.399 64.3154 39.7836C64.7 40.1683 64.8923 40.625 64.8923 41.1538C64.8923 41.6827 64.7 42.1394 64.3154 42.524L46.6231 60.2163C46.2384 60.601 45.7897 60.7933 45.2769 60.7933C44.7641 60.7933 44.3154 60.601 43.9307 60.2163L35.6615 51.9471C35.2769 51.5625 35.0926 51.1058 35.1086 50.5769C35.1247 50.0481 35.325 49.5913 35.7096 49.2067C36.0942 48.8221 36.5509 48.6298 37.0798 48.6298C37.6086 48.6298 38.0654 48.8221 38.45 49.2067L45.2769 56.0817Z"
          />
        )}
        {tone === "attention" && <RotateIcon x={34} y={34} width={32} height={32} />}
        {tone === "failed" && <CloseIcon x={30} y={30} width={40} height={40} />}
      </g>
    </svg>
  )
}

export { ResultMark }
