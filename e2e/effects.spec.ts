import { expect, test, type Locator, type Page } from "@playwright/test"

import {
  capture,
  changedPixels,
  colourDistance,
  expectPainted,
  openComponent,
  pixelAt,
  pixelsChangedOver,
  recordFromLoad,
  recordWhile,
  reduceMotion,
  type Pixels,
} from "./helpers.ts"

/**
 * Each looping effect, in a real browser: it paints, it moves, and under
 * prefers-reduced-motion it holds still. "Moves" and "still" are read off
 * the rendered pixels, captured a few hundred milliseconds apart.
 */
const looping: Array<{ name: string; slug: string; target?: (page: Page) => Locator }> = [
  { name: "Marquee", slug: "marquee" },
  {
    name: "Border beam",
    slug: "border-beam",
    // The beam is a small dot on a card's border; watch the whole card it travels round.
    target: (page) => page.locator('[data-slot="border-beam"]').first().locator("xpath=../.."),
  },
  { name: "Shimmer button", slug: "shimmer-button" },
  { name: "Rainbow button", slug: "rainbow-button" },
  { name: "Aurora text", slug: "aurora-text" },
  { name: "Retro grid", slug: "retro-grid" },
]

for (const effect of looping) {
  test.describe(effect.name, () => {
    test("paints and keeps moving", async ({ page }) => {
      const first = await openComponent(page, effect.slug)
      const target = effect.target?.(page) ?? first
      await expectPainted(target)
      // The slowest loop here, Shimmer button's sweep, can be between passes for a moment.
      expect(await pixelsChangedOver(target, { windowMs: 4000 })).toBeGreaterThan(20)
    })

    test("holds still under reduced motion", async ({ page }) => {
      await reduceMotion(page)
      const first = await openComponent(page, effect.slug)
      const target = effect.target?.(page) ?? first
      await expectPainted(target)
      expect(await pixelsChangedOver(target, { windowMs: 1500 })).toBe(0)
    })
  })
}

/** The largest colour step between neighbouring pixels along one row, from `from` to `to`. */
function largestStep(image: Pixels, y: number, from: number, to: number): number {
  let largest = 0
  for (let x = from; x < to - 1; x++) {
    largest = Math.max(largest, colourDistance(pixelAt(image, x, y), pixelAt(image, x + 1, y)))
  }
  return largest
}

/** The step a smooth gradient takes per pixel along a row: its 90th percentile. */
function typicalStep(image: Pixels, y: number, from: number, to: number): number {
  const steps: number[] = []
  for (let x = from; x < to - 1; x++) {
    steps.push(colourDistance(pixelAt(image, x, y), pixelAt(image, x + 1, y)))
  }
  const sorted = steps.toSorted((a, b) => a - b)
  return sorted[Math.floor(steps.length * 0.9)] ?? 0
}

test.describe("Rainbow button", () => {
  test("its band has no seam, whatever the button's width", async ({ page }) => {
    await openComponent(page, "rainbow-button")
    // 170px wide: not a whole number of the band's 8rem period, where a seam would show.
    const button = page.locator('[data-slot="rainbow-button"]', { hasText: "Download catalogue" })
    const { width } = (await button.boundingBox())!
    expect(width % 128).not.toBe(0)
    // Five hues over 128px step about 10-25 per pixel; a seam jumps between two
    // unrelated hues in one pixel, well over 100. Sample several frames, since the
    // seam would travel with the pan and can sit in a rounded corner for a moment.
    for (let frame = 0; frame < 5; frame++) {
      const image = await capture(button)
      // The ring is 2px; take the top row with the most colour in it, clear of the corners.
      const inset = 14
      const ringRow = [0, 1, 2].reduce((best, y) =>
        typicalStep(image, y, inset, image.width - inset) >
        typicalStep(image, best, inset, image.width - inset)
          ? y
          : best,
      )
      expect(typicalStep(image, ringRow, inset, image.width - inset)).toBeGreaterThan(4)
      expect(largestStep(image, ringRow, inset, image.width - inset)).toBeLessThan(60)
      await page.waitForTimeout(600)
    }
  })
})

