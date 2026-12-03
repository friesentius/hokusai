import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Separator } from "@/components/ui/separator"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/separator.tsx"]

describe("Separator", () => {
  it("is horizontal by default, a full-width hairline", async () => {
    const style = await styleFor(sources)
    render(<Separator data-testid="sep" />)
    const separator = screen.getByTestId("sep")
    expect(separator).toHaveAttribute("role", "separator")
    expect(separator).toHaveAttribute("aria-orientation", "horizontal")
    expect(style(separator).width).toBe("100%")
    expect(style(separator).height).toBe("1px")
  })

  it("stands full height and a hairline wide when vertical", async () => {
    const style = await styleFor(sources)
    render(<Separator orientation="vertical" data-testid="sep" />)
    const separator = screen.getByTestId("sep")
    expect(separator).toHaveAttribute("aria-orientation", "vertical")
    expect(style(separator).height).toBe("100%")
    expect(style(separator).width).toBe("1px")
  })

  it("takes a custom className", () => {
    render(<Separator className="custom" data-testid="sep" />)
    expect(screen.getByTestId("sep")).toHaveClass("custom")
  })
})
