/*
 * A pop-up is rendered into <body>, so it would take the page's theme and density instead of those of the block it
 * was opened from: a light list in a dark panel, 40 px rows in a dense toolbar (decision 011). Each pop-up copies
 * both from its trigger.
 */
type Surroundings = { "data-theme"?: string; "data-density"?: string }

function surroundingsOf(el: Element | null): Surroundings {
  const themed = el?.closest<HTMLElement>("[data-theme], .dark")
  return {
    "data-theme": themed ? (themed.dataset.theme ?? "dark") : undefined,
    "data-density": el?.closest<HTMLElement>("[data-density]")?.dataset.density,
  }
}

export { surroundingsOf }
export type { Surroundings }
