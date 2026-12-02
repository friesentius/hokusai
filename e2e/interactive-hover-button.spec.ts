import { expect, test } from "@playwright/test"

import {
  capture,
  colourDistance,
  decodePng,
  openComponent,
  pixelAt,
  reduceMotion,
  recordWhile,
} from "./helpers.ts"

/** A variant with an opaque resting background, and the demo label that uses it. */
const variants = [
  { name: "default", label: "Get started" },
  { name: "outline", label: "Download catalogue" },
] as const

test.describe("Interactive hover button", () => {
  for (const mode of ["light", "dark"] as const) {
    for (const { name, label } of variants) {
      test(`${name}, ${mode}: its rounded corner still clips the fill, not squared off, once settled`, async ({
        page,
      }) => {
        await openComponent(page, "interactive-hover-button", { preset: "sumi", mode })
        const button = page.getByRole("button", { name: label })
        await button.hover()
        // The background's own delayed swap (default/secondary/destructive) and
        // the circle's own growth both finish within one duration-fast; give margin.
        await page.waitForTimeout(400)
        const settled = await capture(button)

        // A pixel just inside the corner is inside the button at rest, and
        // should still read as a gradual curve once settled, several pixels
        // short of the interior's own colour rather than at it already: a
        // clip-path outset past the button's own radius stops rounding the
        // fill's own corner at all, so it would jump straight from the
        // background to the interior colour in a single pixel. The interior
        // reference is sampled at the middle of each side, clear of every
        // edge (including `outline`'s visible border).
        const interior = pixelAt(
          settled,
          Math.round(settled.width / 2),
          Math.round(settled.height / 2),
        )
        expect(colourDistance(pixelAt(settled, 1, 1), interior)).toBeGreaterThan(15)
      })
    }
  }

  for (const mode of ["light", "dark"] as const) {
    test(`default, ${mode}: its fill meets the rounded corner cleanly once settled, with none of its resting colour left under it`, async ({
      page,
    }) => {
      await openComponent(page, "interactive-hover-button", { preset: "sumi", mode })
      const button = page.getByRole("button", { name: "Get started" })
      await button.hover()
      await page.waitForTimeout(400)
      const settled = await capture(button)

      // Moving in from the corner toward the fill, each pixel should read no
      // further from the settled fill colour than the one before it: a seam
      // between the button's own resting colour and the fill, still showing
      // through the same rounded clip once the hover has settled, breaks that
      // descent with a dip past the fill colour and back. Sampled mid-width
      // (clear of both rounded corners) for the fill's own plateau colour;
      // `default` has no visible border at this row, unlike `outline`.
      const plateau = pixelAt(settled, Math.round(settled.width / 2), 1)
      let previous = Number.POSITIVE_INFINITY
      for (let x = 0; x < 10; x++) {
        const distance = colourDistance(pixelAt(settled, x, 1), plateau)
        expect(distance).toBeLessThanOrEqual(previous + 6)
        previous = distance
      }
    })
  }

  for (const { name, label } of variants) {
    for (const trigger of ["hover", "focus"] as const) {
      test(`${name}, ${trigger}: its own background matches the fill's colour once settled`, async ({
        page,
      }) => {
        await openComponent(page, "interactive-hover-button", { preset: "sumi" })
        const button = page.getByRole("button", { name: label })
        if (trigger === "hover") await button.hover()
        else await button.focus()
        await page.waitForTimeout(400)
        // Canvas-sampled sRGB bytes, colour-space-agnostic: the button's own
        // background and the fill span's background should be the exact
        // same colour once settled, for every trigger - a mismatch here is
        // the stacked-opaque-layers seam at the curved corner, whichever
        // way the hover or focus state was reached.
        const { buttonRgb, spanRgb } = await button.evaluate((element) => {
          const span = element.querySelector(":scope > span")!
          // oxlint-disable-next-line unicorn/consistent-function-scoping -- Runs inside the serialised evaluate callback, not the outer test scope.
          const sample = (value: string) => {
            const canvas = document.createElement("canvas")
            canvas.width = 1
            canvas.height = 1
            const context = canvas.getContext("2d")!
            context.fillStyle = value
            context.fillRect(0, 0, 1, 1)
            const [r, g, b] = context.getImageData(0, 0, 1, 1).data
            return `${r},${g},${b}`
          }
          return {
            buttonRgb: sample(getComputedStyle(element).backgroundColor),
            spanRgb: sample(getComputedStyle(span).backgroundColor),
          }
        })
        expect(buttonRgb).toBe(spanRgb)
      })
    }
  }

  test("mirrors Button's own transition-property list, so a later change there is not silently dropped here", async ({
    page,
  }) => {
    await openComponent(page, "button")
    const plainButton = page.locator('[data-slot="button"]').first()
    const plainProperty = await plainButton.evaluate(
      (element) => getComputedStyle(element).transitionProperty,
    )

    await openComponent(page, "interactive-hover-button")
    const button = page.getByRole("button", { name: "Get started" })
    const restingProperty = await button.evaluate(
      (element) => getComputedStyle(element).transitionProperty,
    )
    expect(restingProperty).toBe(plainProperty)

    await button.hover()
    const hoveredProperty = await button.evaluate(
      (element) => getComputedStyle(element).transitionProperty,
    )
    expect(hoveredProperty).toBe(plainProperty)
  })

  test("holds its resting background until the circle has fully grown, then pops to match it", async ({
    page,
  }) => {
    await openComponent(page, "interactive-hover-button", { preset: "sumi" })
    const button = page.getByRole("button", { name: "Get started" })
    const frames = await recordWhile(
      page,
      () => {
        const el = document.querySelector('[data-slot="interactive-hover-button"]')!
        const span = el.querySelector(":scope > span")!
        // A 1x1 canvas sample gives stable sRGB bytes regardless of which
        // colour space a transitioning value happens to serialise in.
        const canvas = document.createElement("canvas")
        canvas.width = 1
        canvas.height = 1
        const context = canvas.getContext("2d")!
        context.fillStyle = getComputedStyle(el).backgroundColor
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data
        return [`${r},${g},${b}`, getComputedStyle(span).clipPath] as const
      },
      () => button.hover(),
      600,
    )
    const grown = frames.findIndex(([, clip]) => clip.includes("150%"))
    expect(grown).toBeGreaterThan(0)
    const resting = frames[0]![0]
    const settled = frames.at(-1)![0]
    expect(settled).not.toBe(resting)
    for (let index = 0; index < grown; index++) {
      expect(frames[index]![0]).toBe(resting)
    }
    expect(frames[grown]![0]).toBe(settled)
  })

  test("pops its background back before the circle starts shrinking, so leaving never cross-fades", async ({
    page,
  }) => {
    await openComponent(page, "interactive-hover-button", { preset: "sumi" })
    const button = page.getByRole("button", { name: "Get started" })
    await button.hover()
    await page.waitForTimeout(400)
    const frames = await recordWhile(
      page,
      () => {
        const el = document.querySelector('[data-slot="interactive-hover-button"]')!
        const span = el.querySelector(":scope > span")!
        const canvas = document.createElement("canvas")
        canvas.width = 1
        canvas.height = 1
        const context = canvas.getContext("2d")!
        context.fillStyle = getComputedStyle(el).backgroundColor
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data
        return [`${r},${g},${b}`, getComputedStyle(span).clipPath] as const
      },
      () => page.mouse.move(0, 0),
      600,
    )
    const settled = frames[0]![0]
    const shrinking = frames.findIndex(([, clip]) => !clip.includes("150%"))
    expect(shrinking).toBeGreaterThan(0)
    const resting = frames.at(-1)![0]
    expect(resting).not.toBe(settled)
    // The background is already back to resting by the first frame the
    // circle has started to shrink, not still fading alongside it.
    expect(frames[shrinking]![0]).toBe(resting)
  })

  test("drops the delay under reduced motion, popping straight to its settled background", async ({
    page,
  }) => {
    await reduceMotion(page)
    await openComponent(page, "interactive-hover-button", { preset: "sumi" })
    const button = page.getByRole("button", { name: "Get started" })
    await button.hover()
    // A 1x1 canvas sample gives stable sRGB bytes regardless of which colour
    // space a transitioning value happens to serialise in, so comparing the
    // button's own background to the span's (both still sampled right after
    // hover, with zero delay) actually proves they already match, rather
    // than merely differing from rest.
    const { delay, buttonRgb, spanRgb } = await button.evaluate((element) => {
      const span = element.querySelector(":scope > span")!
      // oxlint-disable-next-line unicorn/consistent-function-scoping -- Runs inside the serialised evaluate callback, not the outer test scope.
      const sample = (value: string) => {
        const canvas = document.createElement("canvas")
        canvas.width = 1
        canvas.height = 1
        const context = canvas.getContext("2d")!
        context.fillStyle = value
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data
        return `${r},${g},${b}`
      }
      return {
        delay: getComputedStyle(element).transitionDelay,
        buttonRgb: sample(getComputedStyle(element).backgroundColor),
        spanRgb: sample(getComputedStyle(span).backgroundColor),
      }
    })
    expect(delay.split(",").every((part) => part.trim() === "0s")).toBe(true)
    expect(buttonRgb).toBe(spanRgb)
  })

  test("keeps its keyboard focus ring visible outside the button's own overflow-hidden", async ({
    page,
  }) => {
    await openComponent(page, "interactive-hover-button", { preset: "sumi" })
    const button = page.getByRole("button", { name: "Get started" })
    await button.focus()
    await expect(button).toBeFocused()
    const { outlineWidth, ring } = await button.evaluate((element) => {
      const style = getComputedStyle(element)
      // outline-color may compute in oklch; a 1x1 canvas sample gives its sRGB bytes regardless.
      const canvas = document.createElement("canvas")
      canvas.width = 1
      canvas.height = 1
      const context = canvas.getContext("2d")!
      context.fillStyle = style.outlineColor
      context.fillRect(0, 0, 1, 1)
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data
      return {
        outlineWidth: Number.parseFloat(style.outlineWidth),
        ring: [r, g, b] as [number, number, number],
      }
    })
    expect(outlineWidth).toBeGreaterThan(0)
    const box = (await button.boundingBox())!
    const pad = 8
    const shot = await page.screenshot({
      clip: {
        x: box.x - pad,
        y: box.y - pad,
        width: box.width + pad * 2,
        height: box.height + pad * 2,
      },
    })
    const image = decodePng(shot)
    // The ring sits outside the top edge, centred on a straight run clear of the corners.
    const ringY = pad - 3
    const centreX = Math.round(pad + box.width / 2)
    expect(colourDistance(pixelAt(image, centreX, ringY), ring)).toBeLessThan(40)
  })
})
