/* An application keeps dates as ISO text: a day as «1994-03-14», a moment as «2026-11-22T09:41:00.000Z». */

/** A calendar day without a time, so no time zone can move it. */
export type Day = string
/** A moment in UTC. */
export type Moment = string

/** «1994-03-14» → «14/03/1994», as both apps show a day. */
export const formatDay = (day: Day) => day.split("-").reverse().join("/")

/** Whole years from one day to another: the age on `today` of someone born on `born`. */
export function yearsBetween(born: Day, today: Day) {
  const [by, bm, bd] = born.split("-").map(Number) as [number, number, number]
  const [ty, tm, td] = today.split("-").map(Number) as [number, number, number]
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0)
}

/** «14/03/1994», already validated by the form → «1994-03-14». */
export const dayFromTyped = (typed: string): Day => typed.split("/").reverse().join("-")