test.describe("Aurora text", () => {
  test("its gradient has no seam, whatever the text's width", async ({ page }) => {
    const text = await openComponent(page, "aurora-text")
    const { width } = (await text.boundingBox())!
    expect(width % 128).not.toBe(0)
    // The gradient shows only through the glyphs; paint it across the whole box
    // so a row of it can be read without letterforms in the way.
    await text.evaluate((element) => {
      element.style.setProperty("background-clip", "border-box")
      element.style.setProperty("-webkit-background-clip", "border-box")
    })
    for (let frame = 0; frame < 4; frame++) {
      const image = await capture(text)
      const y = Math.floor(image.height / 2)
      expect(typicalStep(image, y, 0, image.width)).toBeGreaterThan(1)
      // Mixed 40% into the foreground, the hues step a few units per pixel; a seam jumps 50+.
      expect(largestStep(image, y, 0, image.width)).toBeLessThan(25)
      await page.waitForTimeout(600)
    }
  })
})

/** Distinct values, in the order first seen. */
function distinct<T>(values: T[]): T[] {
  return [...new Set(values)]
}

const fill = () =>
  getComputedStyle(
    document.querySelector('[data-slot="interactive-hover-button"] > span[aria-hidden]')!,
  ).clipPath

test.describe("Interactive hover button", () => {
  test("paints, and its fill grows out from the edge on hover", async ({ page }) => {
    const button = await openComponent(page, "interactive-hover-button")
    await expectPainted(button)
    await page.mouse.move(0, 0)
    const frames = await recordWhile(page, fill, () => button.hover())
    // Closed, then part-way through the grow for at least one frame, then fully open.
    expect(frames[0]).toContain("0%")
    expect(frames.at(-1)).toContain("150%")
    expect(distinct(frames).length).toBeGreaterThan(2)
  })

  test("fills at once under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    const button = await openComponent(page, "interactive-hover-button")
    await page.mouse.move(0, 0)
    const frames = await recordWhile(page, fill, () => button.hover())
    expect(frames.at(-1)).toContain("150%")
    expect(distinct(frames).length).toBeLessThanOrEqual(2)
  })
})

const glow = () =>
  Number(getComputedStyle(document.querySelector('[data-slot="magic-card-glow"]')!).opacity)

test.describe("Magic card", () => {
  test("paints, fades its glow in on hover and follows the pointer", async ({ page }) => {
    const card = await openComponent(page, "magic-card")
    await expectPainted(card)
    await page.mouse.move(0, 0)
    const box = (await card.boundingBox())!
    const frames = await recordWhile(page, glow, () =>
      page.mouse.move(box.x + 20, box.y + 20, { steps: 2 }),
    )
    expect(frames[0]).toBe(0)
    expect(frames.at(-1)).toBe(1)
    expect(frames.some((opacity) => opacity > 0.05 && opacity < 0.95)).toBe(true)

    const before = await capture(card)
    await page.mouse.move(box.x + box.width - 20, box.y + box.height - 20, { steps: 4 })
    const after = await capture(card)
    // The glow is a ring hugging the border; moving across the card moves where it is bright.
    expect(changedPixels(before, after)).toBeGreaterThan(50)
  })

  test("shows its glow at once under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    const card = await openComponent(page, "magic-card")
    await page.mouse.move(0, 0)
    const box = (await card.boundingBox())!
    const frames = await recordWhile(page, glow, () =>
      page.mouse.move(box.x + 20, box.y + 20, { steps: 2 }),
    )
    expect(frames.at(-1)).toBe(1)
    expect(frames.some((opacity) => opacity > 0.05 && opacity < 0.95)).toBe(false)
  })
})

const words = () => {
  const spans = Array.from(
    document.querySelectorAll<HTMLElement>('[data-slot="text-animate"] > span'),
  ).filter((span) => span.textContent?.trim())
  if (spans.length < 2) return null
  return [
    Number(getComputedStyle(spans[0]!).opacity),
    Number(getComputedStyle(spans.at(-1)!).opacity),
  ] as const
}

