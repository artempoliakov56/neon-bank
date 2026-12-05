/*
 * The screen for the current step, with what it needs. Registration and log in come with the first paint; identity
 * verification and the bank load apart (`parts.ts`), and while one is still coming its skeleton stands in its place.
 */
import { Suspense } from "react"
import { APPEAL_MAX, openRequest } from "@neon/case"
import type { Kyc } from "@/kyc/state"
import type { Go, JumpTarget, Step } from "@/navigation"
import { AddMoney, AskForReview, AskToLookAgain, BankHome, CardScreen, History, KycFlow, PhoneLinking, Profile, SendFlow, SourceOfFunds, Spending, TransactionDetails } from "@/parts"
import { verdictOf } from "@/prototype-operator"
import { ScreenSkeleton, skeletonFor } from "@/screen-skeleton"
import { AccountCreated } from "@/screens/account-created"
import { CreateAccount } from "@/screens/create-account"
import { LogIn } from "@/screens/log-in"
import { VerifyEmail } from "@/screens/verify-email"
import { Welcome } from "@/screens/welcome"
import type { AccountState } from "@/state/account"
import type { ApplicationState } from "@/state/application"
import type { Preferences } from "@/state/preferences"

export function ClientScreens({ step, go, app, bank, prefs, onJump }: {
  step: Step
  go: Go
  app: ApplicationState
  bank: AccountState
  prefs: Preferences
  onJump: (to: JumpTarget) => void
}) {
  const { account, setAccount } = bank
  const { current } = app
  const nameOf = (k: Kyc) => k.personal?.firstName ?? ""
  const goHome = () => go({ at: "home", name: app.firstName })
  // The review a step is about, when it is one of the account's.
  const review = "review" in step ? account.reviews.find((r) => r.id === step.review) : undefined

  return (
    <Suspense fallback={<ScreenSkeleton shape={skeletonFor(step.at)} />}>
      {step.at === "welcome" && <Welcome onStart={() => go({ at: "create" })} onLogIn={() => go({ at: "login" })} />}
      {step.at === "login" && (
        <LogIn onBack={() => go({ at: "welcome" })} onLoggedIn={(who) => { app.setEmail(who); app.setLoggedIn(true); go({ at: "kyc" }) }} />
      )}
      {step.at === "create" && <CreateAccount onBack={() => go({ at: "welcome" })} onCreated={(email) => go({ at: "verify", email })} />}
      {step.at === "verify" && (
        <VerifyEmail email={step.email} onBack={() => go({ at: "create" })} onVerified={() => { app.setEmail(step.email); go({ at: "created" }) }} />
      )}
      {step.at === "created" && <AccountCreated onContinue={() => go({ at: "kyc" })} />}
      {step.at === "kyc" && (
        <KycFlow
          initial={app.kyc}
          start={app.start}
          onExit={(k) => {
            app.setKyc(k)
            app.setStart(undefined)
            go(app.loggedIn ? { at: "home", name: nameOf(k) } : { at: "created" })
          }}
          onLater={(k) => { app.setKyc(k); app.setStart(undefined); go({ at: "home", name: nameOf(k) }) }}
          onSubmit={app.send}
          onHome={(k) => go({ at: "home", name: nameOf(k) })}
          verdict={verdictOf(current)}
        />
      )}
      {step.at === "resend" && current && app.kyc && (
        <KycFlow
          initial={app.kyc}
          asked={openRequest(current)?.blocks ?? []}
          onExit={(k) => go({ at: "home", name: nameOf(k) })}
          onLater={(k) => go({ at: "home", name: nameOf(k) })}
          onSubmit={(k) => app.sendAgain(k)}
          onHome={(k) => go({ at: "home", name: nameOf(k) })}
          verdict={verdictOf(current)}
        />
      )}
      {step.at === "home" && (
        <BankHome
          name={step.name}
          seed={prefs.photo ?? undefined}
          account={account}
          application={current}
          onContinue={() => go({ at: "kyc" })}
          onSendAgain={() => go({ at: "resend" })}
          onAppealApplication={() => go({ at: "appeal-application" })}
          onAddMoney={() => go({ at: "add-money" })}
          hidden={prefs.hidden}
          onToggleHidden={prefs.toggleHidden}
          onHistory={() => go({ at: "history" })}
          onSend={() => go({ at: "send" })}
          onRequest={() => go({ at: "request" })}
          onAccount={setAccount}
          onAnswerReview={(r) => go({ at: "source-of-funds", review: r.id })}
          onAppealReview={(r) => go({ at: "appeal", review: r.id })}
          onCard={() => go({ at: "card" })}
          onOpen={(t) => go({ at: "details", id: t.id, from: "home" })}
        />
      )}
      {step.at === "card" && <CardScreen account={account} hidden={prefs.hidden} onToggleHidden={prefs.toggleHidden} onAccount={setAccount} />}
      {(step.at === "send" || step.at === "request") && (
        <SendFlow
          key={step.at === "send" ? `send-${step.to ?? ""}` : "request"}
          mode={step.at}
          to={step.at === "send" ? step.to : undefined}
          onRequested={(a, r) => { setAccount(a); prefs.payLater(r.id) }}
          account={account}
          onAccount={setAccount}
          phone={prefs.phone}
          onPhone={prefs.setPhone}
          offered={prefs.offered}
          onOffered={() => prefs.setOffered(true)}
          favourites={prefs.favourites}
          onFavourite={prefs.toggleFavourite}
          onExit={goHome}
          onReceipt={(t) => go({ at: "details", id: t.id, from: "home" })}
          onAddMoney={() => go({ at: "add-money" })}
        />
      )}
      {step.at === "add-money" && <AddMoney account={account} holder={app.fullName} onBack={goHome} onAdded={setAccount} onDone={goHome} />}
      {step.at === "history" && (
        <History account={account} hidden={prefs.hidden} onBack={goHome} onOpen={(t) => go({ at: "details", id: t.id, from: "history" })} onAddMoney={() => go({ at: "add-money" })} />
      )}
      {step.at === "details" && <Details step={step} bank={bank} go={go} goHome={goHome} />}
      {step.at === "spending" && <Spending account={account} hidden={prefs.hidden} onOpen={(t) => go({ at: "details", id: t.id, from: "spending" })} />}
      {step.at === "source-of-funds" && review && (
        <SourceOfFunds account={account} review={review} onAccount={setAccount} onBack={goHome} onDone={goHome} />
      )}
      {step.at === "appeal" && review && (
        <AskForReview account={account} review={review} onAccount={setAccount} onBack={goHome} onDone={goHome} />
      )}
      {step.at === "appeal-application" && current && (
        <AskToLookAgain
          lede="Tell us why your application should be accepted. A person at the bank reads it and answers here."
          max={APPEAL_MAX}
          onBack={goHome}
          onDone={goHome}
          onSend={app.appeal}
        />
      )}
      {step.at === "link-phone" && (
        <PhoneLinking
          current={prefs.phone ?? undefined}
          onBack={() => go({ at: "profile" })}
          onLinked={(p) => { prefs.setPhone(p); prefs.setOffered(true) }}
          onDone={() => go({ at: "profile" })}
        />
      )}
      {step.at === "profile" && (
        <Profile
          name={app.fullName}
          email={app.email}
          phone={prefs.phone}
          account={account}
          application={current}
          onContinue={() => go({ at: "kyc" })}
          onSendAgain={() => go({ at: "resend" })}
          onAppeal={() => go({ at: "appeal-application" })}
          onLinkPhone={() => go({ at: "link-phone" })}
          photo={prefs.photo}
          onPhoto={prefs.setPhoto}
          onLogOut={() => onJump("welcome")}
        />
      )}
    </Suspense>
  )
}

/** A transaction opened from Home, History or Spending; Back returns there. */
function Details({ step, bank, go, goHome }: { step: Extract<Step, { at: "details" }>; bank: AccountState; go: Go; goHome: () => void }) {
  const { account } = bank
  const transaction = account.ledger.find((x) => x.id === step.id)
  if (!transaction) return null
  const back = () => (step.from === "home" ? goHome() : go({ at: step.from }))
  return (
    <TransactionDetails
      transaction={transaction}
      request={account.requests.find((r) => r.paidBy === transaction.id)}
      onBack={back}
      onSendTo={account.status === "open" ? (to) => go({ at: "send", to }) : undefined}
    />
  )
}
