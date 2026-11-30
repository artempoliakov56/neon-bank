/*
 * Send (decision 027, mockups 3.2–3.8): choose a recipient, the amount and a comment, confirm, the result.
 *   - Choose Recipient (3.6): search by name, phone or the card's last 4; Favorites with stars, Recents with the last
 *     amount, and Contacts once the phone is linked. Signs that are no name or number say so (3.6.2); nobody found
 *     says so. Each list on a raised block (026).
 *   - Find friends (3.2.1): a sheet, once, the first time Choose Recipient opens without a linked phone; then Link
 *     Your Phone (3.3), the code (3.4, any 6 digits in the prototype) and Phone Linked (3.5).
 *   - Send Money (3.7): the recipient, the amount as 3.7 draws it, «Transfer fee: $0.00», a comment. A wrong amount
 *     says why while typed, in the model's own words: the amount is tried on `move` without being kept.
 *   - Confirm (023, mine): a sheet that says to whom, how much, the fee and that it cannot be cancelled.
 *   - The server's answers: Error says nothing left the account; No response says to try again, and Try Again sends
 *     the same transfer id, which the model accepts only once. Success (3.8): the success screen, View Receipt, Done.
 */
import { useEffect, useRef, useState } from "react"
import {
  balance, canSend, COMMENT_MAX, findPeople, findPerson, formatMoney, lastWith, move, parseAmount, partyName, PEOPLE, recentPeople,
  searchProblem, TRANSFER_FEE, type Account, type MoneyRequest, type Person, type Transaction,
} from "@neon/case"
import { Alert } from "@neon/ui/components/alert"
import { AmountInput } from "@neon/ui/components/amount-input"
import { Avatar } from "@neon/ui/components/avatar"
import { Button } from "@neon/ui/components/button"
import { Card, CardContent } from "@neon/ui/components/card"
import { CodeInput } from "@neon/ui/components/code-input"
import { DetailList } from "@neon/ui/components/detail-list"
import { EmptyState } from "@neon/ui/components/empty-state"
import { Field, FieldDescription, FieldError, FieldLabel } from "@neon/ui/components/field"
import { CommentIcon, SearchIcon, StarIcon } from "@neon/ui/components/icons"
import { Input } from "@neon/ui/components/input"
import { List, ListRow } from "@neon/ui/components/list-row"
import { RoundButton } from "@neon/ui/components/round-button"
import { Select } from "@neon/ui/components/select"
import { Sheet } from "@neon/ui/components/sheet"
import { dayLabel, markOf } from "@/bank/words"
import { usePhoneScreen } from "@/phone"
import { NO_CONNECTION, useAutofill, useRespond } from "@/prototype"
import { Screen } from "@/screen"
import { SuccessScreen } from "@/success"

const newId = () => `T-${crypto.randomUUID().slice(0, 8).toUpperCase()}`

const CODES = [
  { value: "+1", label: "+1 United States" },
  { value: "+44", label: "+44 United Kingdom" },
  { value: "+49", label: "+49 Germany" },
  { value: "+372", label: "+372 Estonia" },
  { value: "+380", label: "+380 Ukraine" },
]
// The prototype's own number: 555-0177, in the range kept for fiction.
const TEST_PHONE = { code: "+1", number: "2025550177" }
/** Fill This Screen on Change Your Phone: another test number, so it is never the one linked now. */
const TEST_PHONE_NEW = { code: "+1", number: "2025550143" }

/** Send money, or ask for it (decision 032): the same people, the same steps, different words and model actions. */
export type Mode = "send" | "request"

type Step = { at: "requested"; request: MoneyRequest } | { at: "recipient" } | { at: "phone" } | { at: "code"; phone: string } | { at: "linked" } | { at: "amount"; to: string } | { at: "done"; transaction: Transaction }

