import { inflateSync } from "node:zlib"

import { expect, type Locator, type Page } from "@playwright/test"

/** A decoded screenshot: RGBA bytes, row by row. */
export interface Pixels {
  width: number
  height: number
  data: Uint8Array
}

export interface ShowcaseOptions {
  preset?: "sumi" | "ember" | "ledger"
  mode?: "light" | "dark"
}

/**
 * Opens a component's own showcase page, `#/components/<slug>`, and waits
 * for its first `[data-slot="<slot>"]` to render. The preset and mode go in
 * the query string, before the hash, which is where the showcase reads them.
 */
export async function openComponent(
  page: Page,
  slug: string,
  options: ShowcaseOptions & { slot?: string } = {},
): Promise<Locator> {
  const query = new URLSearchParams()
  if (options.preset) query.set("preset", options.preset)
  if (options.mode) query.set("mode", options.mode)
  const search = query.size > 0 ? `?${query}` : ""
  await page.goto(`/${search}#/components/${slug}`)
  const first = page.locator(`[data-slot="${options.slot ?? slug}"]`).first()
  await expect(first).toBeVisible()
  return first
}

/** Emulates `prefers-reduced-motion: reduce`, as a reader's OS setting would. */
export async function reduceMotion(page: Page): Promise<void> {
  await page.emulateMedia({ reducedMotion: "reduce" })
}

const PNG_CHANNELS: Record<number, number> = { 0: 1, 2: 3, 4: 2, 6: 4 }

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  if (pa <= pb && pa <= pc) return a
  return pb <= pc ? b : c
}

/** Decodes an 8-bit, non-interlaced PNG, which is what Playwright's screenshots are. */
export function decodePng(png: Buffer): Pixels {
  let offset = 8
  let width = 0
  let height = 0
  let channels = 4
  const chunks: Buffer[] = []
  while (offset < png.length) {
    const length = png.readUInt32BE(offset)
    const type = png.toString("ascii", offset + 4, offset + 8)
    const body = png.subarray(offset + 8, offset + 8 + length)
    if (type === "IHDR") {
      width = body.readUInt32BE(0)
      height = body.readUInt32BE(4)
      const bitDepth = body[8]
      const colourType = body[9]!
      if (bitDepth !== 8 || body[12] !== 0 || PNG_CHANNELS[colourType] === undefined) {
        throw new Error(`Unsupported PNG: bit depth ${bitDepth}, colour type ${colourType}`)
      }
      channels = PNG_CHANNELS[colourType]!
    } else if (type === "IDAT") {
      chunks.push(body)
    } else if (type === "IEND") {
      break
    }
    offset += 12 + length
  }
  const raw = inflateSync(Buffer.concat(chunks))
  const stride = width * channels
  const rows = new Uint8Array(height * stride)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    const source = y * (stride + 1) + 1
    const target = y * stride
    for (let x = 0; x < stride; x++) {
      const value = raw[source + x]!
      const left = x >= channels ? rows[target + x - channels]! : 0
      const up = y > 0 ? rows[target + x - stride]! : 0
      const upLeft = y > 0 && x >= channels ? rows[target + x - stride - channels]! : 0
      const predicted =
        filter === 1
          ? left
          : filter === 2
            ? up
            : filter === 3
              ? (left + up) >> 1
              : filter === 4
                ? paeth(left, up, upLeft)
                : 0
      rows[target + x] = (value + predicted) & 0xff
    }
  }
  const data = new Uint8Array(width * height * 4)
  for (let index = 0; index < width * height; index++) {
    const from = index * channels
    const grey = channels <= 2
    data[index * 4] = rows[from]!
    data[index * 4 + 1] = grey ? rows[from]! : rows[from + 1]!
    data[index * 4 + 2] = grey ? rows[from]! : rows[from + 2]!
    data[index * 4 + 3] = channels === 4 ? rows[from + 3]! : channels === 2 ? rows[from + 1]! : 255
  }
  return { width, height, data }
}

/** A screenshot of just this element, decoded. Animations keep running while it is taken. */
export async function capture(locator: Locator): Promise<Pixels> {
  return decodePng(await locator.screenshot({ animations: "allow", caret: "hide" }))
}

/** The RGB of one pixel. */
export function pixelAt(image: Pixels, x: number, y: number): [number, number, number] {
  const index = (y * image.width + x) * 4
  return [image.data[index]!, image.data[index + 1]!, image.data[index + 2]!]
}

/** The summed per-channel difference of two colours, 0 to 765. */
export function colourDistance(a: readonly number[], b: readonly number[]): number {
  return Math.abs(a[0]! - b[0]!) + Math.abs(a[1]! - b[1]!) + Math.abs(a[2]! - b[2]!)
}

