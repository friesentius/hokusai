import { render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

describe("HoverCard", () => {
  it("opens as a link preview, closed until then", () => {
    render(
      <HoverCard>
        <HoverCardTrigger href="/shops/hokuto-offset">Hokuto Offset</HoverCardTrigger>
        <HoverCardContent>Offset litho, Kamakura.</HoverCardContent>
      </HoverCard>,
    )
    expect(screen.getByRole("link", { name: "Hokuto Offset" })).toHaveAttribute(
      "href",
      "/shops/hokuto-offset",
    )
    expect(screen.queryByText("Offset litho, Kamakura.")).not.toBeInTheDocument()
  })

  it("shows its content when open", async () => {
    render(
      <HoverCard defaultOpen>
        <HoverCardTrigger href="/shops/hokuto-offset">Hokuto Offset</HoverCardTrigger>
        <HoverCardContent>Offset litho, Kamakura.</HoverCardContent>
      </HoverCard>,
    )
    await waitFor(() =>
      expect(document.querySelector("[data-slot=hover-card-content]")).toHaveTextContent(
        "Offset litho, Kamakura.",
      ),
    )
  })
})