export type SendProps = {
  account: Account
  onAccount: (account: Account) => void
  /** The linked phone, kept by the app between visits. */
  phone: string | null
  onPhone: (phone: string) => void
  /** Whether Find friends was already offered (once). */
  offered: boolean
  onOffered: () => void
  favourites: string[]
  onFavourite: (id: string) => void
  onExit: () => void
  onReceipt: (t: Transaction) => void
  /** With nothing on the account, Send says so and offers Add Money. */
  onAddMoney: () => void
}

function Star({ person, on, onToggle }: { person: Person; on: boolean; onToggle: () => void }) {
  return (
    <RoundButton variant="icon" label={`${on ? "Remove" : "Add"} ${partyName(person)} ${on ? "from" : "to"} favourites`} aria-pressed={on} onClick={onToggle} className="text-brand-strong">
      <StarIcon outline={!on} />
    </RoundButton>
  )
}

function Recipients({ title, people, detail, favourites, onFavourite, onChoose, verb }: {
  title: string
  people: Person[]
  detail: (p: Person) => React.ReactNode
  favourites: string[]
  onFavourite: (id: string) => void
  onChoose: (p: Person) => void
  /** What choosing does, for a screen reader: «Send to», «Request from». */
  verb: string
}) {
  if (people.length === 0) return null
  return (
    <Card variant="glass" as="section" aria-label={title} className="gap-1">
      <CardContent className="flex flex-col gap-1">
        <h2 className="text-sm text-fg-secondary">{title}</h2>
        <List>
          {people.map((p) => (
            <ListRow
              key={p.id}
              lead={<Avatar {...markOf(p)} />}
              title={partyName(p)}
              titleLines={2}
              detail={detail(p)}
              onClick={() => onChoose(p)}
              label={`${verb} ${partyName(p)}`}
              action={<Star person={p} on={favourites.includes(p.id)} onToggle={() => onFavourite(p.id)} />}
            />
          ))}
        </List>
      </CardContent>
    </Card>
  )
}

function ChooseRecipient({ account, phone, offered, onOffered, favourites, onFavourite, onBack, onChoose, onLink, mode }: SendProps & { onBack: () => void; onChoose: (p: Person) => void; onLink: () => void; mode: Mode }) {
  const verb = mode === "send" ? "Send to" : "Request from"
  const [query, setQuery] = useState("")
  const container = usePhoneScreen()
  const [sheet, setSheet] = useState(!offered && !phone)
  const problem = searchProblem(query)
  const match = (list: Person[]) => (problem ? [] : findPeople(query, list))
  const recents = recentPeople(account)
  const recentIds = recents.map((t) => (t.party as Person).id)
  const fav = match(PEOPLE.filter((p) => favourites.includes(p.id)))
  const rec = match(recents.map((t) => t.party as Person).filter((p) => !favourites.includes(p.id)))
  const contacts = phone ? match(PEOPLE.filter((p) => !favourites.includes(p.id) && !recentIds.includes(p.id))) : []
  const nobody = query.trim() !== "" && !problem && fav.length + rec.length + contacts.length === 0
  // A list to send to says what was last sent and when, never money received: a green «+$12,345.67» there read as
  // «you got this» (2026-11-30). Someone who only paid the client shows how to reach them.
  const last = (p: Person) => {
    const sent = [...account.ledger].reverse().find((t) => t.kind === "sent" && t.status === "completed" && t.party.kind === "person" && t.party.id === p.id)
    if (sent) return `Last sent ${formatMoney(sent.amount)} · ${dayLabel(sent.at)}`
    return p.name ? p.phone : `Card ending ${p.cardEnd}`
  }
  const close = () => { setSheet(false); onOffered() }

  return (
    <Screen onBack={onBack} barTitle={mode === "send" ? "Choose Recipient" : "Request From"}>
      <Field data-invalid={problem ? true : undefined}>
        <FieldLabel htmlFor="recipient" className="sr-only">Name, phone or card&apos;s last 4</FieldLabel>
        <Input
          id="recipient"
          type="search"
          icon={<SearchIcon />}
          placeholder="Name, phone or card's last 4"
          value={query}
          autoComplete="off"
          aria-invalid={problem ? true : undefined}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery("")}
        />
        {problem && <FieldError>{problem}</FieldError>}
      </Field>
      <Recipients title="Favorites" people={fav} detail={(p) => p.phone} favourites={favourites} onFavourite={onFavourite} onChoose={onChoose} verb={verb} />
      <Recipients title="Recents" people={rec} detail={last} favourites={favourites} onFavourite={onFavourite} onChoose={onChoose} verb={verb} />
      <Recipients title="Contacts on NEON BANK" people={contacts} detail={(p) => p.phone} favourites={favourites} onFavourite={onFavourite} onChoose={onChoose} verb={verb} />
      {nobody && (
        <EmptyState tone="search" title="Nobody found">
          No NEON BANK customer has this name, phone number or card ending.{!phone && " Link your phone to see your contacts."}
        </EmptyState>
      )}
      {!phone && !query && (
        <Button variant="action" onClick={onLink} className="self-start">Find Contacts on NEON BANK</Button>
      )}
      <Sheet
        open={sheet}
        onOpenChange={(open) => { if (!open) close() }}
        container={container}
        title="Find Friends Faster"
        description="Link your phone number to see which of your contacts already use NEON BANK."
        actions={
          <>
            <Button block onClick={() => { close(); onLink() }}>Link My Phone Number</Button>
            <Button block variant="secondary" onClick={close}>Skip for Now</Button>
          </>
        }
      />
    </Screen>
  )
}

