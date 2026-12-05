/*
 * Where the client is: one step at a time, each with what its screen needs. The bottom bar holds the four places;
 * everything else is reached from them.
 */
import type { ReactNode } from "react"
import { CardIcon, ChartPieIcon, HomeFilledIcon, PersonIcon } from "@neon/ui/components/icons"
import type { KycStart } from "@/kyc/flow"

export type Step =
  | { at: "welcome" }
  | { at: "login" }
  | { at: "create" }
  | { at: "verify"; email: string }
  | { at: "created" }
  | { at: "kyc" }
  | { at: "home"; name: string }
  | { at: "resend" }
  | { at: "add-money" }
  | { at: "history" }
  | { at: "details"; id: string; from: "home" | "history" | "spending" }
  | { at: "send"; to?: string }
  | { at: "request" }
  | { at: "card" }
  | { at: "profile" }
  | { at: "spending" }
  | { at: "source-of-funds"; review: string }
  | { at: "appeal"; review: string }
  | { at: "appeal-application" }
  | { at: "link-phone" }

export type Go = (step: Step) => void

/** Where «Jump to» can start: the start, a part of verification, or a verified account with a month of history. */
export type JumpTarget = "welcome" | KycStart | "bank"

const TABS = ["home", "card", "spending", "profile"] as const
export type Tab = (typeof TABS)[number]

// The bar holds places and Home's buttons hold verbs: the mockups' home, wallet, chart and profile.
export const NAV: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: "home", label: "Home", icon: <HomeFilledIcon /> },
  { id: "card", label: "Card", icon: <CardIcon /> },
  { id: "spending", label: "Spending", icon: <ChartPieIcon /> },
  { id: "profile", label: "Profile", icon: <PersonIcon /> },
]

export const isTab = (at: string): at is Tab => (TABS as readonly string[]).includes(at)
