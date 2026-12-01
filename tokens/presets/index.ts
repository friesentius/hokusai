import type { Preset } from "../preset.ts"
import { ember } from "./ember.ts"
import { ledger } from "./ledger.ts"
import { sumi } from "./sumi.ts"

/** Every shipped preset. The first one is the default. */
export const presets: readonly Preset[] = [sumi, ember, ledger]

export const defaultPreset: Preset = sumi

export { ember, ledger, sumi }