/** The number, then a code (023). `current`: the number linked now, when the client changes it from Profile. */
function LinkPhone({ current, onBack, onSent }: { current?: string; onBack: () => void; onSent: (phone: string) => void }) {
  const respond = useRespond()
  const [code, setCode] = useState<string | null>("+1")
  const [number, setNumber] = useState("")
  const [tried, setTried] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  useAutofill(() => { const t = current ? TEST_PHONE_NEW : TEST_PHONE; setCode(t.code); setNumber(t.number) })
  const digits = number.replace(/\D/g, "")
  const wrong = digits.length > 0 && (digits.length < 7 || digits.length > 12 || /[^\d\s\-()]/.test(number))
  const phone = `${code} ${digits.replace(/^(\d{3})(\d{3})(\d+)$/, "$1 $2 $3")}`
  const same = Boolean(current) && phone === current

  async function send() {
    setTried(true)
    if (wrong || same || !digits || !code || sending) return
    setSending(true)
    setError("")
    const answer = await respond()
    setSending(false)
    if (answer === "success") onSent(phone)
    else setError(answer === "error" ? "We could not send the code. Try again in a minute." : NO_CONNECTION)
  }

  const problem = wrong ? "Enter 7 to 12 digits, without the country code." : same ? "This is the number linked now." : ""
  return (
    <Screen
      onBack={onBack}
      title={current ? "Change Your Phone" : "Link Your Phone"}
      lede={current ? `Linked now: ${current}. We'll send a one-time code to the new number.` : "We'll send you a one-time code to verify your number."}
      actions={<>{error && <FieldError>{error}</FieldError>}<Button block disabled={!digits} loading={sending} onClick={send}>Continue</Button></>}
    >
      <div className="flex gap-2">
        <div className="w-32 shrink-0">
          <Select id="phone-code" label="Code" items={CODES} value={code} valid={Boolean(code)} onValueChange={setCode} />
        </div>
        <Field data-invalid={problem && tried ? true : undefined} className="min-w-0 flex-1">
          <Input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" label={current ? "New phone number" : "Phone number"} value={number} valid={digits.length >= 7 && !problem} aria-invalid={problem && tried ? true : undefined} onChange={(e) => setNumber(e.target.value)} />
        </Field>
      </div>
      {problem && tried ? <FieldError>{problem}</FieldError> : <FieldDescription>Prototype: any number works; nothing is sent.</FieldDescription>}
    </Screen>
  )
}

