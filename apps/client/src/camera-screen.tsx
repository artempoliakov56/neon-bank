/* A camera screen of the kit that starts like every screen: at its top, focus on its title. */
import type { ComponentProps } from "react"
import { CameraView } from "@neon/ui/components/camera"
import { markBack, useScreenStart } from "@/screen-start"

export function CameraScreen(props: Omit<ComponentProps<typeof CameraView>, "ref">) {
  const root = useScreenStart<HTMLDivElement>()
  return <CameraView ref={root} {...props} onBack={() => { markBack(); props.onBack() }} />
}
