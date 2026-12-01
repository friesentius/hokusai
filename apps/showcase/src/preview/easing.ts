/** One coordinate of a CSS cubic-bezier at parameter t (end points fixed at 0 and 1). */
function bezierAt(t: number, p1: number, p2: number): number {
  return 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3
}

/** Points (x = time, y = progress) along a CSS easing function, for drawing it. */
export function easingPoints(value: string, samples = 48): Array<[number, number]> {
  const easing = value.trim()
  const keywords: Record<string, string> = {
    ease: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    "ease-in": "cubic-bezier(0.42, 0, 1, 1)",
    "ease-out": "cubic-bezier(0, 0, 0.58, 1)",
    "ease-in-out": "cubic-bezier(0.42, 0, 0.58, 1)",
  }
  if (easing === "linear")
    return [
      [0, 0],
      [1, 1],
    ]
  const bezier = /^cubic-bezier\(([^)]+)\)$/.exec(keywords[easing] ?? easing)
  if (bezier?.[1]) {
    const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = bezier[1].split(",").map(Number)
    return Array.from({ length: samples + 1 }, (_, index) => {
      const t = index / samples
      return [bezierAt(t, x1, x2), bezierAt(t, y1, y2)]
    })
  }
  const linear = /^linear\((.+)\)$/s.exec(easing)
  if (linear?.[1]) {
    const stops = linear[1].split(",").map((stop) => stop.trim().split(/\s+/))
    return stops.map(([output = "0", input], index) => [
      input ? Number.parseFloat(input) / 100 : index / Math.max(1, stops.length - 1),
      Number(output),
    ])
  }
  return [
    [0, 0],
    [1, 1],
  ]
}
