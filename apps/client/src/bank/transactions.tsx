/*
 * Transactions as a list and as one (decision 023): rows for Home and History, and the details screen.
 * Built from the kit's List, ListRow, Avatar and DetailList.
 */
import { formatMoney, type Transaction } from "@neon/case"
import { Avatar } from "@neon/ui/components/avatar"
import { Badge } from "@neon/ui/components/badge"
import { Card, CardContent } from "@neon/ui/components/card"
import { DetailList } from "@neon/ui/components/detail-list"
import { List, ListRow } from "@neon/ui/components/list-row"
import { AMOUNT_CLASS, dayLabel, DETAILS_TITLE, markFor, nameFor, rowAmount, rowDetail, whenLong } from "@/bank/words"
import { Screen } from "@/screen"

/** `dated`: a short date under each amount, where rows of different days stand together (Home's Activity). */
export function TransactionList({ items, onOpen, dated = false }: { items: Transaction[]; onOpen: (t: Transaction) => void; dated?: boolean }) {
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
                <span className={`text-base font-semibold tabular-nums ${AMOUNT_CLASS[amount.tone]}`}>{amount.text}</span>
                {dated && <span className="text-sm text-fg-secondary">{dayLabel(t.at)}</span>}
              </span>
            }
            label={`${nameFor(t)}, ${rowDetail(t)}, ${amount.text}${t.status === "failed" ? ", failed" : ""}`}
            onClick={() => onOpen(t)}
          />
        )
      })}
    </List>
  )
}

export function TransactionDetails({ transaction: t, onBack }: { transaction: Transaction; onBack: () => void }) {
  const amount = rowAmount(t)
  const party = t.kind === "sent" ? "To" : t.kind === "card" ? "Shop" : "From"
  return (
    <Screen onBack={onBack} title={DETAILS_TITLE[t.kind]}>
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
