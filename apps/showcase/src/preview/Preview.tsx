import { useEffect, useState } from "react"

import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"

import type { Builder } from "../builder.ts"
import { previewStyle } from "../builder.ts"
import { familyOf } from "../fonts.ts"
import { hrefOf, useRoute } from "../routes.ts"
import { isCurrent, pages } from "./catalogue.ts"
import { Page } from "./pages.tsx"
import { PortalContext } from "./portal.ts"

/**
 * The themed subtree. The draft preset is applied as inline custom properties
 * on this element only, so dialogs portal into it rather than into <body>.
 */
export function Preview({ builder }: { builder: Builder }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const { draft, mode } = builder
  const route = useRoute()

  // A new page starts at its top, as a page load would.
  useEffect(() => {
    const toTop = () => window.scrollTo({ top: 0 })
    window.addEventListener("hashchange", toTop)
    return () => window.removeEventListener("hashchange", toTop)
  }, [])

  return (
    <main
      aria-label="Preview"
      className="min-w-0 flex-1 bg-background font-sans text-foreground"
      style={previewStyle(draft, mode)}
    >
      <div ref={setContainer} data-motion={builder.reducedMotion ? "reduced" : undefined}>
        <PortalContext value={container}>
          <TooltipProvider>
            <header className="border-b">
              <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-5 pt-10 pb-6 sm:px-10 sm:pt-12">
                <div className="flex max-w-xl flex-col gap-2">
                  <p className="text-[0.8125rem] font-medium text-muted-foreground">Preview</p>
                  <h1 className="type-heading text-4xl leading-none">{draft.label}</h1>
                  <p className="text-[0.9375rem] text-pretty text-muted-foreground">
                    {draft.description}
                  </p>
                </div>
                <dl className="flex flex-wrap gap-x-8 gap-y-4 text-sm">
                  {[
                    ["Radius", draft.shared.radius],
                    ["Density", draft.shared.spacing],
                    ["Type", familyOf(draft.shared["typeface-heading"])],
                    ["Motion", draft.shared["motion-base"]],
                  ].map(([term, value]) => (
                    <div key={term} className="flex flex-col gap-1">
                      <dt className="text-xs text-muted-foreground">{term}</dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <nav aria-label="Showcase" className="mx-auto max-w-6xl">
                <ul className="-mb-px flex gap-5 overflow-x-auto px-5 sm:gap-6 sm:px-10">
                  {pages.map((link) => (
                    <li key={link.label} className="shrink-0">
                      <a
                        href={hrefOf(link.route)}
                        aria-current={isCurrent(link.route, route) ? "page" : undefined}
                        className="flex h-11 items-center border-b-2 border-transparent text-[0.8125rem] font-medium whitespace-nowrap text-muted-foreground focus-ring transition-[color,border-color] duration-fast ease-standard outline-none hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground sm:text-sm"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </header>
            <div className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-10 sm:pb-24">
              <Page route={route} builder={builder} />
            </div>
          </TooltipProvider>
          <Toaster container={container} />
        </PortalContext>
      </div>
    </main>
  )
}
