import * as React from "react"
import { ArrowLeftIcon } from "lucide-react"

import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

import { BrandMark } from "@/components/blocks/brand-mark"

export interface AuthLayoutProps {
  title: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  /** A line under the form: switch between signing in and up, or go back. */
  footer?: React.ReactNode
  /** Replaces the title block's icon tile, for steps such as "check your email". */
  icon?: React.ReactNode
}

/**
 * Every auth screen's frame: the form in a narrow centred column, and from the large
 * breakpoint a panel beside it with a word from a customer. The panel is decoration, so it
 * drops away on phones and tablets instead of squeezing the form.
 */
export function AuthLayout({ title, description, children, footer, icon }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh grid-cols-1 bg-background lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <a
          href="/"
          className="flex w-fit items-center gap-2.5 rounded-md text-sm font-semibold focus-ring outline-none"
        >
          <BrandMark />
          Tidewater Press
        </a>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="flex w-full max-w-sm flex-col gap-8">
            <div className="flex flex-col gap-2">
              {icon ? (
                <span className="mb-2 flex size-11 items-center justify-center rounded-avatar bg-muted text-muted-foreground [&_svg]:size-5">
                  {icon}
                </span>
              ) : null}
              <h1 className="type-heading text-2xl">{title}</h1>
              {description ? (
                <p className="text-[0.9375rem] text-pretty text-muted-foreground">{description}</p>
              ) : null}
            </div>
            {children}
            {footer ? (
              <div className="text-center text-sm text-muted-foreground">{footer}</div>
            ) : null}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">© 2026 Tidewater Press · Privacy · Terms</p>
      </div>
      <aside className="relative hidden overflow-hidden border-s bg-muted lg:flex lg:flex-col lg:justify-end lg:p-12">
        <div
          aria-hidden
          className="absolute inset-0 [background-image:repeating-linear-gradient(135deg,var(--border)_0_1px,transparent_1px_18px)] [mask-image:linear-gradient(to_bottom,black,transparent_70%)] opacity-50"
        />
        <figure className="relative flex max-w-md flex-col gap-6">
          <blockquote className="type-heading text-2xl text-pretty">
            “We moved four presses and two bindery lines onto Tidewater in a week. Proofs that took
            three emails now take one click.”
          </blockquote>
          <figcaption className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Hana Ishikawa</span>, production director
            at Kamakura Bindery
          </figcaption>
        </figure>
      </aside>
    </div>
  )
}

/** A rule with a word on it, between two ways of doing the same thing. */
export function OrDivider({ children = "or" }: { children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <Separator className="flex-1" />
      {children}
      <Separator className="flex-1" />
    </div>
  )
}

/** A link inside a sentence on an auth page: underlined, in the foreground colour. */
export function InlineLink({
  href,
  children,
  className,
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <a
      href={href}
      className={cn(
        "rounded-sm font-medium text-foreground underline underline-offset-4 focus-ring outline-none hover:decoration-2",
        className,
      )}
    >
      {children}
    </a>
  )
}

/** The way back from a recovery step to the sign-in page. */
export function BackToSignIn({ href = "/sign-in" }: { href?: string }) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground focus-ring outline-none hover:text-foreground"
    >
      <ArrowLeftIcon aria-hidden className="size-4 rtl:-scale-x-100" />
      Back to sign in
    </a>
  )
}
