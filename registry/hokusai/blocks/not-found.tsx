import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"

import { SystemPage } from "@/components/blocks/system-page"

/** A page that does not exist: say so plainly, and offer the way back and a search. */
export function NotFoundPage() {
  return (
    <SystemPage
      code="404"
      title="This page is not here"
      actions={
        <>
          <Button>
            <ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" />
            Back to dashboard
          </Button>
          <Button variant="outline">
            Search <Kbd>⌘K</Kbd>
          </Button>
        </>
      }
    >
      The link may be old, or the run may have been archived. Check the address, or search for what
      you were after.
    </SystemPage>
  )
}
