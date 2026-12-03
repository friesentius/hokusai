import { FolderOpenIcon, InboxIcon, PlusIcon, SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"

/**
 * The three kinds of empty: nothing yet (teach and offer the first action), nothing matches
 * (say why and offer to widen), and nothing left (a quiet well done).
 */
export function EmptyStates({
  state = "first-use",
}: {
  state?: "first-use" | "no-results" | "done"
}) {
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8">
      {state === "first-use" ? (
        <EmptyState>
          <EmptyStateHeader>
            <EmptyStateMedia>
              <FolderOpenIcon aria-hidden />
            </EmptyStateMedia>
            <EmptyStateTitle>No files on this run yet</EmptyStateTitle>
            <EmptyStateDescription>
              Upload the print-ready PDF and any proofs. Prepress checks each file and flags
              problems before the run is scheduled.
            </EmptyStateDescription>
          </EmptyStateHeader>
          <EmptyStateContent>
            <Button>
              <PlusIcon aria-hidden />
              Upload files
            </Button>
            <Button variant="ghost">Read the file guide</Button>
          </EmptyStateContent>
        </EmptyState>
      ) : state === "no-results" ? (
        <div className="flex flex-col gap-4">
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search clients"
              defaultValue="Harbour lanterns"
            />
          </InputGroup>
          <EmptyState>
            <EmptyStateHeader>
              <EmptyStateMedia>
                <SearchIcon aria-hidden />
              </EmptyStateMedia>
              <EmptyStateTitle>No clients match “Harbour lanterns”</EmptyStateTitle>
              <EmptyStateDescription>
                Archived clients are not searched. Try part of the name, or include the archive.
              </EmptyStateDescription>
            </EmptyStateHeader>
            <EmptyStateContent>
              <Button variant="outline">Search the archive too</Button>
              <Button variant="ghost">Clear search</Button>
            </EmptyStateContent>
          </EmptyState>
        </div>
      ) : (
        <EmptyState className="border-solid bg-card">
          <EmptyStateHeader>
            <EmptyStateMedia>
              <InboxIcon aria-hidden />
            </EmptyStateMedia>
            <EmptyStateTitle>All proofs answered</EmptyStateTitle>
            <EmptyStateDescription>
              Nothing is waiting on a client. New proofs show up here as they go out.
            </EmptyStateDescription>
          </EmptyStateHeader>
        </EmptyState>
      )}
    </div>
  )
}
