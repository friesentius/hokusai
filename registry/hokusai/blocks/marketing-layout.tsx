import * as React from "react"

import { cn } from "@/lib/utils"

/** The page's horizontal frame: a centred column with the page's side padding. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)} {...props} />
}
