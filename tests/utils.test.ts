import { describe, expect, it } from "vitest"

import { cn } from "@/lib/utils"

describe("cn", () => {
  it.each([
    ["rounded-button", "rounded-none", "rounded-none"],
    ["rounded-input", "rounded-full", "rounded-full"],
    ["rounded-combobox-inset", "rounded-none", "rounded-none"],
    ["rounded-pill", "rounded-sm", "rounded-sm"],
    ["rounded-dialog", "rounded-[2px]", "rounded-[2px]"],
    ["rounded-alert-dialog-media", "rounded-md", "rounded-md"],
    ["rounded-sheet", "rounded-none", "rounded-none"],
    ["rounded-s-sheet", "rounded-s-none", "rounded-s-none"],
    ["max-w-sheet", "max-w-md", "max-w-md"],
    ["end-sheet-inset", "end-4", "end-4"],
    ["h-table-row", "h-10", "h-10"],
    ["rounded-progress", "rounded-none", "rounded-none"],
    ["rounded-skeleton", "rounded-md", "rounded-md"],
    ["rounded-checkbox", "rounded-none", "rounded-none"],
    ["rounded-switch", "rounded-md", "rounded-md"],
    ["rounded-radio", "rounded-sm", "rounded-sm"],
    ["rounded-select", "rounded-lg", "rounded-lg"],
    ["rounded-select-item", "rounded-none", "rounded-none"],
    ["shadow-select", "shadow-modal", "shadow-modal"],
    ["rounded-popover", "rounded-none", "rounded-none"],
    ["shadow-popover", "shadow-raised", "shadow-raised"],
    ["rounded-tooltip", "rounded-md", "rounded-md"],
    ["rounded-popover-item", "rounded-none", "rounded-none"],
    ["rounded-tabs", "rounded-pill", "rounded-pill"],
    ["rounded-tabs-item", "rounded-sm", "rounded-sm"],
    ["shadow-button", "shadow-none", "shadow-none"],
    ["rounded-card", "rounded-none", "rounded-none"],
    ["shadow-card", "shadow-none", "shadow-none"],
    ["rounded-badge", "rounded-sm", "rounded-sm"],
    ["rounded-avatar", "rounded-lg", "rounded-lg"],
    ["rounded-accordion", "rounded-none", "rounded-none"],
    ["rounded-accordion-trigger", "rounded-sm", "rounded-sm"],
    ["rounded-slider", "rounded-none", "rounded-none"],
    ["rounded-toggle-group", "rounded-pill", "rounded-pill"],
    ["rounded-toggle-group-item", "rounded-none", "rounded-none"],
    ["shadow-raised", "shadow-modal", "shadow-modal"],
    ["duration-fast", "duration-300", "duration-300"],
    ["duration-200", "duration-slow", "duration-slow"],
    ["ease-standard", "ease-linear", "ease-linear"],
    ["motion-pop", "motion-fade", "motion-fade"],
    ["max-w-dialog", "max-w-sm", "max-w-sm"],
    ["bg-input-background", "bg-muted", "bg-muted"],
    ["border-button-border", "border-destructive", "border-destructive"],
  ])("lets %s be replaced by %s", (base, override, expected) => {
    expect(cn(base, override)).toBe(expected)
  })

  it("keeps unrelated classes", () => {
    const classes = cn("motion-press focus-ring", "rounded-none").split(" ")
    expect(classes.toSorted()).toEqual(["focus-ring", "motion-press", "rounded-none"])
  })
})
