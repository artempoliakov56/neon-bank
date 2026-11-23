/*
 * The phone's screen as an element, for pop-ups that rise inside it (the kit's Sheet, decision 027) instead of over
 * the whole page around the drawn phone.
 */
import { createContext, useContext } from "react"

export const PhoneScreenContext = createContext<HTMLElement | null>(null)
export const usePhoneScreen = () => useContext(PhoneScreenContext)
