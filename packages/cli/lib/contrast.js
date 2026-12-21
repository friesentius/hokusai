/**
 * How far apart a palette's colours are, as WCAG 2 measures it: the pairs a release lists (text
 * on its fill, and the parts of a control found by colour alone) against the ratio each needs.
 *
 * Plain JavaScript with no imports, like ./config.js: it reads the colours a token value can
 * hold as a literal (oklch(), oklab(), rgb(), hsl(), hex, white, black and transparent) and
 * measures them as the browser paints them, a translucent colour over its fill. A value it cannot
 * read as a literal colour, such as a var() or a color-mix(), is not measured.
 */

/** @typedef {{ r: number, g: number, b: number, alpha: number }} Rgb sRGB, gamma-encoded, 0 to 1. */

/** What text on its fill needs (WCAG 1.4.3, AA). */
export const TEXT_CONTRAST = 4.5
/** What a part found by its colour alone needs against what is around it (WCAG 1.4.11). */
export const UI_CONTRAST = 3

/** @param {number} value @param {number} low @param {number} high */
const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

/**
 * One number of a colour function, `none` as 0; `percent` is what 100% stands for.
 * @param {string} text
 * @param {number} percent
 */
function number(text, percent) {
  if (text === "none") return 0
  const match = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|deg)?$/i.exec(text)
  if (!match) return undefined
  const value = Number(match[1])
  return match[2] === "%" ? (value / 100) * percent : value
}

/**
 * The arguments of a colour function, and its alpha.
 * @param {string} inner
 */
function argumentsOf(inner) {
  const [main = "", alpha, ...rest] = inner.split("/")
  if (rest.length) return undefined
  const parts = main.includes(",")
    ? main.split(",").map((each) => each.trim())
    : main.trim().split(/\s+/)
  // Legacy comma syntax carries alpha as a fourth argument.
  if (alpha === undefined && parts.length === 4)
    return { parts: parts.slice(0, 3), alpha: parts[3] }
  return { parts, alpha: alpha?.trim() }
}

/** @param {number} value sRGB, linear */
const encode = (value) => {
  const abs = Math.abs(value)
  return abs > 0.0031308
    ? (Math.sign(value) || 1) * (1.055 * abs ** (1 / 2.4) - 0.055)
    : value * 12.92
}

/** @param {number} value sRGB, gamma-encoded */
const decode = (value) => {
  const abs = Math.abs(value)
  return abs <= 0.04045 ? value / 12.92 : (Math.sign(value) || 1) * ((abs + 0.055) / 1.055) ** 2.4
}

/**
 * An OKLab colour in sRGB.
 * @param {number} l @param {number} a @param {number} b @param {number} alpha
 * @returns {Rgb}
 */
function fromOklab(l, a, b, alpha) {
  const lms = [
    (l + 0.3963377773761749 * a + 0.2158037573099136 * b) ** 3,
    (l - 0.1055613458156586 * a - 0.0638541728258133 * b) ** 3,
    (l - 0.0894841775298119 * a - 1.2914855480194092 * b) ** 3,
  ]
  const [x = 0, y = 0, z = 0] = lms
  return {
    r: encode(4.0767416360759583 * x - 3.3077115392580629 * y + 0.2309699031821043 * z),
    g: encode(-1.2684379732850315 * x + 2.6097573492876882 * y - 0.341319376002657 * z),
    b: encode(-0.0041960761386756 * x - 0.7034186179359362 * y + 1.7076146940746117 * z),
    alpha,
  }
}

/**
 * An HSL colour in sRGB.
 * @param {number} h degrees @param {number} s 0 to 1 @param {number} l 0 to 1 @param {number} alpha
 * @returns {Rgb}
 */
