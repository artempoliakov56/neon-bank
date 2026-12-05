/*
 * The prototype's own controls, apart from the product: how the server answers, and filling screens with synthetic
 * data. A screen that can be filled registers its filler; Auto-fill presses it once the screen has arrived.
 */
import { useCallback, useEffect, useState } from "react"
import type { Response } from "@/prototype"

export function usePrototypeControls(autoFill: boolean) {
  const [response, setResponse] = useState<Response>("success")
  const [auto, setAuto] = useState(autoFill)
  const [fill, setFill] = useState<(() => void) | null>(null)

  const register = useCallback((fn: () => void) => {
    setFill(() => fn)
    return () => setFill((now) => (now === fn ? null : now))
  }, [])

  // Auto-fill waits for the screen to arrive, so it is seen filling.
  useEffect(() => {
    if (!auto || !fill) return
    const t = setTimeout(fill, 450)
    return () => clearTimeout(t)
  }, [auto, fill])

  return { response, setResponse, auto, setAuto, fill, register }
}