function PhoneCode({ phone, onBack, onVerified }: { phone: string; onBack: () => void; onVerified: () => void }) {
  const respond = useRespond()
  const [code, setCode] = useState("")
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState("")
  useAutofill(() => setCode("123456"))

  async function verify() {
    if (code.length !== 6 || checking) return
    setChecking(true)
    setError("")
    const answer = await respond()
    setChecking(false)
    if (answer === "success") onVerified()
    else setError(answer === "error" ? "The code did not work. Check it and try again." : NO_CONNECTION)
  }

  return (
    <Screen
      onBack={onBack}
      title="Enter the Code"
      lede={`We've sent a 6-digit code to ${phone}.`}
      actions={<Button block disabled={code.length !== 6} loading={checking} onClick={verify}>Verify</Button>}
    >
      <Field data-invalid={error ? true : undefined}>
        <CodeInput id="phone-code-cells" aria-label="6-digit code" value={code} onValueChange={(v) => { setCode(v); setError("") }} invalid={Boolean(error)} />
        {error ? <FieldError>{error}</FieldError> : <FieldDescription>Prototype: any 6 digits work.</FieldDescription>}
      </Field>
    </Screen>
  )
}

function SendMoney({ account, to, favourites, onFavourite, onBack, onSent, onAddMoney }: { account: Account; to: Person; favourites: string[]; onFavourite: (id: string) => void; onBack: () => void; onSent: (account: Account, t: Transaction) => void; onAddMoney: () => void }) {
  const respond = useRespond()
  const container = usePhoneScreen()
  const [typed, setTyped] = useState("")
  const [comment, setComment] = useState("")
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  // One transfer, one id: made when Confirm first opens, kept through Try Again, new once the amount or comment change.
  const id = useRef<string | null>(null)
  const waiting = useRef(false)
  useEffect(() => { id.current = null }, [typed, comment])
  useAutofill(() => { setTyped("200.00"); setComment("Thanks!") })

  const now = new Date().toISOString()
  const parsed = parseAmount(typed)
  // The amount tried on the model, kept nowhere: the model's own words say what is wrong (balance, limits).
  const trial = parsed.ok ? move(account, { type: "send", id: "TRIAL", at: now, amount: parsed.cents, to: to.id, comment: "" }) : null
  const amountError = !parsed.ok ? ("empty" in parsed ? "" : parsed.error) : trial && !trial.ok ? trial.error : ""
  const ready = parsed.ok && parsed.cents > 0 && !amountError
  const amount = parsed.ok ? parsed.cents : 0
  const last = lastWith(account, to.id)

  async function send() {
    if (!ready || waiting.current) return
    waiting.current = true
    id.current ??= newId()
    setSending(true)
    setError("")
    const answer = await respond()
    waiting.current = false
    setSending(false)
    if (answer !== "success") {
      setError(answer === "error" ? "We could not send the money. Nothing left your account: try again." : "We could not confirm the transfer. Try again: it will not be sent twice.")
      return
    }
    const result = move(account, { type: "send", id: id.current, at: new Date().toISOString(), amount, to: to.id, comment })
    if (!result.ok || !result.transaction) {
      setError(result.ok ? "Something went wrong." : result.error)
      return
    }
    setConfirming(false)
    onSent(result.account, result.transaction)
  }

  return (
    <Screen
      onBack={onBack}
      barTitle="Send Money"
      actions={<Button block disabled={!ready} onClick={() => { setError(""); setConfirming(true) }}>Send</Button>}
    >
      <Card variant="glass" as="section" aria-label="Recipient">
        <CardContent className="flex items-center gap-3">
          <Avatar size="lg" {...markOf(to)} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="line-clamp-2 text-base font-semibold wrap-anywhere">{partyName(to)}</span>
            <span className="truncate text-sm text-fg-secondary">{to.name ? to.email : `Card ending ${to.cardEnd}`}</span>
            <span className="text-sm text-fg-secondary">{last ? `Last transfer: ${dayLabel(last.at)}` : "No transfers yet"}</span>
          </div>
          <Star person={to} on={favourites.includes(to.id)} onToggle={() => onFavourite(to.id)} />
        </CardContent>
      </Card>
      {balance(account) === 0 && (
        // Nothing to send yet: said before any typing, with the way to fix it (decision 030).
        <Alert tone="info" title="Your balance is $0.00" action={<Button variant="action" onClick={onAddMoney}>Add Money</Button>}>
          Add money to your account first.
        </Alert>
      )}
      <div className="flex flex-col items-center gap-2 py-6">
        <AmountInput
          id="amount"
          label={`Amount to send to ${partyName(to)}, in dollars`}
          value={typed}
          onChange={setTyped}
          error={amountError}
          hint={canSend(account, now) > 0 ? `You can send up to ${formatMoney(canSend(account, now))}` : undefined}
          autoFocus
          onEnter={() => ready && setConfirming(true)}
        />
        <p className="text-base text-fg-secondary">Transfer fee: {formatMoney(TRANSFER_FEE)}</p>
      </div>
      <Field>
        <Input id="comment" icon={<CommentIcon />} placeholder="Add a comment" value={comment} maxLength={COMMENT_MAX} autoComplete="off" onChange={(e) => setComment(e.target.value)} />
        {comment.length > COMMENT_MAX - 20 && <FieldDescription>{COMMENT_MAX - comment.length} characters left</FieldDescription>}
      </Field>
      <Sheet
        open={confirming}
        onOpenChange={(open) => { if (!open && !sending) setConfirming(false) }}
        container={container}
        title={`Send ${formatMoney(amount)} to ${partyName(to)}?`}
        description="It arrives instantly. A transfer cannot be cancelled."
        actions={
          <>
            <Button block loading={sending} onClick={send}>{error ? "Try Again" : `Send ${formatMoney(amount)}`}</Button>
            <Button block variant="secondary" disabled={sending} onClick={() => setConfirming(false)}>Cancel</Button>
          </>
        }
      >
        <Card variant="outlined">
          <CardContent>
            <DetailList
              items={[
                ["To", partyName(to)],
                ["Amount", formatMoney(amount)],
                ["Fee", formatMoney(TRANSFER_FEE)],
                ["Balance after", formatMoney(balance(account) - amount - TRANSFER_FEE)],
                ...(comment.trim() ? [["Comment", comment.trim()] as [string, string]] : []),
              ]}
            />
          </CardContent>
        </Card>
        {error && <Alert tone="error" role="alert">{error}</Alert>}
      </Sheet>
    </Screen>
  )
}

