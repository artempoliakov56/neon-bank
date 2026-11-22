/*
 * Spinner — work in progress: a turning arc, lime by default; inside a button it takes the text colour. Decorative:
 * the words beside it say what is running.
 */
import { cn } from "cn"
import { LoaderCircleIcon } from "lucide-react"

function Spinner({ className }: { className?: string }) {
  return <LoaderCircleIcon aria-hidden data-slot="spinner" className={cn("size-4 shrink-0 animate-spin text-brand-strong", className)} />
}

export { Spinner }
