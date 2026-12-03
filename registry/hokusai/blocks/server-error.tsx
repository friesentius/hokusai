import { RotateCwIcon, WrenchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { SystemPage } from "@/components/blocks/system-page"

/** A server error, or planned maintenance with a time it ends. */
export function ServerErrorPage({ state = "error" }: { state?: "error" | "maintenance" }) {
  if (state === "maintenance") {
    return (
      <SystemPage
        icon={<WrenchIcon aria-hidden />}
        title="Back at 06:00 Tokyo time"
        actions={<Button variant="outline">Check the status page</Button>}
      >
        Tidewater is down for planned maintenance while we move to faster servers. Runs on press
        keep printing; proofs sent before 04:00 are safe.
      </SystemPage>
    )
  }
  return (
    <SystemPage
      code="500"
      title="Something went wrong on our side"
      actions={
        <>
          <Button>
            <RotateCwIcon aria-hidden />
            Try again
          </Button>
          <Button variant="outline">Check the status page</Button>
        </>
      }
    >
      <p>Your work is saved. Try again in a minute; if it keeps happening, send us this code.</p>
      <p className="mt-3 font-mono text-xs">ref 7f2a-91c0</p>
    </SystemPage>
  )
}