/** How many pixels differ by more than `tolerance` (summed RGB) between two same-sized images. */
export function changedPixels(a: Pixels, b: Pixels, tolerance = 6): number {
  if (a.width !== b.width || a.height !== b.height) return a.width * a.height
  let changed = 0
  for (let index = 0; index < a.width * a.height; index++) {
    const at = index * 4
    const distance =
      Math.abs(a.data[at]! - b.data[at]!) +
      Math.abs(a.data[at + 1]! - b.data[at + 1]!) +
      Math.abs(a.data[at + 2]! - b.data[at + 2]!)
    if (distance > tolerance) changed++
  }
  return changed
}

/** How many distinct colours an image holds, so a blank or single-fill capture reads as 1. */
export function distinctColours(image: Pixels): number {
  const seen = new Set<number>()
  for (let index = 0; index < image.width * image.height; index++) {
    const at = index * 4
    seen.add((image.data[at]! << 16) | (image.data[at + 1]! << 8) | image.data[at + 2]!)
  }
  return seen.size
}

/** Asserts the element has a real box on screen and paints more than one flat colour. */
export async function expectPainted(locator: Locator): Promise<Pixels> {
  const box = await locator.boundingBox()
  expect(box?.width ?? 0).toBeGreaterThan(0)
  expect(box?.height ?? 0).toBeGreaterThan(0)
  const image = await capture(locator)
  expect(distinctColours(image)).toBeGreaterThan(1)
  return image
}

/**
 * Takes a capture every `intervalMs` for up to `windowMs`, and resolves to
 * the largest number of pixels that changed between the first capture and
 * any later one. Stops early once more than `enough` pixels have changed.
 */
export async function pixelsChangedOver(
  locator: Locator,
  { intervalMs = 250, windowMs = 2000, enough = 20 } = {},
): Promise<number> {
  const first = await capture(locator)
  let most = 0
  const deadline = Date.now() + windowMs
  while (Date.now() < deadline) {
    await locator.page().waitForTimeout(intervalMs)
    most = Math.max(most, changedPixels(first, await capture(locator)))
    if (most > enough) break
  }
  return most
}

/** Whether two captures of the element `intervalMs` apart differ by more than `enough` pixels. */
export async function framesDiffer(locator: Locator, intervalMs = 400, enough = 20) {
  const first = await capture(locator)
  await locator.page().waitForTimeout(intervalMs)
  return changedPixels(first, await capture(locator)) > enough
}

/**
 * Runs `read` in the page on every animation frame for `durationMs`,
 * starting from before the page's own scripts on its next navigation, and
 * returns what it read (skipping frames where it returned null or
 * undefined). For effects that run once on first paint, so the run-in is
 * seen from its very first frame. `read` runs in the browser: it can use
 * only DOM globals, nothing from this file's scope.
 */
export async function recordFromLoad<T>(
  page: Page,
  path: string,
  read: () => T | null | undefined,
  durationMs: number,
): Promise<T[]> {
  await page.addInitScript({
    content: `(() => {
      const read = ${read.toString()};
      const frames = [];
      window.hokusaiFrames = frames;
      const start = performance.now();
      const loop = () => {
        try {
          const value = read();
          if (value !== null && value !== undefined) frames.push(value);
        } catch {}
        if (performance.now() - start < ${durationMs}) requestAnimationFrame(loop);
        else window.hokusaiFramesDone = true;
      };
      requestAnimationFrame(loop);
    })()`,
  })
  await page.goto(path)
  await page.waitForFunction(() => "hokusaiFramesDone" in window, undefined, {
    timeout: durationMs + 10_000,
  })
  return page.evaluate(() => (window as unknown as { hokusaiFrames: T[] }).hokusaiFrames)
}

/**
 * Runs `read` in the page on every animation frame for `durationMs` while
 * `act` runs from the test (a hover, a pointer move), and returns what it
 * read, so a transition the action starts is seen frame by frame.
 */
export async function recordWhile<T>(
  page: Page,
  read: () => T,
  act: () => Promise<void>,
  durationMs = 800,
): Promise<T[]> {
  const frames = page.evaluate(
    ([source, duration]) =>
      new Promise<unknown[]>((resolve) => {
        // oxlint-disable-next-line typescript/no-implied-eval -- The reader is a serialised function from the test.
        const readFrame = new Function(`return (${source})()`) as () => unknown
        const seen: unknown[] = []
        const start = performance.now()
        const loop = () => {
          seen.push(readFrame())
          if (performance.now() - start < duration) requestAnimationFrame(loop)
          else resolve(seen)
        }
        requestAnimationFrame(loop)
      }),
    [read.toString(), durationMs] as const,
  )
  // Let the recorder take its first frame before the action starts.
  await page.waitForTimeout(50)
  await act()
  return (await frames) as T[]
}
