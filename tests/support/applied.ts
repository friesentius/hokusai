import type { Rule } from "postcss"

import { compileFor, flatten, utilityDeclarations } from "./tailwind.ts"

/** Element.matches, treating a selector jsdom cannot parse (such as :dir()) as no match. */
export function matches(element: Element, selector: string) {
  try {
    return element.matches(selector)
  } catch {
    return false
  }
}

/**
 * The declarations the given sources' classes emit for an element, as
 * [property, value] pairs, optionally only those for a state such as
 * ":focus-visible". Checks what the shipped CSS does, not which classes are set.
 */
export async function appliedFor(sources: readonly string[]) {
  const css = flatten(await compileFor(sources))
  return (element: Element, state = "") =>
    utilityDeclarations(css)
      .filter((decl) => {
        const rule = decl.parent
        if (rule?.type !== "rule") return false
        return (rule as Rule).selectors.some(
          (selector) =>
            selector.endsWith(state) &&
            !selector.includes("::") &&
            matches(element, selector.slice(0, selector.length - state.length)),
        )
      })
      .map((decl) => [decl.prop, decl.value])
}

/**
 * The value each property ends up with on an element, optionally for a state,
 * from the given sources' classes: a later declaration wins, as in the cascade.
 */
export async function styleFor(sources: readonly string[]) {
  const applied = await appliedFor(sources)
  return (element: Element, state = ""): Record<string, string | undefined> =>
    Object.fromEntries(applied(element, state))
}

/**
 * The declarations the given sources' classes emit for an element only while
 * something is pressed. jsdom has no :active, so the compiled selectors' :active
 * is read as [data-active], which the test sets on the element it presses.
 */
export async function pressedFor(sources: readonly string[]) {
  const css = flatten(await compileFor(sources))
  return (element: Element) =>
    utilityDeclarations(css)
      .filter((decl) => {
        const rule = decl.parent
        if (rule?.type !== "rule") return false
        return (rule as Rule).selectors.some(
          (selector) =>
            /(?<!\\):active/.test(selector) &&
            matches(element, selector.replace(/(?<!\\):active/g, "[data-active]")),
        )
      })
      .map((decl) => [decl.prop, decl.value])
}