test.describe("Text animate", () => {
  test("paints, and rises in word by word on first paint", async ({ page }) => {
    const frames = await recordFromLoad(page, "/#/components/text-animate", words, 3000)
    await expectPainted(page.locator('[data-slot="text-animate"]').first())
    // The last word starts hidden, and the first word is in well before the last.
    expect(frames[0]![1]).toBeLessThan(0.5)
    expect(frames.some(([first, last]) => first - last > 0.4)).toBe(true)
    expect(frames.at(-1)).toEqual([1, 1])
  })

  test("is in place from its first frame under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    const frames = await recordFromLoad(page, "/#/components/text-animate", words, 1500)
    expect(frames.length).toBeGreaterThan(0)
    expect(frames.every(([first, last]) => first === 1 && last === 1)).toBe(true)
  })
})

const shown = () => document.querySelector('[data-slot="number-ticker-value"]')?.textContent ?? null

test.describe("Number ticker", () => {
  test("paints, and counts up through the numbers between", async ({ page }) => {
    const frames = await recordFromLoad(page, "/#/components/number-ticker", shown, 4000)
    await expectPainted(page.locator('[data-slot="number-ticker"]').first())
    expect(frames[0]).toBe("0")
    expect(frames.at(-1)).toBe("2,847")
    // Several in-between values, rising.
    const values = distinct(frames).map((text) => Number(text.replaceAll(",", "")))
    expect(values.length).toBeGreaterThan(5)
    expect(values).toEqual(values.toSorted((a, b) => a - b))
  })

  test("shows the final number at once under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    const frames = await recordFromLoad(page, "/#/components/number-ticker", shown, 1500)
    expect(frames.at(-1)).toBe("2,847")
    // Nothing between the start and the end.
    expect(distinct(frames).filter((text) => text !== "0" && text !== "2,847")).toEqual([])
  })
})

const reveal = () => {
  const graphemes = Array.from(
    document.querySelectorAll<HTMLElement>(
      '[data-slot="streaming-text"] > span[aria-hidden] > span',
    ),
  )
  const opacities = graphemes.map((grapheme) => Number(getComputedStyle(grapheme).opacity))
  return {
    total: graphemes.length,
    shown: opacities.filter((opacity) => opacity >= 0.99).length,
    fading: opacities.filter((opacity) => opacity > 0.01 && opacity < 0.99).length,
  }
}

test.describe("Streaming text", () => {
  test("paints, and fades each grapheme in as the text arrives", async ({ page }) => {
    const frames = await recordFromLoad(page, "/#/components/streaming-text", reveal, 5000)
    await expectPainted(page.locator('[data-slot="streaming-text"]').first())
    expect(frames.some((frame) => frame.fading > 0)).toBe(true)
    // The demo's whole sentence ends up fully shown.
    const last = frames.at(-1)!
    expect(last.total).toBeGreaterThan(90)
    expect(last.shown).toBe(last.total)
  })

  test("shows each grapheme without a fade under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    const frames = await recordFromLoad(page, "/#/components/streaming-text", reveal, 5000)
    expect(frames.some((frame) => frame.fading > 0)).toBe(false)
    const last = frames.at(-1)!
    expect(last.total).toBeGreaterThan(90)
    expect(last.shown).toBe(last.total)
  })
})

/**
 * Reads a number off the page twice, `intervalMs` apart, and returns the
 * change. A loop can wrap between the two reads, which shows as a jump of
 * a whole period; such a pair is read again.
 */
async function drift(
  page: Page,
  read: (arg: never) => number,
  arg: unknown,
  { intervalMs = 400, wrap = 100 } = {},
) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const before = await page.evaluate(read as (arg: unknown) => number, arg)
    await page.waitForTimeout(intervalMs)
    const change = (await page.evaluate(read as (arg: unknown) => number, arg)) - before
    if (Math.abs(change) < wrap) return change
  }
  throw new Error("The value jumped by a whole period on every read")
}

/** Where the first item of one of the page's marquees is, along one axis. */
function marqueeEdge([index, axis]: readonly [number, "x" | "y"]): number {
  const marquee = document.querySelectorAll('[data-slot="marquee"]')[index]!
  return marquee.firstElementChild!.firstElementChild!.getBoundingClientRect()[axis]
}

