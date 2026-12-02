import { expect, test } from "@playwright/test"

import { capture, colourDistance, decodePng, openComponent, pixelAt } from "./helpers.ts"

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
        const resting = await capture(button)
        await button.hover()
        // The background's own delayed swap (default/secondary/destructive) and
        // the circle's own growth both finish within one duration-fast; give margin.
        await page.waitForTimeout(400)
        const settled = await capture(button)

        // The very corner pixel is clipped away in both states; it stays
        // whatever sits behind the button, unmoved by the fill settling in.
        expect(colourDistance(pixelAt(settled, 0, 0), pixelAt(resting, 0, 0))).toBeLessThan(10)

        // A pixel just inside the corner, on the other hand, is inside the
        // button at rest, and should still read as a gradual curve once
        // settled, several pixels short of the interior's own colour rather
        // than at it already: a clip-path outset past the button's own
        // radius stops rounding the fill's own corner at all, so it would
        // jump straight from the background to the interior colour in a
        // single pixel. Sampled at the middle of each side, clear of every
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

  test("default, light: its fill meets the rounded corner cleanly once settled, with none of its resting colour left under it", async ({
    page,
  }) => {
    await openComponent(page, "interactive-hover-button", { preset: "sumi" })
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
      expect(distance).toBeLessThanOrEqual(previous + 3)
      previous = distance
    }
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
