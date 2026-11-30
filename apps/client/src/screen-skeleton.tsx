/*
 * What shows while a part of the client is still loading (decision 031 loads the bank and the verification apart):
 * the coming screen's blocks in the kit's Skeleton, laid out with the Screen's own bar and padding (2026-11-30: the
 * first Home and the first Card were an empty page for about a second, only the lines). Shaped like what arrives, so
 * nothing jumps: the bank's Home (the greeting, the card, three actions, History), a tab's title over the card or
 * over blocks, and for anything else a title and two blocks. Loaded in the first paint, so it never waits itself.
 */
import { Skeleton } from "@neon/ui/components/skeleton"

type Shape = "home" | "card" | "tab" | "other"

/** The shape a step's screen has while it loads. */
export const skeletonFor = (at: string): Shape =>
  at === "home" ? "home" : at === "card" ? "card" : at === "spending" || at === "profile" ? "tab" : "other"

const Block = ({ className = "h-40" }: { className?: string }) => <Skeleton className={`w-full rounded-(--nb-radius-block) ${className}`} />

export function ScreenSkeleton({ shape }: { shape: Shape }) {
  return (
    <div role="status" aria-busy="true" data-screen-skeleton={shape} className="flex flex-1 flex-col">
      <span className="sr-only">Loading…</span>
      {/* The Screen's bar: 72 px, the greeting or the tab's title at its left. */}
      <div className="flex h-18 shrink-0 items-center gap-3 px-(--nb-page-px)">
        {shape === "home" ? (
          <>
            <Skeleton className="size-12 rounded-full" />
            <span className="flex flex-col gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-36" />
            </span>
          </>
        ) : (
          <Skeleton className="h-7 w-28" />
        )}
      </div>
      <div className={`flex flex-1 flex-col gap-4 px-(--nb-page-px) ${shape === "other" ? "pt-8" : "pt-3"}`}>
        {(shape === "home" || shape === "card") && <Block className="h-44" />}
        {shape === "home" && (
          <div className="flex justify-around py-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="flex flex-col items-center gap-2">
                <Skeleton className="size-10 rounded-full" />
                <Skeleton className="h-4 w-16" />
              </span>
            ))}
          </div>
        )}
        <Block className={shape === "home" ? "h-80" : "h-32"} />
        {shape !== "home" && <Block className="h-32" />}
      </div>
    </div>
  )
}
