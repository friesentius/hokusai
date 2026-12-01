import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { appliedFor } from "./support/applied.ts"

describe("Card", () => {
  it("groups a titled, described surface with an action, content and a footer", () => {
    render(
      <Card aria-labelledby="proof-title">
        <CardHeader>
          <CardTitle id="proof-title">Proof 4 is ready</CardTitle>
          <CardDescription>Uploaded by Hokuto Offset at 9:40.</CardDescription>
          <CardAction>
            <Button variant="ghost" size="icon-sm" aria-label="Download proof 4" />
          </CardAction>
        </CardHeader>
        <CardContent>The cover now matches proof 3.</CardContent>
        <CardFooter className="border-t">
          <Button>Approve proof</Button>
        </CardFooter>
      </Card>,
    )
    const title = screen.getByRole("heading", { level: 3, name: "Proof 4 is ready" })
    const card = title.closest("[data-slot=card]")
    expect(card).toHaveAttribute("data-variant", "default")
    expect(card).toHaveAttribute("data-size", "default")
    expect(card).toHaveClass("rounded-card", "bg-card", "text-card-foreground", "shadow-card")
    expect(card).not.toHaveClass("focus-ring", "motion-press")
    expect(title).toHaveAttribute("data-slot", "card-title")
    expect(title).toHaveClass("type-heading")
    expect(screen.getByText("Uploaded by Hokuto Offset at 9:40.")).toHaveAttribute(
      "data-slot",
      "card-description",
    )
    expect(screen.getByRole("button", { name: "Download proof 4" }).parentElement).toHaveAttribute(
      "data-slot",
      "card-action",
    )
    expect(screen.getByText("The cover now matches proof 3.")).toHaveClass("px-6")
    expect(screen.getByRole("button", { name: "Approve proof" }).parentElement).toHaveAttribute(
      "data-slot",
      "card-footer",
    )
  })

  it("renders its title at another heading level and its content as a form", async () => {
    const submitted: string[] = []
    render(
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Welcome back</CardTitle>
        </CardHeader>
        <CardContent
          render={<form aria-label="Sign in" />}
          onSubmit={(event) => {
            event.preventDefault()
            submitted.push("sign in")
          }}
        >
          <Button type="submit">Sign in</Button>
        </CardContent>
      </Card>,
    )
    const heading = screen.getByRole("heading", { level: 2, name: "Welcome back" })
    expect(heading).toHaveAttribute("data-slot", "card-title")
    const form = screen.getByRole("form", { name: "Sign in" })
    expect(form).toHaveAttribute("data-slot", "card-content")
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }))
    expect(submitted).toEqual(["sign in"])
  })

  it("is one focusable target when interactive, rendered as a link", async () => {
    const opened: string[] = []
    render(
      <Card
        variant="interactive"
        // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- Card supplies the text.
        render={<a href="#autumn" />}
        onClick={(event) => {
          event.preventDefault()
          opened.push("autumn")
        }}
      >
        <CardHeader>
          <CardTitle>Autumn catalogue</CardTitle>
          <CardDescription>96 pages, 2,400 copies</CardDescription>
        </CardHeader>
      </Card>,
    )
    const link = screen.getByRole("link", { name: /Autumn catalogue/ })
    expect(link).toHaveAttribute("data-slot", "card")
    expect(link).toHaveAttribute("data-variant", "interactive")
    expect(link).toHaveClass("focus-ring", "motion-press", "cursor-pointer")
    await userEvent.tab()
    expect(link).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await userEvent.click(screen.getByText("96 pages, 2,400 copies"))
    expect(opened).toEqual(["autumn", "autumn"])
  })

  it("lifts toward the pointer by the press offset on hover, so reduced motion keeps it still", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/card.tsx"])
    render(
      <>
        {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- Card supplies the text. */}
        <Card variant="interactive" render={<a href="#spring" />}>
          Spring lookbook
        </Card>
        <Card>Coastal atlas</Card>
      </>,
    )
    const hovered = (element: Element) =>
      Object.fromEntries(applied(element, ":hover").map(([prop, value]) => [prop, value]))
    const interactive = hovered(screen.getByRole("link", { name: "Spring lookbook" }))
    expect(interactive["--tw-translate-x"]).toBe("calc(var(--motion-press-offset) * -1)")
    expect(interactive["--tw-translate-y"]).toBe("calc(var(--motion-press-offset) * -1)")
    expect(interactive["--tw-shadow"]).toContain("var(--elevation-overlay)")
    expect(hovered(screen.getByText("Coastal atlas"))).toEqual({})
  })

  it("tightens its padding and gaps at size sm", () => {
    render(
      <Card size="sm">
        <CardHeader>
          <CardTitle>Copies</CardTitle>
        </CardHeader>
        <CardContent>2,400</CardContent>
      </Card>,
    )
    const card = screen.getByText("2,400").parentElement
    expect(card).toHaveAttribute("data-size", "sm")
    expect(card).toHaveClass("data-[size=sm]:py-4", "data-[size=sm]:gap-4")
    expect(screen.getByText("2,400")).toHaveClass("group-data-[size=sm]/card:px-4")
  })

  it("lets a className override the token default", () => {
    render(
      <Card className="rounded-none shadow-none">
        <CardContent>Spring lookbook</CardContent>
      </Card>,
    )
    const card = screen.getByText("Spring lookbook").parentElement
    expect(card).toHaveClass("rounded-none", "shadow-none")
    expect(card).not.toHaveClass("rounded-card", "shadow-card")
  })
})

describe("Badge", () => {
  it.each([
    ["default", "bg-primary", "text-primary-foreground"],
    ["secondary", "bg-secondary", "text-secondary-foreground"],
    ["outline", "border-border", "text-foreground"],
    ["success", "bg-success", "text-success-foreground"],
    ["warning", "bg-warning", "text-warning-foreground"],
    ["destructive", "bg-destructive", "text-destructive-foreground"],
  ] as const)("pairs the %s fill with its foreground", (variant, fill, text) => {
    render(<Badge variant={variant}>Shipped</Badge>)
    const badge = screen.getByText("Shipped")
    expect(badge.tagName).toBe("SPAN")
    expect(badge).toHaveAttribute("data-slot", "badge")
    expect(badge).toHaveAttribute("data-variant", variant)
    expect(badge).toHaveClass("rounded-badge", fill, text)
  })

  it("is a focusable link that darkens on hover when rendered as one, and static otherwise", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/badge.tsx"])
    render(
      <>
        {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- Badge supplies the text. */}
        <Badge variant="success" render={<a href="#shipped" />}>
          Shipped
        </Badge>
        <Badge variant="success">Approved</Badge>
      </>,
    )
    const link = screen.getByRole("link", { name: "Shipped" })
    expect(link).toHaveAttribute("data-slot", "badge")
    expect(link).toHaveClass("focus-ring")
    await userEvent.tab()
    expect(link).toHaveFocus()
    const hoverFill = (element: Element) =>
      applied(element, ":hover").filter(([prop]) => prop === "background-color")
    expect(hoverFill(link).length).toBeGreaterThan(0)
    expect(hoverFill(screen.getByText("Approved"))).toEqual([])
  })

  it("lets a className override the token default", () => {
    render(<Badge className="rounded-sm">Offset</Badge>)
    const badge = screen.getByText("Offset")
    expect(badge).toHaveClass("rounded-sm")
    expect(badge).not.toHaveClass("rounded-badge")
  })
})