/**
 * Request Money (decision 032): the amount and a note, the model's own words when the amount cannot be asked, a
 * confirm sheet that says what the other side gets, and the server's answers. The id is made once, kept through Try
 * Again, so a request is never asked twice.
 */
function RequestMoney({ account, from, favourites, onFavourite, onBack, onRequested }: { account: Account; from: Person; favourites: string[]; onFavourite: (id: string) => void; onBack: () => void; onRequested: (account: Account, request: MoneyRequest) => void }) {
  const respond = useRespond()
  const container = usePhoneScreen()
  const [typed, setTyped] = useState("")
  const [note, setNote] = useState("")
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const id = useRef<string | null>(null)
  const waiting = useRef(false)
  useEffect(() => { id.current = null }, [typed, note])
  useAutofill(() => { setTyped("25.00"); setNote("Concert tickets") })

  const now = new Date().toISOString()
  const parsed = parseAmount(typed)
  const trial = parsed.ok ? move(account, { type: "request", id: "TRIAL", at: now, amount: parsed.cents, from: from.id, note: "" }) : null
  const amountError = !parsed.ok ? ("empty" in parsed ? "" : parsed.error) : trial && !trial.ok ? trial.error : ""
  const ready = parsed.ok && parsed.cents > 0 && !amountError
  const amount = parsed.ok ? parsed.cents : 0
  const name = partyName(from)

  async function ask() {
    if (!ready || waiting.current) return
    waiting.current = true
    id.current ??= newId()
    setSending(true)
    setError("")
    const answer = await respond()
    waiting.current = false
    setSending(false)
    if (answer !== "success") {
      setError(answer === "error" ? "We could not send the request. Try again." : "We could not confirm the request. Try again: it will not be sent twice.")
      return
    }
    const result = move(account, { type: "request", id: id.current, at: new Date().toISOString(), amount, from: from.id, note })
    if (!result.ok) return setError(result.error)
    setConfirming(false)
    onRequested(result.account, result.account.requests.at(-1)!)
  }

  return (
    <Screen onBack={onBack} barTitle="Request Money" actions={<Button block disabled={!ready} onClick={() => { setError(""); setConfirming(true) }}>Request</Button>}>
      <Card variant="glass" as="section" aria-label="From">
        <CardContent className="flex items-center gap-3">
          <Avatar size="lg" {...markOf(from)} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="line-clamp-2 text-base font-semibold wrap-anywhere">{name}</span>
            <span className="truncate text-sm text-fg-secondary">{from.name ? from.email : `Card ending ${from.cardEnd}`}</span>
          </div>
          <Star person={from} on={favourites.includes(from.id)} onToggle={() => onFavourite(from.id)} />
        </CardContent>
      </Card>
      <div className="flex flex-col items-center gap-2 py-6">
        <AmountInput id="amount" label={`Amount to ask ${name} for, in dollars`} value={typed} onChange={setTyped} error={amountError} hint={`Up to ${formatMoney(account.limits.perTransfer)}`} autoFocus onEnter={() => ready && setConfirming(true)} />
      </div>
      <Field>
        <Input id="comment" icon={<CommentIcon />} placeholder="What is it for?" value={note} maxLength={COMMENT_MAX} autoComplete="off" onChange={(e) => setNote(e.target.value)} />
        {note.length > COMMENT_MAX - 20 && <FieldDescription>{COMMENT_MAX - note.length} characters left</FieldDescription>}
      </Field>
      <Sheet
        open={confirming}
        onOpenChange={(open) => { if (!open && !sending) setConfirming(false) }}
        container={container}
        title={`Request ${formatMoney(amount)} from ${name}?`}
        description={`${name} can pay it in one tap. You can cancel it until then.`}
        actions={
          <>
            <Button block loading={sending} onClick={ask}>{error ? "Try Again" : `Request ${formatMoney(amount)}`}</Button>
            <Button block variant="secondary" disabled={sending} onClick={() => setConfirming(false)}>Cancel</Button>
          </>
        }
      >
        <Card variant="outlined">
          <CardContent>
            <DetailList items={[["From", name], ["Amount", formatMoney(amount)], ...(note.trim() ? [["Note", note.trim()] as [string, string]] : [])]} />
          </CardContent>
        </Card>
        {error && <Alert tone="error" role="alert">{error}</Alert>}
      </Sheet>
    </Screen>
  )
}