/** How far round its path one of the page's border beams is, as a percentage. */
function beamDistance(index: number): number {
  const beam = document.querySelectorAll('[data-slot="border-beam"]')[index]!
  return Number.parseFloat(getComputedStyle(beam).offsetDistance)
}

/** How far an effect's gradient has panned, read off the element or its `::before`. */
function panPosition([slot, pseudo]: readonly [string, string | null]): number {
  const element = document.querySelector(`[data-slot="${slot}"]`)!
  return Number.parseFloat(getComputedStyle(element, pseudo).backgroundPositionX)
}

/** Where Interactive hover button's fill grows from. */
function fillOrigin(): string {
  return getComputedStyle(
    document.querySelector('[data-slot="interactive-hover-button"] > span[aria-hidden]')!,
  ).clipPath
}

/** What selecting the whole paragraph around the first `slot` copies. */
function selectedText(slot: string): string {
  const block = document.querySelector(`[data-slot="${slot}"]`)!.closest("p")!
  getSelection()!.selectAllChildren(block)
  return getSelection()!.toString().trim()
}

test.describe("Marquee travel", () => {
  // The demo's marquees, in order: pausing on hover, reversed, right to left, vertical.
  test("runs toward the inline start, the other way reversed or right to left, and upward when vertical", async ({
    page,
  }) => {
    await openComponent(page, "marquee")
    await page.mouse.move(0, 0)
    expect(await drift(page, marqueeEdge, [0, "x"] as const)).toBeLessThan(-1)
    expect(await drift(page, marqueeEdge, [1, "x"] as const)).toBeGreaterThan(1)
    expect(await drift(page, marqueeEdge, [2, "x"] as const)).toBeGreaterThan(1)
    expect(await drift(page, marqueeEdge, [3, "y"] as const)).toBeLessThan(-1)
  })

  test("pauses while the pointer is over it, and runs on when it leaves", async ({ page }) => {
    const marquee = await openComponent(page, "marquee")
    await marquee.hover()
    expect(Math.abs(await drift(page, marqueeEdge, [0, "x"] as const))).toBeLessThan(0.5)
    await page.mouse.move(0, 0)
    expect(await drift(page, marqueeEdge, [0, "x"] as const)).toBeLessThan(-1)
  })
})

test.describe("Border beam travel", () => {
  test("laps the border one way, and the other way reversed", async ({ page }) => {
    await openComponent(page, "border-beam")
    expect(await drift(page, beamDistance, 0, { wrap: 50 })).toBeGreaterThan(0)
    expect(await drift(page, beamDistance, 1, { wrap: 50 })).toBeLessThan(0)
  })
})

test.describe("Pan direction under right to left", () => {
  const cases = [
    { name: "Rainbow button", slug: "rainbow-button", pseudo: "::before" },
    { name: "Shimmer button", slug: "shimmer-button", pseudo: "::before" },
    { name: "Aurora text", slug: "aurora-text", pseudo: null },
  ]
  for (const effect of cases) {
    test(`${effect.name} pans toward the inline start, flipping under RTL`, async ({ page }) => {
      await openComponent(page, effect.slug)
      const pan = [effect.slug, effect.pseudo] as const
      expect(await drift(page, panPosition, pan, { wrap: 60 })).toBeLessThan(0)
      await page.evaluate(
        (slug) =>
          document
            .querySelector(`[data-slot="${slug}"]`)!
            .parentElement!.setAttribute("dir", "rtl"),
        effect.slug,
      )
      expect(await drift(page, panPosition, pan, { wrap: 60 })).toBeGreaterThan(0)
    })
  }

  test("Interactive hover button grows its fill from the inline start edge, flipping under RTL", async ({
    page,
  }) => {
    const button = await openComponent(page, "interactive-hover-button")
    expect(await page.evaluate(fillOrigin)).toContain("at 0% 50%")
    await button.evaluate((element) => element.parentElement!.setAttribute("dir", "rtl"))
    await expect.poll(() => page.evaluate(fillOrigin)).toContain("at 100% 50%")
  })
})

