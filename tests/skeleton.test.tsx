import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Skeleton, SkeletonAvatar, SkeletonText } from "@/components/ui/skeleton"

import { presets } from "../tokens/presets/index.ts"

import { appliedFor, styleFor } from "./support/applied.ts"
import { compileFor, contextOf, parseCss, utilityDeclarations } from "./support/tailwind.ts"

const sources = ["registry/hokusai/ui/skeleton.tsx"]

const avatar = () => document.querySelector("[data-slot=skeleton-avatar]")!

describe("Skeleton", () => {
  it("is hidden from screen readers, so the busy region speaks for it", () => {
    render(
      <section aria-busy aria-label="Proofs">
        <Skeleton className="custom h-40 w-full" />
        <SkeletonText />
        <SkeletonAvatar />
      </section>,
    )
    const region = screen.getByRole("region", { name: "Proofs" })
    expect(region).toHaveAttribute("aria-busy", "true")
    for (const slot of ["skeleton", "skeleton-text", "skeleton-avatar"]) {
      expect(region.querySelector(`[data-slot=${slot}]`)).toHaveAttribute("aria-hidden", "true")
    }
    expect(region.querySelector("[data-slot=skeleton]")).toHaveClass("custom", "h-40")
  })

  it("draws lines one text line tall, the last of several shorter", async () => {
    const style = await styleFor(sources)
    const { rerender } = render(<SkeletonText lines={4} className="w-48" />)
    const text = document.querySelector("[data-slot=skeleton-text]")!
    const lines = [...text.querySelectorAll("[data-slot=skeleton-line]")]
    expect(lines).toHaveLength(4)
    expect(text).toHaveClass("w-48", "text-sm")
    expect(style(lines[0]!.parentElement!).height).toBe("1lh")
    expect(style(lines[0]!).height).toBe(".75em")
    expect(style(lines[0]!).width).toBe("100%")
    expect(style(lines[3]!).width).toBe("60%")

    rerender(<SkeletonText lines={1} />)
    const [only] = document.querySelectorAll("[data-slot=skeleton-line]")
    expect(style(only!).width).toBe("100%")
  })

  it("rounds lines and blocks with --skeleton-radius and an avatar with --avatar-radius", async () => {
    const style = await styleFor(sources)
    render(
      <>
        <Skeleton />
        <SkeletonText lines={1} />
        <SkeletonAvatar size="lg" />
      </>,
    )
    const radius = (slot: string) =>
      style(document.querySelector(`[data-slot=${slot}]`)!)["border-radius"]
    expect(radius("skeleton")).toBe("var(--skeleton-radius, calc(var(--radius) * .6))")
    expect(radius("skeleton-line")).toBe("var(--skeleton-radius, calc(var(--radius) * .6))")
    expect(radius("skeleton-avatar")).toBe("var(--avatar-radius, calc(var(--radius) * 9999))")
  })

  it("takes the Avatar's sizes", async () => {
    const style = await styleFor(sources)
    const { rerender } = render(<SkeletonAvatar />)
    expect(avatar()).toHaveAttribute("data-size", "default")
    expect(style(avatar()).width).toBe("calc(var(--spacing) * 9)")
    rerender(<SkeletonAvatar size="sm" />)
    expect(style(avatar()).width).toBe("calc(var(--spacing) * 7)")
    rerender(<SkeletonAvatar size="lg" />)
    expect(style(avatar()).width).toBe("calc(var(--spacing) * 12)")
  })

  it("sweeps a light band across the muted fill from the inline start, reversed right to left", async () => {
    const applied = await appliedFor(sources)
    render(
      <>
        <Skeleton />
        <div dir="rtl">
          <Skeleton data-testid="rtl" />
        </div>
      </>,
    )
    const ltr = applied(document.querySelector("[data-slot=skeleton]")!)
    expect(ltr).toEqual(
      expect.arrayContaining([
        ["background-color", "var(--muted)"],
        ["--skeleton-from", "150%"],
        ["--skeleton-to", "-50%"],
        [
          "animation",
          "hokusai-skeleton-shimmer calc(var(--motion-slow) * 6) var(--motion-ease-standard) infinite var(--skeleton-sweep, normal)",
        ],
      ]),
    )
    // Where color-mix() is supported, the band is the foreground at 7%.
    expect(await compileFor(sources)).toContain(
      "color-mix(in oklab,var(--foreground) 7%,transparent)",
    )
    const css = parseCss(await compileFor(sources))
    const reversed = utilityDeclarations(css)
      .filter((decl) => decl.prop === "--skeleton-from")
      .map((decl) => [contextOf(decl).join(" "), decl.value])
    expect(reversed).toEqual(expect.arrayContaining([[expect.stringMatching(/rtl/), "-50%"]]))
  })

  it("stops the band and drops it under reduced motion, from the OS or a subtree", async () => {
    const css = parseCss(await compileFor(sources))
    const stops = utilityDeclarations(css)
      .filter(
        (decl) =>
          (decl.prop === "animation" || decl.prop === "background-image") && decl.value === "none",
      )
      .map((decl) => contextOf(decl).join(" "))
    expect(stops.filter((context) => context.includes("prefers-reduced-motion"))).toHaveLength(2)
    expect(stops.filter((context) => context.includes('data-motion="reduced"'))).toHaveLength(2)
  })

  it("sweeps one way unless told to go back and forth, by the preset or one placeholder", async () => {
    const applied = await appliedFor(sources)
    const sweepOf = (element: Element) =>
      applied(element).find(([prop]) => prop === "--skeleton-sweep")?.[1]
    render(
      <>
        <Skeleton data-testid="preset" />
        <Skeleton data-testid="alternate" sweep="back-and-forth" />
        <Skeleton data-testid="normal" sweep="one-way" />
        <SkeletonText data-testid="text" sweep="back-and-forth" />
        <SkeletonAvatar data-testid="avatar" sweep="back-and-forth" />
      </>,
    )
    // Unset, the animation reads --skeleton-sweep, falling back to one way.
    expect(sweepOf(screen.getByTestId("preset"))).toBeUndefined()
    expect(sweepOf(screen.getByTestId("alternate"))).toBe("alternate")
    expect(sweepOf(screen.getByTestId("normal"))).toBe("normal")
    expect(sweepOf(screen.getByTestId("avatar"))).toBe("alternate")
    // A text placeholder sets it once, and its lines inherit it.
    expect(sweepOf(screen.getByTestId("text"))).toBe("alternate")
    expect(screen.getByTestId("text")).toHaveAttribute("data-sweep", "back-and-forth")
  })

  it("turns smoothly at each end going back and forth: the curve eases in and out", () => {
    // The standard curves of every preset start and end at rest, so an alternate
    // sweep slows into each turn rather than bouncing off it.
    for (const preset of presets) {
      const curve = preset.shared["motion-ease-standard"]
      const [, y1, , y2] = /cubic-bezier\(([^)]+)\)/
        .exec(curve)![1]!
        .split(",")
        .map((part) => Number(part.trim()))
      expect([y1, y2], `${preset.name}: ${curve}`).toEqual([0, 1])
    }
  })
})
