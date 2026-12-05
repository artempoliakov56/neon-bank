/*
 * What the client set in the bank and keeps between screens: the linked phone, whether Find Friends was offered,
 * the starred people, the eye on amounts, the picture, and the requests the prototype pays a few seconds later.
 */
import { useState } from "react"
import { FAVOURITES } from "@neon/case"

export type Preferences = ReturnType<typeof usePreferences>

export function usePreferences() {
  const [phone, setPhone] = useState<string | null>(null)
  const [offered, setOffered] = useState(false)
  const [favourites, setFavourites] = useState<string[]>(FAVOURITES)
  const [hidden, setHidden] = useState(false)
  // None at first; chosen in Profile from a few generated faces, or removed there.
  const [photo, setPhoto] = useState<string | null>(null)
  const [autoPay, setAutoPay] = useState<string[]>([])

  return {
    phone, setPhone, offered, setOffered, favourites, hidden, photo, setPhoto, autoPay,
    toggleFavourite: (id: string) => setFavourites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    toggleHidden: () => setHidden((h) => !h),
    payLater: (requestId: string) => setAutoPay((ids) => [...ids, requestId]),
    /** As a new client has them. */
    reset() {
      setPhone(null)
      setOffered(false)
      setFavourites(FAVOURITES)
      setHidden(false)
      setPhoto(null)
      setAutoPay([])
    },
  }
}
