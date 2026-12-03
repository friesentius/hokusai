/**
 * The states worth seeing for each pattern that has more than one, the first being where it
 * starts. Plain data, so the browser tests can visit every state without loading the blocks.
 */
export interface PatternState {
  id: string
  label: string
}

export const patternStates: Readonly<Record<string, readonly PatternState[]>> = {
  "command-search": [
    { id: "closed", label: "Closed" },
    { id: "open", label: "Open" },
  ],
  "sign-in": [
    { id: "default", label: "Default" },
    { id: "error", label: "Wrong password" },
  ],
  "sign-up": [
    { id: "default", label: "Default" },
    { id: "invalid", label: "Errors" },
  ],
  "reset-password": [
    { id: "request", label: "Request" },
    { id: "sent", label: "Email sent" },
    { id: "new", label: "New password" },
  ],
  "verify-code": [
    { id: "default", label: "Default" },
    { id: "error", label: "Wrong code" },
  ],
  "sectioned-form": [
    { id: "editing", label: "Unsaved" },
    { id: "invalid", label: "Errors" },
    { id: "clean", label: "Saved" },
  ],
  "stepper-wizard": [
    { id: "1", label: "Step 1" },
    { id: "2", label: "Step 2" },
    { id: "3", label: "Step 3" },
    { id: "4", label: "Done" },
  ],
  "confirm-flows": [
    { id: "closed", label: "Closed" },
    { id: "delete", label: "Type to confirm" },
    { id: "leave", label: "Unsaved changes" },
  ],
  "empty-states": [
    { id: "first-use", label: "First use" },
    { id: "no-results", label: "No results" },
    { id: "done", label: "All done" },
  ],
  loading: [
    { id: "page", label: "Skeleton page" },
    { id: "inline", label: "Inline" },
  ],
  "server-error": [
    { id: "error", label: "500" },
    { id: "maintenance", label: "Maintenance" },
  ],
  notifications: [
    { id: "closed", label: "Closed" },
    { id: "open", label: "Open" },
  ],
  testimonials: [
    { id: "grid", label: "Grid" },
    { id: "marquee", label: "Marquee" },
  ],
  "data-table": [
    { id: "data", label: "Data" },
    { id: "loading", label: "Loading" },
    { id: "empty", label: "Empty" },
    { id: "no-results", label: "No results" },
    { id: "error", label: "Error" },
  ],
  "search-results": [
    { id: "results", label: "Results" },
    { id: "empty", label: "Nothing found" },
  ],
  chat: [
    { id: "thread", label: "Conversation open" },
    { id: "list", label: "Nothing open" },
  ],
}