/** `to`: start at the amount for this person (Send Money from a transfer's details, decision 030). */
export function SendFlow(props: SendProps & { to?: string; mode?: Mode; onRequested?: (account: Account, request: MoneyRequest) => void }) {
  const mode = props.mode ?? "send"
  const [step, setStep] = useState<Step>(props.to ? { at: "amount", to: props.to } : { at: "recipient" })
  const { account, onAccount, onPhone, onExit, onReceipt, onAddMoney, favourites, onFavourite } = props
  if (step.at === "recipient")
    return <ChooseRecipient {...props} mode={mode} onBack={onExit} onChoose={(p) => setStep({ at: "amount", to: p.id })} onLink={() => setStep({ at: "phone" })} />
  if (step.at === "phone") return <LinkPhone onBack={() => setStep({ at: "recipient" })} onSent={(phone) => setStep({ at: "code", phone })} />
  if (step.at === "code") return <PhoneCode phone={step.phone} onBack={() => setStep({ at: "phone" })} onVerified={() => { onPhone(step.phone); setStep({ at: "linked" }) }} />
  if (step.at === "linked") {
    // Everyone named in the phone's contacts who banks here; they show under Favorites, Recents or Contacts (030).
    const found = PEOPLE.filter((p) => p.name !== "").length
    return (
      <SuccessScreen
        title="Phone Number Linked"
        message={`${found} of your contacts use NEON BANK`}
        note="They are in your list now, under Favorites, Recents or Contacts."
        actions={<Button block onClick={() => setStep({ at: "recipient" })}>See My Contacts</Button>}
      >
        <div aria-hidden className="mt-6 flex justify-center -space-x-3">
          {PEOPLE.filter((p) => p.name !== "").slice(0, 5).map((p) => <Avatar key={p.id} {...markOf(p)} className="ring-2 ring-surface-page" />)}
        </div>
      </SuccessScreen>
    )
  }
  if (step.at === "amount") {
    const to = findPerson(step.to)!
    if (mode === "request")
      return <RequestMoney account={account} from={to} favourites={favourites} onFavourite={onFavourite} onBack={() => (props.to ? onExit() : setStep({ at: "recipient" }))} onRequested={(a, r) => { props.onRequested?.(a, r); setStep({ at: "requested", request: r }) }} />
    return <SendMoney account={account} to={to} favourites={favourites} onFavourite={onFavourite} onBack={() => (props.to ? onExit() : setStep({ at: "recipient" }))} onSent={(a, t) => { onAccount(a); setStep({ at: "done", transaction: t }) }} onAddMoney={onAddMoney} />
  }
  if (step.at === "requested") {
    const r = step.request
    return (
      <SuccessScreen
        title="Request Sent"
        message={`You asked ${partyName(findPerson(r.from)!)} for ${formatMoney(r.amount)}`}
        note="It waits on Home until they pay. You can cancel it there."
        actions={<Button block onClick={onExit}>Done</Button>}
      />
    )
  }
  const t = step.transaction
  return (
    <SuccessScreen
      title="Transfer Successful"
      message={`You sent ${formatMoney(t.amount)} to ${partyName(t.party)}`}
      note="The money is theirs now."
      actions={
        <>
          <Button block onClick={onExit}>Done</Button>
          <Button block variant="secondary" onClick={() => onReceipt(t)}>View Receipt</Button>
        </>
      }
    />
  )
}

