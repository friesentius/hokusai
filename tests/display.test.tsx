import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  type AccordionProps,
} from "@/components/ui/accordion"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"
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

import { appliedFor, pressedFor, styleFor } from "./support/applied.ts"
import { compileFor, contextOf, parseCss, utilityDeclarations } from "./support/tailwind.ts"

describe("Card", () => {
  it("groups a titled, described surface with an action, content and a footer", async () => {
    const style = await styleFor([
      "registry/hokusai/ui/card.tsx",
      "registry/hokusai/ui/card-variants.ts",
    ])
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
    const surface = style(card!)
    expect(surface["border-radius"]).toContain("var(--card-radius,")
    expect(surface["background-color"]).toBe("var(--card)")
    expect(surface.color).toBe("var(--card-foreground)")
    expect(surface["--tw-shadow"]).toContain("var(--card-shadow,")
    expect(surface.cursor).toBeUndefined()
    expect(style(card!, ":focus-visible")).toEqual({})
    expect(card).not.toHaveClass("motion-press")
    expect(title).toHaveAttribute("data-slot", "card-title")
    expect(style(title)["font-family"]).toBe("var(--typeface-heading)")
    expect(screen.getByText("Uploaded by Hokuto Offset at 9:40.")).toHaveAttribute(
      "data-slot",
      "card-description",
    )
    expect(screen.getByRole("button", { name: "Download proof 4" }).parentElement).toHaveAttribute(
      "data-slot",
      "card-action",
    )
    expect(style(screen.getByText("The cover now matches proof 3."))["padding-inline"]).toBe(
      "calc(var(--spacing) * 6)",
    )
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
    const level2 = screen.getByRole("heading", { level: 2, name: "Welcome back" })
    expect(level2).toHaveAttribute("data-slot", "card-title")
    const form = screen.getByRole("form", { name: "Sign in" })
    expect(form).toHaveAttribute("data-slot", "card-content")
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }))
    expect(submitted).toEqual(["sign in"])
  })

  it("is one focusable target when interactive, rendered as a link", async () => {
    const style = await styleFor([
      "registry/hokusai/ui/card.tsx",
      "registry/hokusai/ui/card-variants.ts",
    ])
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
    expect(style(link).cursor).toBe("pointer")
    expect(style(link, ":focus-visible").outline).toBe("var(--focus-width) solid var(--ring)")
    const pressed = await pressedFor([
      "registry/hokusai/ui/card.tsx",
      "registry/hokusai/ui/card-variants.ts",
    ])
    expect(pressed(link)).toEqual([])
    link.setAttribute("data-active", "")
    expect(Object.fromEntries(pressed(link))).toEqual({
      scale: "var(--motion-press-scale)",
      translate: "var(--motion-press-offset) var(--motion-press-offset)",
    })
    await userEvent.tab()
    expect(link).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await userEvent.click(screen.getByText("96 pages, 2,400 copies"))
    expect(opened).toEqual(["autumn", "autumn"])
  })

  it("lifts toward the pointer by the press offset on hover, so reduced motion keeps it still", async () => {
    const applied = await appliedFor([
      "registry/hokusai/ui/card.tsx",
      "registry/hokusai/ui/card-variants.ts",
    ])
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

  it("tightens its padding and gaps at size sm", async () => {
    const style = await styleFor([
      "registry/hokusai/ui/card.tsx",
      "registry/hokusai/ui/card-variants.ts",
    ])
    render(
      <>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Copies</CardTitle>
          </CardHeader>
          <CardContent>2,400</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Sheets</CardTitle>
          </CardHeader>
          <CardContent>9,600</CardContent>
        </Card>
      </>,
    )
    const spacing = (text: string) => {
      const content = screen.getByText(text)
      const card = style(content.parentElement!)
      return {
        block: card["padding-block"],
        gap: card.gap,
        content: style(content)["padding-inline"],
      }
    }
    const header = (title: string) =>
      style(screen.getByText(title).parentElement!)["padding-inline"]
    expect(screen.getByText("2,400").parentElement).toHaveAttribute("data-size", "sm")
    expect(spacing("2,400")).toEqual({
      block: "calc(var(--spacing) * 4)",
      gap: "calc(var(--spacing) * 4)",
      content: "calc(var(--spacing) * 4)",
    })
    expect(header("Copies")).toBe("calc(var(--spacing) * 4)")
    expect(spacing("9,600")).toEqual({
      block: "calc(var(--spacing) * 6)",
      gap: "calc(var(--spacing) * 6)",
      content: "calc(var(--spacing) * 6)",
    })
    expect(header("Sheets")).toBe("calc(var(--spacing) * 6)")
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
    ["default", "var(--primary)", "var(--primary-foreground)"],
    ["secondary", "var(--secondary)", "var(--secondary-foreground)"],
    ["outline", undefined, "var(--foreground)"],
    ["success", "var(--success)", "var(--success-foreground)"],
    ["warning", "var(--warning)", "var(--warning-foreground)"],
    ["info", "var(--info)", "var(--info-foreground)"],
    ["destructive", "var(--destructive)", "var(--destructive-foreground)"],
  ] as const)("pairs the %s fill with its foreground", async (variant, fill, text) => {
    const style = await styleFor([
      "registry/hokusai/ui/badge.tsx",
      "registry/hokusai/ui/badge-variants.ts",
    ])
    render(<Badge variant={variant}>Shipped</Badge>)
    const badge = screen.getByText("Shipped")
    expect(badge.tagName).toBe("SPAN")
    expect(badge).toHaveAttribute("data-slot", "badge")
    expect(badge).toHaveAttribute("data-variant", variant)
    const applied = style(badge)
    expect(applied["border-radius"]).toContain("var(--badge-radius,")
    expect(applied["background-color"]).toBe(fill)
    expect(applied.color).toBe(text)
    if (variant === "outline") expect(applied["border-color"]).toBe("var(--border)")
  })

  it("is a focusable link that darkens on hover when rendered as one, and static otherwise", async () => {
    const applied = await appliedFor([
      "registry/hokusai/ui/badge.tsx",
      "registry/hokusai/ui/badge-variants.ts",
    ])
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
    expect(applied(link, ":focus-visible")).toContainEqual([
      "outline",
      "var(--focus-width) solid var(--ring)",
    ])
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

/** Makes every image the browser loads report that it loaded, as a cached one does. */
function imagesLoad() {
  vi.stubGlobal(
    "Image",
    class {
      complete = true
      naturalWidth = 96
      src = ""
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
    },
  )
}

describe("Avatar", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("shows the initials while the image cannot load", async () => {
    const style = await styleFor([
      "registry/hokusai/ui/avatar.tsx",
      "registry/hokusai/ui/avatar-variants.ts",
    ])
    render(
      <Avatar>
        <AvatarImage src="/ren.png" alt="Ren Okada" />
        <AvatarFallback>RO</AvatarFallback>
      </Avatar>,
    )
    const fallback = screen.getByText("RO")
    expect(fallback).toHaveAttribute("data-slot", "avatar-fallback")
    expect(style(fallback)["background-color"]).toBe("var(--secondary)")
    expect(style(fallback).color).toBe("var(--secondary-foreground)")
    expect(screen.queryByRole("img")).toBeNull()
    const avatar = fallback.parentElement
    expect(avatar).toHaveAttribute("data-slot", "avatar")
    expect(avatar).toHaveAttribute("data-size", "default")
    expect(style(avatar!)).toMatchObject({
      "border-radius": expect.stringContaining("var(--avatar-radius,"),
      width: "calc(var(--spacing) * 9)",
      height: "calc(var(--spacing) * 9)",
    })
  })

  it("shows the image once it loads, fading in, in place of the initials", async () => {
    const style = await styleFor([
      "registry/hokusai/ui/avatar.tsx",
      "registry/hokusai/ui/avatar-variants.ts",
    ])
    imagesLoad()
    render(
      <Avatar size="lg">
        <AvatarImage src="/avatars/hokuto-offset.svg" alt="Hokuto Offset" />
        <AvatarFallback>HO</AvatarFallback>
      </Avatar>,
    )
    const image = await screen.findByRole("img", { name: "Hokuto Offset" })
    expect(image).toHaveAttribute("data-slot", "avatar-image")
    expect(style(image)["object-fit"]).toBe("cover")
    expect(style(image)["transition-property"]).toBe("opacity")
    expect(style(image, "[data-starting-style]").opacity).toBe("0")
    expect(screen.queryByText("HO")).toBeNull()
    expect(image.parentElement).toHaveAttribute("data-size", "lg")
  })

  it("groups avatars at one size, named as a group, ending with a count", async () => {
    const style = await styleFor([
      "registry/hokusai/ui/avatar.tsx",
      "registry/hokusai/ui/avatar-variants.ts",
    ])
    render(
      <AvatarGroup size="sm" aria-label="Mika Tanaka, Ren Okada and 3 others">
        <Avatar aria-hidden>
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
        <Avatar aria-hidden>
          <AvatarFallback>RO</AvatarFallback>
        </Avatar>
        <AvatarGroupCount aria-hidden>+3</AvatarGroupCount>
      </AvatarGroup>,
    )
    const group = screen.getByRole("group", { name: "Mika Tanaka, Ren Okada and 3 others" })
    expect(group).toHaveAttribute("data-slot", "avatar-group")
    for (const avatar of group.querySelectorAll("[data-slot=avatar]")) {
      expect(avatar).toHaveAttribute("data-size", "sm")
      expect(style(avatar).width).toBe("calc(var(--spacing) * 7)")
    }
    const count = screen.getByText("+3")
    expect(count).toHaveAttribute("data-slot", "avatar-group-count")
    expect(style(count)).toMatchObject({
      width: "calc(var(--spacing) * 7)",
      height: "calc(var(--spacing) * 7)",
      "border-radius": expect.stringContaining("var(--avatar-radius,"),
      "background-color": "var(--muted)",
    })
  })

  it("cuts each avatar out of the one before in the colour of the surface it sits on", async () => {
    const applied = await appliedFor([
      "registry/hokusai/ui/avatar.tsx",
      "registry/hokusai/ui/avatar-variants.ts",
      "registry/hokusai/ui/card.tsx",
      "registry/hokusai/ui/card-variants.ts",
    ])
    render(
      <>
        <AvatarGroup aria-label="On the page">
          <Avatar>
            <AvatarFallback>MT</AvatarFallback>
          </Avatar>
        </AvatarGroup>
        <Card>
          <AvatarGroup aria-label="On a card">
            <Avatar>
              <AvatarFallback>RO</AvatarFallback>
            </Avatar>
          </AvatarGroup>
        </Card>
      </>,
    )
    const surface = (name: string) =>
      applied(screen.getByRole("group", { name }))
        .filter(([prop]) => prop === "--avatar-surface")
        .map(([, value]) => value)
        .at(-1)
    expect(surface("On the page")).toBe("var(--background)")
    expect(surface("On a card")).toBe("var(--card)")
    const ring = applied(screen.getByText("RO").parentElement!).filter(
      ([prop]) => prop === "--tw-ring-color",
    )
    expect(ring.map(([, value]) => value)).toEqual(["var(--avatar-surface)"])
  })

  it("lets a className override the token default", () => {
    render(
      <Avatar className="rounded-lg">
        <AvatarFallback>SB</AvatarFallback>
      </Avatar>,
    )
    const avatar = screen.getByText("SB").parentElement
    expect(avatar).toHaveClass("rounded-lg")
    expect(avatar).not.toHaveClass("rounded-avatar")
  })
})

function Questions(props: AccordionProps) {
  return (
    <Accordion {...props}>
      <AccordionItem value="proof">
        <AccordionTrigger>How long does a proof take?</AccordionTrigger>
        <AccordionContent>A digital proof is ready within a working day.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="changes">
        <AccordionTrigger>Can I change files after approving?</AccordionTrigger>
        <AccordionContent>Until the plates are made, yes.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="varnish" disabled>
        <AccordionTrigger>Varnish</AccordionTrigger>
        <AccordionContent>Spot gloss varnish on the cover.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

/** The heading button with the given name. */
function heading(name: string) {
  return screen.getByRole("button", { name })
}

describe("Accordion", () => {
  it("is a list of headings that each control a panel", async () => {
    const style = await styleFor(["registry/hokusai/ui/accordion.tsx"])
    render(<Questions defaultValue={["proof"]} />)
    const trigger = heading("How long does a proof take?")
    expect(trigger.parentElement?.tagName).toBe("H3")
    expect(trigger).toHaveAttribute("data-slot", "accordion-trigger")
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(style(trigger)["border-radius"]).toContain("var(--accordion-radius,")
    expect(style(trigger, ":focus-visible").outline).toBe("var(--focus-width) solid var(--ring)")
    expect(screen.getByText("A digital proof is ready within a working day.")).toBeVisible()
    expect(heading("Can I change files after approving?")).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByText("Until the plates are made, yes.")).toBeNull()
  })

  it("keeps one panel open at a time unless multiple", async () => {
    const changes: unknown[][] = []
    const { unmount } = render(
      <Questions defaultValue={["proof"]} onValueChange={(value) => changes.push(value)} />,
    )
    await userEvent.click(heading("Can I change files after approving?"))
    expect(heading("How long does a proof take?")).toHaveAttribute("aria-expanded", "false")
    expect(heading("Can I change files after approving?")).toHaveAttribute("aria-expanded", "true")
    expect(changes).toEqual([["changes"]])
    unmount()

    render(<Questions multiple defaultValue={["proof"]} />)
    await userEvent.click(heading("Can I change files after approving?"))
    expect(heading("How long does a proof take?")).toHaveAttribute("aria-expanded", "true")
    expect(heading("Can I change files after approving?")).toHaveAttribute("aria-expanded", "true")
  })

  it("moves between headings with Tab and toggles with Enter and Space, but not a disabled one", async () => {
    render(<Questions />)
    await userEvent.tab()
    const proof = heading("How long does a proof take?")
    expect(proof).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    expect(proof).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard(" ")
    expect(proof).toHaveAttribute("aria-expanded", "false")
    await userEvent.tab()
    expect(heading("Can I change files after approving?")).toHaveFocus()
    const varnish = heading("Varnish")
    await userEvent.click(varnish)
    expect(varnish).toHaveAttribute("aria-expanded", "false")
    expect(varnish).toHaveAttribute("data-disabled")
  })

  it("opens to its measured height with a fade, and keeps only the fade under reduced motion", async () => {
    const css = parseCss(await compileFor(["registry/hokusai/ui/accordion.tsx"]))
    const transitions = utilityDeclarations(css).filter(
      (decl) => decl.prop === "transition-property",
    )
    expect(transitions.some((decl) => decl.value === "height,opacity")).toBe(true)
    const reduced = transitions
      .filter((decl) => decl.value === "opacity")
      .map((decl) => contextOf(decl).join(" "))
    expect(reduced.some((context) => context.includes("prefers-reduced-motion: reduce"))).toBe(true)
    expect(reduced.some((context) => context.includes('data-motion="reduced"'))).toBe(true)
    const heights = utilityDeclarations(css)
      .filter((decl) => decl.prop === "height")
      .map((decl) => decl.value)
    expect(heights).toContain("var(--accordion-panel-height)")
  })

  it("draws its own bordered box when contained, and insets its headings from the border", async () => {
    const style = await styleFor(["registry/hokusai/ui/accordion.tsx"])
    const { unmount } = render(<Questions variant="contained" />)
    const root = heading("Varnish").closest("[data-slot=accordion]")
    expect(root).toHaveAttribute("data-variant", "contained")
    expect(style(root!)).toMatchObject({
      "border-radius": expect.stringContaining("var(--accordion-radius,"),
      "border-width": "1px",
      "background-color": "var(--card)",
    })
    expect(style(heading("Varnish"))["padding-inline"]).toBe("calc(var(--spacing) * 4)")
    unmount()

    render(<Questions />)
    const plain = style(heading("Varnish").closest("[data-slot=accordion]")!)
    expect(plain["border-width"]).toBeUndefined()
    expect(plain["background-color"]).toBeUndefined()
    expect(style(heading("Varnish"))["padding-inline"]).toBeUndefined()
  })

  it("lets a className override the token default", () => {
    render(<Questions variant="contained" className="rounded-none" />)
    const root = heading("Varnish").closest("[data-slot=accordion]")
    expect(root).toHaveClass("rounded-none")
    expect(root).not.toHaveClass("rounded-accordion")
  })
})
