import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * tailwind-merge taught Hokusai's token utilities, so a className passed to a
 * component replaces the matching default instead of fighting it:
 * cn("rounded-button", "rounded-none") keeps only "rounded-none".
 */
const twMerge = extendTailwindMerge<"hokusai-motion">({
  extend: {
    theme: {
      radius: [
        "pill",
        "button",
        "input",
        "combobox-inset",
        "checkbox",
        "radio",
        "switch",
        "popover",
        "popover-item",
        "tooltip",
        "toast-mark",
        "select",
        "select-item",
        "tabs",
        "tabs-item",
        "dialog",
        "alert-dialog-media",
        "sheet",
        "sheet-edge",
        "card",
        "badge",
        "avatar",
        "accordion",
        "accordion-trigger",
        "slider",
        "progress",
        "skeleton",
        "toggle-group",
        "toggle-group-item",
        "toggle-group-column",
        "kbd",
        "scroll-area-thumb",
        "drawer",
        "alert",
        "alert-mark",
        "chart-empty",
        "chart-swatch",
        "chart-bar",
        "composer-inset",
        "composer",
        "sortable-handle",
        "sortable-item",
        "file-drop-zone-icon",
        "file-drop-zone",
        "chip-remove",
        "chip",
        "stepper-trigger",
        "stepper",
        "input-group-inset",
      ],
      container: ["dialog", "sheet", "sidebar"],
      spacing: ["sheet-inset", "table-row", "table-head"],
      shadow: [
        "control",
        "raised",
        "overlay",
        "modal",
        "button",
        "input",
        "popover",
        "select",
        "dialog",
        "card",
      ],
      ease: ["standard", "enter", "exit"],
    },
    classGroups: {
      duration: [{ duration: ["fast", "base", "slow"] }],
      "hokusai-motion": ["motion-fade", "motion-pop", "motion-rise"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
