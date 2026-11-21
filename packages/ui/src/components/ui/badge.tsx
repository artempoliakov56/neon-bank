/*
 * Badge — shadcn/ui (Base UI useRender) restyled with @neon/tokens.
 * Our changes to the library file: variants are statuses (info, success, warning, error) and a neutral tag, each a
 * fill with its own ink (decision 004); status always comes with a word, never colour alone; pill radius, 24 px.
 */
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full px-2.5 text-xs font-semibold whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        tag: "bg-tag-fill text-tag-on-fill",
        info: "bg-(--nb-badge-info-bg) text-(color:--nb-badge-info-fg)",
        success: "bg-(--nb-badge-success-bg) text-(color:--nb-badge-success-fg)",
        warning: "bg-(--nb-badge-warning-bg) text-(color:--nb-badge-warning-fg)",
        error: "bg-(--nb-badge-error-bg) text-(color:--nb-badge-error-fg)",
      },
    },
    defaultVariants: {
      variant: "tag",
    },
  }
)

function Badge({
  className,
  variant = "tag",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">({ className: cn(badgeVariants({ variant }), className) }, props),
    render,
    state: { slot: "badge", variant },
  })
}

export { Badge, badgeVariants }
