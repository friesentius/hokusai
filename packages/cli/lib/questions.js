/**
 * The terminal setup: a few questions for a person setting a project up at a terminal, who did
 * not choose the recommended defaults or bring a hokusai.json.
 */
import { completeDefaults, presetOf, recommendedDefaults } from "./config.js"

/**
 * @typedef {import("./config.js").Catalogue} Catalogue
 * @typedef {import("./config.js").Defaults} Defaults
 * @typedef {{ question: (query: string) => Promise<string>, write: (text: string) => void }} Io
 */

/** The components the one control size question sets, each to its nearest size. */
const CONTROLS = ["button", "input", "select", "switch", "toggle-group"]

/**
 * Asks to pick one of a few options by number. An empty answer takes the default.
 * @template T
 * @param {Io} io
 * @param {string} title
 * @param {{ label: string, value: T }[]} options
 * @param {number} chosen The default option's index.
 * @returns {Promise<T>}
 */
export async function choose(io, title, options, chosen) {
  io.write(`\n${title}\n`)
  options.forEach((option, index) => {
    io.write(`  ${index + 1}. ${option.label}${index === chosen ? " (recommended)" : ""}\n`)
  })
  for (;;) {
    const answer = (await io.question(`Choose 1-${options.length} [${chosen + 1}]: `)).trim()
    const index = answer === "" ? chosen : Number(answer) - 1
    const option = Number.isInteger(index) ? options[index] : undefined
    if (option) return option.value
    io.write(`Type a number from 1 to ${options.length}, or press Enter for ${chosen + 1}.\n`)
  }
}

/**
 * The value of a size list nearest to a size: Large on a component with no Large is its Default.
 * @param {readonly (string | number)[]} values
 * @param {string} size
 */
function nearestSize(values, size) {
  return values.includes(size) ? size : "default"
}

/**
 * A prop's catalogued choices as options, labelled as the catalogue labels them.
 * @param {Catalogue} catalogue
 * @param {string} component
 * @param {string} prop
 */
function optionsOf(catalogue, component, prop) {
  const spec = catalogue.components[component]?.props[prop]
  if (spec?.type !== "enum") throw new Error(`${component}.${prop} is not a choice`)
  return spec.values.map((value) => ({ label: spec.labels[String(value)] ?? String(value), value }))
}

/**
 * Asks how to set the project up, and returns its preset and defaults, or "visual" when the
 * person chose the visual setup. Every question offers the preset's recommendation, so pressing
 * Enter throughout takes the recommended setup, or the visual setup when it is offered.
 * @param {Io} io
 * @param {Catalogue} catalogue
 * @param {string} presetName The preset to recommend first.
 * @param {{ visual?: boolean }} [offer] Whether to offer the visual setup, first.
 * @returns {Promise<{ preset: string, defaults: Defaults } | "visual">}
 */
export async function askSetup(io, catalogue, presetName, { visual = false } = {}) {
  const startWith = presetOf(catalogue, presetName)
  const recommendedOption = {
    label: `Take the recommended setup for the ${startWith.label} preset`,
    value: /** @type {const} */ ("recommended"),
  }
  const questions = {
    label: "Answer a few questions here",
    value: /** @type {const} */ ("questions"),
  }
  const how = await choose(
    io,
    "How would you like to set Hokusai up?",
    visual
      ? [
          {
            label: "Open the visual setup in your browser, with a live preview",
            value: /** @type {const} */ ("visual"),
          },
          questions,
          recommendedOption,
        ]
      : [recommendedOption, questions],
    0,
  )
  if (how === "visual") return "visual"
  if (how === "recommended") {
    return { preset: startWith.name, defaults: recommendedDefaults(catalogue, startWith.name) }
  }

  const preset = await choose(
    io,
    "Preset: the colours, type, shape and motion to start from",
    catalogue.presets.map((each) => ({
      label: `${each.label}: ${each.description}`,
      value: each.name,
    })),
    catalogue.presets.findIndex((each) => each.name === startWith.name),
  )
  const recommended = recommendedDefaults(catalogue, preset)
  /** @type {Defaults} */
  const defaults = structuredClone(recommended)

  /**
   * @param {string} title
   * @param {string} component
   * @param {string} prop
   */
  const ask = async (title, component, prop) => {
    const options = optionsOf(catalogue, component, prop)
    const current = options.findIndex((option) => option.value === recommended[component]?.[prop])
    const value = await choose(io, title, options, Math.max(current, 0))
    ;/** @type {Record<string, string | number>} */ (defaults[component])[prop] = value
  }

  const sizes = optionsOf(catalogue, "button", "size")
  const size = await choose(
    io,
    "Control size: buttons, fields, selects, switches and toggle groups",
    sizes,
    Math.max(
      sizes.findIndex((option) => option.value === recommended.button?.size),
      0,
    ),
  )
  for (const component of CONTROLS) {
    const spec = catalogue.components[component]?.props.size
    if (spec?.type !== "enum") continue
    ;/** @type {Record<string, string | number>} */ (defaults[component]).size = nearestSize(
      spec.values,
      String(size),
    )
  }
  await ask("Tabs", "tabs", "variant")
  await ask("Accordions", "accordion", "variant")
  await ask("Calendars: the week starts on", "calendar", "weekStartsOn")
  return { preset, defaults: completeDefaults(catalogue, defaults) }
}