/** A capture of the card at rest, then with keyboard focus on the button inside it. */
async function focusGlow(page: Page, card: Locator, button: string) {
  await page.mouse.move(0, 0)
  const resting = await capture(card)
  await page.getByRole("button", { name: button }).focus()
  const ring = card.locator('[data-slot="magic-card-glow"]')
  await expect.poll(() => ring.evaluate((element) => getComputedStyle(element).opacity)).toBe("1")
  return { resting, focused: await capture(card) }
}

/** How many pixels changed in a band a few pixels wide along the card's inline start edge. */
function changedAtStartEdge(resting: Pixels, focused: Pixels) {
  let changed = 0
  for (let y = 0; y < resting.height; y++) {
    for (let x = 0; x < 4; x++) {
      if (colourDistance(pixelAt(resting, x, y), pixelAt(focused, x, y)) > 6) changed++
    }
  }
  return changed
}

test.describe("Magic card glow", () => {
  test("is a ring sized in proportion to each card while the pointer tracks it", async ({
    page,
  }) => {
    await openComponent(page, "magic-card")
    const shares = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-slot="magic-card"]'), (host) => {
        const image = getComputedStyle(
          host.querySelector('[data-slot="magic-card-glow"]')!,
        ).backgroundImage
        return Number.parseFloat(/radial-gradient\(([\d.]+)px/.exec(image)![1]!) / host.offsetWidth
      }),
    )
    expect(shares).toHaveLength(2)
    for (const share of shares) expect(share).toBeCloseTo(0.4, 1)
  })

  for (const [which, index, button] of [
    ["narrow", 0, "View proof"],
    ["wide", 1, "Request a proof"],
  ] as const) {
    test(`lights the border all round on keyboard focus, on the ${which} card`, async ({
      page,
    }) => {
      await openComponent(page, "magic-card")
      const card = page.locator('[data-slot="magic-card"]').nth(index)
      const { resting, focused } = await focusGlow(page, card, button)
      // Lit along the border, the side edges included, untouched at the card's centre.
      const centre = [Math.floor(resting.width / 2), Math.floor(resting.height / 2)] as const
      expect(pixelAt(focused, ...centre)).toEqual(pixelAt(resting, ...centre))
      expect(changedPixels(resting, focused)).toBeGreaterThan(50)
      expect(changedAtStartEdge(resting, focused)).toBeGreaterThan(resting.height)
    })
  }
})

test.describe("Text a reader selects", () => {
  test("Number ticker copies its number once, not again from the assistive-tech copy", async ({
    page,
  }) => {
    await openComponent(page, "number-ticker")
    await expect.poll(() => page.evaluate(selectedText, "number-ticker")).toBe("2,847")
  })

  test("Streaming text copies its sentence once, laid out as ordinary inline text", async ({
    page,
  }) => {
    await openComponent(page, "streaming-text")
    const sentence =
      "Hokusai keeps every surface a token away from the next preset, so a new brand never means a rewrite."
    await expect.poll(() => page.evaluate(selectedText, "streaming-text")).toBe(sentence)
    // Each grapheme is inline, not inline-block, so the sentence shapes and wraps as text does.
    const displays = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll('[data-slot="streaming-text"] > span[aria-hidden] > span'),
        (grapheme) => getComputedStyle(grapheme).display,
      ),
    )
    expect(new Set(displays)).toEqual(new Set(["inline"]))
  })
})

test.describe("Disabled effect buttons", () => {
  for (const slug of ["shimmer-button", "rainbow-button"]) {
    test(`${slug} shows no band when disabled`, async ({ page }) => {
      await openComponent(page, slug)
      const disabled = page.locator(`[data-slot="${slug}"]`, { hasText: "Sold out" })
      await expect(disabled).toBeDisabled()
      expect(
        await disabled.evaluate((element) => getComputedStyle(element, "::before").display),
      ).toBe("none")
      expect(await pixelsChangedOver(disabled, { windowMs: 1500 })).toBe(0)
    })
  }
})
