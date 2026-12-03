import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

describe("Collapsible", () => {
  it("opens its panel on trigger press, closed by default", async () => {
    const user = userEvent.setup()
    render(
      <Collapsible>
        <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
        <CollapsibleContent>Ships flat in reinforced cartons.</CollapsibleContent>
      </Collapsible>,
    )
    const trigger = screen.getByRole("button", { name: "Shipping details" })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Ships flat in reinforced cartons.")).toBeVisible()
  })

  it("starts open with defaultOpen", () => {
    render(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
        <CollapsibleContent>Ships flat in reinforced cartons.</CollapsibleContent>
      </Collapsible>,
    )
    expect(screen.getByRole("button", { name: "Shipping details" })).toHaveAttribute(
      "aria-expanded",
      "true",
    )
  })
})