function fromHsl(h, s, l, alpha) {
  const hue = (((h % 360) + 360) % 360) / 30
  const chroma = s * Math.min(l, 1 - l)
  const channel = (/** @type {number} */ n) => {
    const k = (n + hue) % 12
    return l - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return { r: channel(0), g: channel(8), b: channel(4), alpha }
}

/**
 * A token value as a colour, or undefined when it is not a literal colour this reads.
 * @param {string} value
 * @returns {Rgb | undefined}
 */
export function parseColor(value) {
  const text = value.trim().toLowerCase()
  if (text === "white") return { r: 1, g: 1, b: 1, alpha: 1 }
  if (text === "black") return { r: 0, g: 0, b: 0, alpha: 1 }
  if (text === "transparent") return { r: 0, g: 0, b: 0, alpha: 0 }
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text)?.[1]
  if (hex) {
    const digits = hex.length <= 4 ? [...hex].map((digit) => digit + digit) : hex.match(/../g)
    const [r = 0, g = 0, b = 0, a = 255] = (digits ?? []).map((pair) => parseInt(pair, 16))
    return { r: r / 255, g: g / 255, b: b / 255, alpha: a / 255 }
  }
  const call = /^(rgba?|hsla?|oklch|oklab)\((.*)\)$/s.exec(text)
  if (!call) return undefined
  const [, name = "", inner = ""] = call
  const args = argumentsOf(inner)
  if (!args || args.parts.length !== 3) return undefined
  const alpha = args.alpha === undefined ? 1 : number(args.alpha, 1)
  if (alpha === undefined) return undefined
  const opacity = clamp(alpha, 0, 1)
  if (name.startsWith("rgb")) {
    const [r, g, b] = args.parts.map((part) => number(part, 255))
    if (r === undefined || g === undefined || b === undefined) return undefined
    return {
      r: clamp(r, 0, 255) / 255,
      g: clamp(g, 0, 255) / 255,
      b: clamp(b, 0, 255) / 255,
      alpha: opacity,
    }
  }
  if (name.startsWith("hsl")) {
    const [h, s, l] = [
      number(args.parts[0] ?? "", 1),
      ...args.parts.slice(1).map((part) => number(part, 100)),
    ]
    if (h === undefined || s === undefined || l === undefined) return undefined
    return fromHsl(h, clamp(s, 0, 100) / 100, clamp(l, 0, 100) / 100, opacity)
  }
  const [l, x, y] = [
    number(args.parts[0] ?? "", 1),
    ...args.parts.slice(1).map((part) => number(part, 0.4)),
  ]
  if (l === undefined || x === undefined || y === undefined) return undefined
  if (name === "oklab") return fromOklab(l, x, y, opacity)
  const hue = (y * Math.PI) / 180
  return fromOklab(l, x * Math.cos(hue), x * Math.sin(hue), opacity)
}

/**
 * A colour painted over an opaque one, as the browser composites it.
 * @param {Rgb} top
 * @param {Rgb} base
 * @returns {Rgb}
 */
function over(top, base) {
  const mix = (/** @type {number} */ a, /** @type {number} */ b) =>
    a * top.alpha + b * (1 - top.alpha)
  return { r: mix(top.r, base.r), g: mix(top.g, base.g), b: mix(top.b, base.b), alpha: 1 }
}

/** @param {Rgb} color */
const luminance = (color) =>
  0.2126 * decode(color.r) + 0.7152 * decode(color.g) + 0.0722 * decode(color.b)

/**
 * The WCAG 2 contrast ratio of a colour on a fill, the colour composited over it first; undefined
 * where either is not a literal colour, or the fill is translucent, so what shows through it is
 * not known.
 * @param {string} foreground
 * @param {string} fill
 */
export function contrastRatio(foreground, fill) {
  const top = parseColor(foreground)
  const base = parseColor(fill)
  if (!top || !base || base.alpha < 1) return undefined
  const a = luminance(over(top, base))
  const b = luminance(base)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/**
 * The pairs of a palette that fall short of the ratio they need: text pairs 4.5:1, the others
 * 3:1. A pair with a value that is not a literal colour is not measured.
 * @param {Record<string, string>} palette Token values by name, without the leading `--`.
 * @param {{ text: readonly (readonly [string, string])[], ui: readonly (readonly [string, string])[] }} pairs
 * @returns {{ foreground: string, background: string, ratio: number, needed: number }[]}
 */
export function contrastShortfalls(palette, pairs) {
  /** @type {{ foreground: string, background: string, ratio: number, needed: number }[]} */
  const out = []
  for (const [list, needed] of /** @type {const} */ ([
    [pairs.text, TEXT_CONTRAST],
    [pairs.ui, UI_CONTRAST],
  ])) {
    for (const [foreground, background] of list) {
      const a = palette[foreground]
      const b = palette[background]
      if (a === undefined || b === undefined) continue
      const ratio = contrastRatio(a, b)
      if (ratio !== undefined && ratio < needed) out.push({ foreground, background, ratio, needed })
    }
  }
  return out
}