/**
 * Linking the phone on its own, from the profile (decision 033): the same three screens as inside Send, ending back
 * where it started with Done instead of the contacts. With `current` the same screens change the linked number
 * (2026-11-30, the owner: the Phone block had no action once linked).
 */
export function PhoneLinking({ current, onBack, onLinked, onDone }: { current?: string; onBack: () => void; onLinked: (phone: string) => void; onDone: () => void }) {
  // The number linked when the flow began: once the new one is set, `current` is the new one.
  const [was] = useState(current)
  const [step, setStep] = useState<{ at: "phone" } | { at: "code"; phone: string } | { at: "linked"; phone: string }>({ at: "phone" })
  if (step.at === "phone") return <LinkPhone current={was} onBack={onBack} onSent={(phone) => setStep({ at: "code", phone })} />
  if (step.at === "code") return <PhoneCode phone={step.phone} onBack={() => setStep({ at: "phone" })} onVerified={() => { onLinked(step.phone); setStep({ at: "linked", phone: step.phone }) }} />
  const found = PEOPLE.filter((p) => p.name !== "").length
  return was ? (
    <SuccessScreen
      title="Phone Number Changed"
      message={`Your number is ${step.phone}`}
      note="Your contacts on NEON BANK still show when you send or request money."
      actions={<Button block onClick={onDone}>Done</Button>}
    />
  ) : (
    <SuccessScreen
      title="Phone Number Linked"
      message={`${found} of your contacts use NEON BANK`}
      note="They show when you send or request money."
      actions={<Button block onClick={onDone}>Done</Button>}
    />
  )
}
