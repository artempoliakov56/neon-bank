/*
 * Opening an application (decision 019): it comes from the prototype's server, so the screen has three states
 * before it: loading (a skeleton of the page as it will stand, so nothing jumps when it arrives), an error and no
 * response, each with Try Again and the way back to the list. The data are the examples, already in memory; only the
 * answer is the switch's.
 */
import { useEffect, useState, type ReactNode } from "react"
import { Alert } from "@neon/ui/components/alert"
import { Button, buttonVariants } from "@neon/ui/components/button"
import { Card, CardContent } from "@neon/ui/components/card"
import { Skeleton } from "@neon/ui/components/skeleton"
import { follow } from "../navigation.ts"
import { NO_CONNECTION, useRespond, type Response } from "../prototype.tsx"

type State = "loading" | Response

export function Opening({ id, children }: { id: string; children: ReactNode }) {
  const respond = useRespond()
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<State>("loading")
  useEffect(() => {
    let current = true
    setState("loading")
    void respond().then((answer) => current && setState(answer))
    return () => {
      current = false
    }
    // A new attempt asks again; a change of the switch waits for Try Again, as a real server would.
  }, [attempt])
  if (state === "success") return children
  if (state === "loading") return <CaseSkeleton />
  return (
    <main className="mx-auto flex w-full max-w-180 flex-col gap-(--nb-section-gap) p-(--nb-page-px)">
      <h1 className="text-xl font-semibold">Application {id}</h1>
      <Alert
        role="alert"
        tone="error"
        title="The application did not open"
        action={<Button onClick={() => setAttempt((n) => n + 1)}>Try Again</Button>}
      >
        {state === "error" ? "NEON BANK answered with an error. Try again in a moment." : NO_CONNECTION}
      </Alert>
      <a href="?" onClick={follow} className={buttonVariants({ variant: "link", className: "self-start px-0 focus-visible:focus-ring" })}>
        All Applications
      </a>
    </main>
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
    <div aria-busy="true" className="flex min-h-dvh flex-col bg-surface-page">
      <p role="status" className="sr-only">
        Loading the application…
      </p>
      <header className="flex flex-col gap-2 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-4">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-7 w-72 max-w-full" />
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
  )
}
