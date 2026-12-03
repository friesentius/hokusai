import * as React from "react"

import { cn } from "@/lib/utils"

/** The heading block every marketing section opens with: eyebrow, title and a short lede. */
export function SectionIntro({
  eyebrow,
  title,
  children,
  align = "center",
}: {
  eyebrow?: string
  title: React.ReactNode
  children?: React.ReactNode
  align?: "center" | "start"
}) {
  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col gap-3",
        align === "center" && "mx-auto items-center text-center",
      )}
    >
      {eyebrow ? (
        <p className="text-[0.8125rem] font-medium text-muted-foreground">{eyebrow}</p>
      ) : null}
      <h2 className="type-heading text-3xl text-balance sm:text-4xl">{title}</h2>
      {children ? (
        <p className="text-base text-pretty text-muted-foreground sm:text-lg">{children}</p>
      ) : null}
    </div>
  )
}

/** The page's horizontal frame: a centred column with the page's side padding. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)} {...props} />
}
