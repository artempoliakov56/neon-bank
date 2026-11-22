/* The layouts to choose from (decision 015) and their addresses. */
export type Variant = "a" | "b" | "c" | "d"

export const VARIANTS: Record<Variant, { title: string; idea: string }> = {
  d: { title: "D. All Documents", idea: "Every document small and in sight, each part approved on its own." },
  a: { title: "A. Side by Side", idea: "Evidence stays on the left, data scrolls on the right, the decision is always in sight." },
  b: { title: "B. Five Questions", idea: "One page from the top, each question with its own evidence, the decision is always in sight." },
  c: { title: "C. Step by Step", idea: "One check at a time, the operator marks each, the decision comes last." },
}

export const variantUrl = (variant: Variant, id: string) => `?variant=${variant}&case=${id}`
