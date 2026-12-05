/*
 * The client's own application: what the forms hold, who is signed in, and the application sent from them.
 * Every change goes through the model of @neon/case. In the demo the store holds the newest version (`latest`), with
 * the operator's decisions in it, and hears of every change the client makes (`onApplication`).
 */
import { useState } from "react"
import { openRequest, transition, type Action, type Application } from "@neon/case"
import type { KycStart } from "@/kyc/flow"
import type { Kyc } from "@/kyc/state"
import { toApplication } from "@/kyc/to-application"

export type ApplicationState = ReturnType<typeof useApplication>

export function useApplication({ latest, onApplication }: {
  latest?: (id: string) => Application | undefined
  onApplication?: (application: Application) => void
}) {
  const [kyc, setKyc] = useState<Kyc | null>(null)
  const [start, setStart] = useState<KycStart | undefined>()
  // Back from verification leads to where it was entered from: «Account created», or Home for a client who logged in.
  const [loggedIn, setLoggedIn] = useState(false)
  // Whose account it is: known once the e-mail is verified or the client has logged in.
  const [email, setEmail] = useState("")
  const [application, setApplication] = useState<Application | null>(null)

  // The store's version wins: it holds the operator's decision.
  const current = application ? (latest?.(application.id) ?? application) : null

  /** A change the client made: kept here and told to the store. */
  function keep(next: Application) {
    setApplication(next)
    onApplication?.(next)
  }

  function send(given: Kyc, confirmedAt: string) {
    setKyc(given)
    keep(toApplication(given, email, confirmedAt))
  }

  /** Sending again: the asked blocks as they are now, through the model's `resend`. */
  function sendAgain(given: Kyc) {
    if (!current) return
    const asked = openRequest(current)?.blocks ?? []
    const fresh = toApplication(given, email, new Date().toISOString())
    const changes = Object.fromEntries(asked.map((block) => [block, fresh[block]]))
    const result = transition(current, { type: "resend", at: new Date().toISOString(), changes })
    // The screen offers Send Again only with every asked block redone: a refusal is a fault of the screen.
    if (!result.ok) throw new Error(result.error)
    setKyc(given)
    keep(result.application)
  }

  /** The client asks the bank to look again at a rejection. Returns the model's refusal, or null. */
  function appeal(note: string): string | null {
    if (!current) return null
    const result = transition(current, { type: "appeal", at: new Date().toISOString(), note })
    if (!result.ok) return result.error
    keep(result.application)
    return null
  }

  /** The prototype panel's operator, for the client alone: what the back-office would decide. */
  function decide(action: Action) {
    if (!current) return
    const result = transition(current, action)
    if (result.ok) setApplication(result.application)
  }

  return {
    kyc, setKyc, start, setStart, loggedIn, setLoggedIn, email, setEmail, setApplication,
    current, send, sendAgain, appeal, decide,
    firstName: kyc?.personal?.firstName ?? "",
    fullName: [kyc?.personal?.firstName, kyc?.personal?.lastName].filter(Boolean).join(" "),
  }
}
