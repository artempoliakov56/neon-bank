/*
 * Transactions as a list and as one (decision 023): rows for Home and History, and the details screen.
 * Built from the kit's List, ListRow, Avatar and DetailList.
 */
import { formatMoney, type MoneyRequest, type Transaction } from "@neon/case"
import { Avatar } from "@neon/ui/components/avatar"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Card, CardContent } from "@neon/ui/components/card"
import { DetailList } from "@neon/ui/components/detail-list"
import { List, ListRow } from "@neon/ui/components/list-row"
import { AMOUNT_CLASS, dayInSentence, dayLabel, DETAILS_TITLE, markFor, nameFor, rowAmount, rowDetail, whenLong } from "@/bank/words"
import { Screen } from "@/screen"

/** `dated`: a short date under each amount, where rows of different days stand together (Home's Activity). */
/** `hidden`: amounts as dots, when the client hid the balance (032). */
export function TransactionList({ items, onOpen, dated = false, hidden = false }: { items: Transaction[]; onOpen: (t: Transaction) => void; dated?: boolean; hidden?: boolean }) {
  return (
    <List>
      {items.map((t) => {
        const amount = rowAmount(t)
        return (
          <ListRow
            key={t.id}
            lead={<Avatar initials={markFor(t)} />}
            title={nameFor(t)}
            detail={rowDetail(t)}
            end={
              <span className="flex flex-col items-end">
                <span className={`text-base font-semibold tabular-nums ${hidden ? "text-fg-secondary" : AMOUNT_CLASS[amount.tone]}`}>{hidden ? "•••" : amount.text}</span>
                {dated && <span className="text-sm text-fg-secondary">{dayLabel(t.at)}</span>}
              </span>
            }
            label={`${nameFor(t)}, ${rowDetail(t)}, ${hidden ? "amount hidden" : amount.text}${t.status === "failed" ? ", failed" : ""}`}
            onClick={() => onOpen(t)}
          />
        )
      })}
    </List>
  )
}

/** `onSendTo`: a transfer with a person offers to send them money again (decision 030). */
export function TransactionDetails({ transaction: t, request, onBack, onSendTo }: { transaction: Transaction; request?: MoneyRequest; onBack: () => void; onSendTo?: (personId: string) => void }) {
  const person = t.party.kind === "person" ? t.party : null
  const amount = rowAmount(t)
  const party = t.kind === "sent" ? "To" : t.kind === "card" ? "Shop" : "From"
  return (
    <Screen onBack={onBack} title={DETAILS_TITLE[t.kind]} actions={person && onSendTo ? <Button block variant="secondary" onClick={() => onSendTo(person.id)}>Send Money to {nameFor(t)}</Button> : undefined}>
      <div className="flex flex-col items-center gap-3 py-4">
        <Avatar size="lg" initials={markFor(t)} />
        {/* Large, a failed amount is grey, not struck in red: the badge under it says it failed. */}
        <p className={`text-4xl font-semibold tabular-nums ${amount.tone === "failed" ? "text-fg-secondary" : AMOUNT_CLASS[amount.tone]}`}>{amount.text}</p>
        {t.status === "completed" ? <Badge variant="success">Completed</Badge> : <Badge variant="error">Failed</Badge>}
      </div>
      <Card variant="outlined">
        <CardContent>
          <DetailList
            items={[
              [party, nameFor(t)],
              ["When", whenLong(t.at)],
              // A payment that settled a request says whose request it was (033).
              ...(request ? [["Request", request.direction === "out" ? `You asked for it ${dayInSentence(request.at)}` : `${nameFor(t)} asked for it ${dayInSentence(request.at)}`] as [string, string]] : []),
              ...(t.failure ? [["Why it failed", t.failure] as [string, string]] : []),
              ...(t.comment ? [["Comment", t.comment] as [string, string]] : []),
              ...(t.kind === "sent" ? [["Fee", formatMoney(t.fee)] as [string, string]] : []),
              ["Reference", t.id],
            ]}
          />
        </CardContent>
      </Card>
    </Screen>
  )
}
