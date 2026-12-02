import { expect, test } from "@playwright/test"

import { capture, colourDistance, decodePng, openComponent, pixelAt } from "./helpers.ts"

test.describe("Interactive hover button", () => {
  test("its fill meets a rounded corner cleanly, with none of the button's own colour showing through", async ({
    page,
  }) => {
    await openComponent(page, "interactive-hover-button", { preset: "sumi" })
    const button = page.getByRole("button", { name: "Get started" })
    await button.focus()
    // Let the circle's clip-path transition finish settling over the corner.
    await page.waitForTimeout(300)
    const image = await capture(button)
    const plateau = pixelAt(image, image.width - 2, 1)
    let previous = Number.POSITIVE_INFINITY
    for (let x = 0; x < 10; x++) {
      const distance = colourDistance(pixelAt(image, x, 1), plateau)
      // Moving in from the rounded corner toward the fill, each pixel should
      // read no further from the settled fill colour than the one before it:
      // a seam between two mismatched clip boundaries shows as a dip past
      // the fill colour and back, which breaks that descent.
      expect(distance).toBeLessThanOrEqual(previous + 3)
      previous = distance
    }
  })

  test("keeps its keyboard focus ring once the fill's clip-path replaces overflow-hidden", async ({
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
