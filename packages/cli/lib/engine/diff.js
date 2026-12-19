/**
 * Line diffs for the install engine: a Myers diff, the unified diff a person reads before a
 * changed file is touched, and the three-way merge an update makes of a file the person edited.
 * No dependency: the engine must run where git does not.
 */

/**
 * Splits text into lines, each keeping its line break, so joining them gives the text back.
 * @param {string} text
 */
export function lines(text) {
  return text.match(/[^\n]*\n|[^\n]+$/g) ?? []
}

/**
 * The longest common subsequence of two line arrays as matched index pairs, by Myers' O(ND)
 * algorithm after trimming the common prefix and suffix.
 * @param {string[]} a
 * @param {string[]} b
 * @returns {[number, number][]}
 */
export function matches(a, b) {
  /** @type {[number, number][]} */
  const head = []
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) {
    head.push([start, start])
    start++
  }
  let endA = a.length
  let endB = b.length
  /** @type {[number, number][]} */
  const tail = []
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--
    endB--
    tail.unshift([endA, endB])
  }
  const n = endA - start
  const m = endB - start
  const middle = myers(n, m, (i, j) => a[start + i] === b[start + j]).map(
    ([i, j]) => /** @type {[number, number]} */ ([start + i, start + j]),
  )
  return [...head, ...middle, ...tail]
}

/**
 * Myers' greedy diff, returning the matched pairs of a shortest edit script.
 * @param {number} n
 * @param {number} m
 * @param {(i: number, j: number) => boolean} equal
 * @returns {[number, number][]}
 */
function myers(n, m, equal) {
  if (n === 0 || m === 0) return []
  const max = n + m
  const offset = max
  let v = new Int32Array(2 * max + 2)
  /** @type {Int32Array[]} */
  const trace = []
  let found = -1
  for (let d = 0; d <= max && found < 0; d++) {
    trace.push(v.slice())
    for (let k = -d; k <= d; k += 2) {
      let x =
        k === -d || (k !== d && (v[offset + k - 1] ?? 0) < (v[offset + k + 1] ?? 0))
          ? (v[offset + k + 1] ?? 0)
          : (v[offset + k - 1] ?? 0) + 1
      let y = x - k
      while (x < n && y < m && equal(x, y)) {
        x++
        y++
      }
      v[offset + k] = x
      if (x >= n && y >= m) {
        found = d
        break
      }
    }
  }
  /** @type {[number, number][]} */
  const pairs = []
  let x = n
  let y = m
  for (let d = found; d > 0; d--) {
    const previous = /** @type {Int32Array} */ (trace[d])
    const k = x - y
    const down =
      k === -d || (k !== d && (previous[offset + k - 1] ?? 0) < (previous[offset + k + 1] ?? 0))
    const prevK = down ? k + 1 : k - 1
    const prevX = previous[offset + prevK] ?? 0
    const prevY = prevX - prevK
    while (x > prevX && y > prevY) {
      x--
      y--
      pairs.push([x, y])
    }
    x = prevX
    y = prevY
  }
  while (x > 0 && y > 0) {
    x--
    y--
    pairs.push([x, y])
  }
  return pairs.toReversed()
}

/**
 * A unified diff of two texts, with three lines of context; empty when they are equal.
 * @param {string} before
 * @param {string} after
 * @param {string} file
 */
