/*
 * Moving between the queue and a case without loading the page again (decision 021): in the demo the page holds the
 * one store in memory, and a reload would empty it. A link keeps its href (a new tab, a copied link still work);
 * a plain click is taken over: the address changes with `pushState`, Back and Forward come as `popstate`.
 */
import { useSyncExternalStore, type MouseEvent } from "react"

const EVENT = "nb-navigate"

export function navigate(href: string) {
  window.history.pushState(null, "", href)
  window.dispatchEvent(new Event(EVENT))
  window.scrollTo(0, 0)
}

/** For a link's onClick: a plain left click stays in the page; with a modifier, the browser's own way. */
export function follow(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigate(event.currentTarget.getAttribute("href") ?? "?")
}

function subscribe(changed: () => void) {
  window.addEventListener("popstate", changed)
  window.addEventListener(EVENT, changed)
  return () => {
    window.removeEventListener("popstate", changed)
    window.removeEventListener(EVENT, changed)
  }
}

/** The address's query, kept current: the page draws from it. */
export const useSearch = () => useSyncExternalStore(subscribe, () => window.location.search)
