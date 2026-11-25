/*
 * The two big parts of the client load apart from the first screens (decision 031): identity verification (the
 * scanner, the face check, the forms) and the bank. The first paint carries only registration and log in. Both
 * parts are fetched right after the first paint (`preload`), so no screen waits for them in practice; Suspense shows
 * nothing for the moment one might.
 */
import { lazy } from "react"

const kyc = () => import("@/kyc/flow")
const bank = () => import("@/bank/screens")

export const KycFlow = lazy(() => kyc().then((m) => ({ default: m.KycFlow })))
export const BankHome = lazy(() => bank().then((m) => ({ default: m.BankHome })))
export const AddMoney = lazy(() => bank().then((m) => ({ default: m.AddMoney })))
export const CardScreen = lazy(() => bank().then((m) => ({ default: m.CardScreen })))
export const SendFlow = lazy(() => bank().then((m) => ({ default: m.SendFlow })))
export const History = lazy(() => bank().then((m) => ({ default: m.History })))
export const PhoneLinking = lazy(() => bank().then((m) => ({ default: m.PhoneLinking })))
export const Spending = lazy(() => bank().then((m) => ({ default: m.Spending })))
export const SourceOfFunds = lazy(() => bank().then((m) => ({ default: m.SourceOfFunds })))
export const AskToLookAgain = lazy(() => bank().then((m) => ({ default: m.AskToLookAgain })))
export const AskForReview = lazy(() => bank().then((m) => ({ default: m.AskForReview })))
export const Profile = lazy(() => bank().then((m) => ({ default: m.Profile })))
export const TransactionDetails = lazy(() => bank().then((m) => ({ default: m.TransactionDetails })))

export function preload() {
  void kyc()
  void bank()
}