export function unifiedDiff(before, after, file, context = 3) {
  if (before === after) return ""
  const a = lines(before)
  const b = lines(after)
  const pairs = matches(a, b)
  /** @type {{ kind: " " | "-" | "+", text: string, ai: number, bi: number }[]} */
  const ops = []
  let i = 0
  let j = 0
  for (const [mi, mj] of [...pairs, /** @type {[number, number]} */ ([a.length, b.length])]) {
    while (i < mi) ops.push({ kind: "-", text: a[i] ?? "", ai: i++, bi: j })
    while (j < mj) ops.push({ kind: "+", text: b[j] ?? "", ai: i, bi: j++ })
    if (mi < a.length) ops.push({ kind: " ", text: a[i] ?? "", ai: i++, bi: j++ })
  }
  const out = [`--- a/${file}\n`, `+++ b/${file}\n`]
  for (let index = 0; index < ops.length;) {
    if (ops[index]?.kind === " ") {
      index++
      continue
    }
    const from = Math.max(0, index - context)
    let to = index
    for (let last = index; to < ops.length; to++) {
      if (ops[to]?.kind !== " ") last = to
      else if (to - last > context * 2) break
    }
    let end = to
    while (end > index && ops[end - 1]?.kind === " ") end--
    end = Math.min(ops.length, end + context)
    const hunk = ops.slice(from, end)
    const aStart = hunk[0]?.ai ?? 0
    const bStart = hunk[0]?.bi ?? 0
    const aCount = hunk.filter((op) => op.kind !== "+").length
    const bCount = hunk.filter((op) => op.kind !== "-").length
    out.push(`@@ -${aStart + 1},${aCount} +${bStart + 1},${bCount} @@\n`)
    for (const op of hunk) {
      out.push(
        `${op.kind}${op.text}${op.text.endsWith("\n") ? "" : "\n\\ No newline at end of file\n"}`,
      )
    }
    index = end
  }
  return out.join("")
}

/**
 * Whether two line lists are equal.
 * @param {string[]} x
 * @param {string[]} y
 */
const same = (x, y) => x.length === y.length && x.every((line, index) => line === y[index])

/**
 * Lines with a line break at the end, for a conflict block.
 * @param {string[]} chunk
 */
const ensureBreak = (chunk) =>
  chunk.length && !chunk[chunk.length - 1]?.endsWith("\n")
    ? [...chunk.slice(0, -1), `${chunk[chunk.length - 1]}\n`]
    : chunk

/**
 * Three-way merge of text: the changes from `base` to `ours` and from `base` to `theirs`, both
 * kept. Where both changed the same lines differently, the result holds git-style conflict
 * markers and `conflicts` counts them.
 * @param {string} base
 * @param {string} ours
 * @param {string} theirs
 * @param {{ ours?: string, theirs?: string }} [labels]
 */
export function merge3(base, ours, theirs, labels = {}) {
  if (ours === theirs) return { text: ours, conflicts: 0 }
  if (base === ours) return { text: theirs, conflicts: 0 }
  if (base === theirs) return { text: ours, conflicts: 0 }
  const o = lines(base)
  const a = lines(ours)
  const b = lines(theirs)
  const toA = new Int32Array(o.length).fill(-1)
  const toB = new Int32Array(o.length).fill(-1)
  for (const [i, j] of matches(o, a)) toA[i] = j
  for (const [i, j] of matches(o, b)) toB[i] = j
  /** @type {string[]} */
  const out = []
  let conflicts = 0
  let io = 0
  let ia = 0
  let ib = 0
  for (;;) {
    while (io < o.length && toA[io] === ia && toB[io] === ib) {
      out.push(o[io] ?? "")
      io++
      ia++
      ib++
    }
    if (io >= o.length && ia >= a.length && ib >= b.length) break
    let k = io
    while (k < o.length && !((toA[k] ?? -1) >= ia && (toB[k] ?? -1) >= ib)) k++
    const endA = k < o.length ? (toA[k] ?? a.length) : a.length
    const endB = k < o.length ? (toB[k] ?? b.length) : b.length
    const chunkO = o.slice(io, k)
    const chunkA = a.slice(ia, endA)
    const chunkB = b.slice(ib, endB)
    if (same(chunkA, chunkO)) out.push(...chunkB)
    else if (same(chunkB, chunkO) || same(chunkA, chunkB)) out.push(...chunkA)
    else {
      conflicts++
      out.push(
        `<<<<<<< ${labels.ours ?? "yours"}\n`,
        ...ensureBreak(chunkA),
        `||||||| base\n`,
        ...ensureBreak(chunkO),
        "=======\n",
        ...ensureBreak(chunkB),
        `>>>>>>> ${labels.theirs ?? "hokusai"}\n`,
      )
    }
    io = k
    ia = endA
    ib = endB
  }
  return { text: out.join(""), conflicts }
}
