import * as React from "react"

import { BrandMark } from "@/components/blocks/brand-mark"

/**
 * A page outside the app: the mark at the top, a code or an icon, a plain title, what to do next
 * and the actions, with a quiet footer.
 */
export function SystemPage({
  code,
  icon,
  title,
  children,
  actions,
}: {
  code?: string
  icon?: React.ReactNode
  title: string
  children: React.ReactNode
  actions: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-16 items-center px-5 sm:px-8">
        <a
          href="/"
          className="flex items-center gap-2.5 rounded-md text-sm font-semibold focus-ring outline-none"
        >
          <BrandMark />
          Tidewater
        </a>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="flex max-w-md flex-col items-center gap-6 text-center">
          {code ? (
            <p className="type-heading text-7xl leading-none text-muted-foreground/60 tabular-nums sm:text-8xl">
              {code}
            </p>
          ) : (
            <span className="flex size-14 items-center justify-center rounded-avatar bg-muted text-muted-foreground [&_svg]:size-7">
              {icon}
            </span>
          )}
          <div className="flex flex-col gap-3">
            <h1 className="type-heading text-2xl sm:text-3xl">{title}</h1>
            <div className="text-[0.9375rem] text-pretty text-muted-foreground">{children}</div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">{actions}</div>
        </div>
      </main>
      <footer className="px-5 py-6 text-center text-xs text-muted-foreground sm:px-8">
        status.tidewater.press · help@tidewater.press
      </footer>
    </div>
  )
}
