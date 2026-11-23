/*
 * Opening an application (decisions 019, 022): before the page, a skeleton of it as it will stand, so nothing jumps
 * when it arrives; or the error, with Try Again and the way back to the list. The prototype's «Screen» switch says
 * which, at once.
 */
import type { ReactNode } from "react"
import { Button, buttonVariants } from "@neon/ui/components/button"
import { Card, CardContent } from "@neon/ui/components/card"
import { EmptyState } from "@neon/ui/components/empty-state"
import { ArrowBackIcon } from "@neon/ui/components/icons"
import { Skeleton } from "@neon/ui/components/skeleton"
import { follow } from "../navigation.ts"
import { AppBar, queueLink } from "../shell.tsx"
import { useScreenLoad } from "../prototype.tsx"

export function Opening({ id, children }: { id: string; children: ReactNode }) {
  const { state, again } = useScreenLoad()
  if (state === "ready") return children
  if (state === "loading") return <CaseSkeleton />
  // Inside the application's own frame: the bar, the way back, then the error where the case would be (022).
  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <AppBar />
      <BackRow id={id} />
      <main className="flex flex-1 p-(--nb-page-px)">
        <Card as="section" aria-label="The application did not open" className="mx-auto w-full max-w-180 self-start">
          <EmptyState
            role="alert"
            tone="error"
            title="The application did not open"
            actions={
              <>
                <Button onClick={again}>Try Again</Button>
                <a href={queueLink()} onClick={follow} className={buttonVariants({ variant: "secondary", className: "focus-visible:focus-ring" })}>
                  All Applications
                </a>
              </>
            }
          >
            NEON BANK answered with an error. Nothing was changed. Try again in a moment.
          </EmptyState>
        </Card>
      </main>
    </div>
  )
}

/** The case header's first row before the case is there: the way back and the number, as it will stand. */
function BackRow({ id }: { id: string }) {
  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
      <span data-density="s" className="flex">
        <a href={queueLink()} onClick={follow} className={buttonVariants({ variant: "secondary", className: "gap-1.5 focus-visible:focus-ring" })}>
          <ArrowBackIcon aria-hidden className="size-5" />
          All Applications
        </a>
      </span>
      <h1 className="text-xl font-semibold tabular-nums">{id}</h1>
    </header>
  )
}

/** The page as it will stand: the header, then Personal Information beside Face Match over Proof of Address. */
function CaseSkeleton() {
  const card = (rows: number, key: string) => (
    <Card key={key} className="grid gap-3 px-(--card-spacing) md:grid-cols-[14.5rem_minmax(0,1fr)] xl:grid-cols-[12.5rem_minmax(0,1fr)] min-[87.5rem]:grid-cols-[14.5rem_minmax(0,1fr)]">
      <CardContent className="flex flex-col gap-2 px-0">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="aspect-[1.58] w-full" />
      </CardContent>
      <CardContent className="flex flex-col gap-2 px-0">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-5 w-full" />
        ))}
      </CardContent>
    </Card>
  )
  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      {/* The bar and the way back are there at once: only the case is coming (022). */}
      <AppBar />
      <div aria-busy="true" className="flex flex-1 flex-col">
      <p role="status" className="sr-only">
        Loading the application…
      </p>
      <header className="flex flex-col gap-2 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </header>
      <main className="flex flex-1 p-(--nb-page-px)">
        <div className="mx-auto flex w-full max-w-400 min-w-0 flex-col gap-(--nb-section-gap) xl:flex-row xl:items-start">
          <div className="flex min-w-0 flex-col gap-(--nb-section-gap) xl:flex-1">{card(14, "personal")}</div>
          <div className="flex min-w-0 flex-col gap-(--nb-section-gap) xl:flex-1">
            {card(3, "face")}
            {card(6, "address")}
          </div>
        </div>
      </main>
      </div>
    </div>
  )
}
