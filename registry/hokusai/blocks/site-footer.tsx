"use client"

import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

import { BrandMark } from "@/components/blocks/brand-mark"
import { Container } from "@/components/blocks/marketing-layout"

const footerLinks = [
  ["Product", ["Proofing", "Production board", "Press schedule", "Invoicing", "Changelog"]],
  ["Company", ["About", "Customers", "Careers", "Press kit"]],
  ["Help", ["Guides", "Status", "Contact", "Security"]],
] as const

/** Link columns, a newsletter sign-up and the legal line. Columns stack in pairs on phones. */
export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/40">
      <Container className="grid grid-cols-2 gap-10 py-14 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
          <span className="flex items-center gap-2.5 text-sm font-semibold">
            <BrandMark />
            Tidewater
          </span>
          <p className="max-w-xs text-sm text-pretty text-muted-foreground">
            Production software for print studios. Made in Kamakura.
          </p>
          <form
            className="flex max-w-sm flex-col gap-2"
            onSubmit={(event) => event.preventDefault()}
          >
            <Field>
              <FieldLabel className="text-[0.8125rem]">A short letter, once a month</FieldLabel>
              <InputGroup>
                <InputGroupInput type="email" placeholder="name@studio.com" />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton type="submit">Subscribe</InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </form>
        </div>
        {footerLinks.map(([heading, links]) => (
          <nav key={heading} aria-label={heading} className="flex flex-col gap-3">
            <h2 className="text-sm font-medium">{heading}</h2>
            <ul className="flex flex-col gap-2">
              {links.map((link) => (
                <li key={link}>
                  <a
                    href={`/${link.toLowerCase().replace(/ /g, "-")}`}
                    className="rounded-sm text-sm text-muted-foreground focus-ring outline-none hover:text-foreground"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container className="flex flex-wrap items-center justify-between gap-4 border-t py-6 text-[0.8125rem] text-muted-foreground">
        <p>© 2026 Tidewater Press KK</p>
        <ul className="flex gap-5">
          {["Privacy", "Terms", "Cookies"].map((link) => (
            <li key={link}>
              <a
                href={`/${link.toLowerCase()}`}
                className="rounded-sm focus-ring outline-none hover:text-foreground"
              >
                {link}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </footer>
  )
}
