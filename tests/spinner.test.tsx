import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Spinner } from "@/components/ui/spinner"

describe("Spinner", () => {
  it("is a status region labelled for a screen reader, with a decorative ring", () => {
    render(<Spinner label="Loading the run" />)
    const status = screen.getByRole("status")
    expect(status).toHaveTextContent("Loading the run")
    expect(status.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("defaults its label to Loading", () => {
    render(<Spinner />)
    expect(screen.getByRole("status")).toHaveTextContent("Loading")
  })

  it("takes a custom className on the ring", () => {
    render(<Spinner className="custom" />)
    expect(screen.getByRole("status").querySelector("svg")).toHaveClass("custom")
  })
})
