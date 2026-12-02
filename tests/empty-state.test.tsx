import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"

describe("EmptyState", () => {
  it("renders a title, a description and its actions", () => {
    render(
      <EmptyState>
        <EmptyStateHeader>
          <EmptyStateMedia>
            <svg aria-hidden />
          </EmptyStateMedia>
          <EmptyStateTitle>No proofs match "Hokuto"</EmptyStateTitle>
          <EmptyStateDescription>Clear the filter to see every proof.</EmptyStateDescription>
        </EmptyStateHeader>
        <EmptyStateContent>
          <button type="button">Clear filter</button>
        </EmptyStateContent>
      </EmptyState>,
    )
    expect(screen.getByText('No proofs match "Hokuto"')).toHaveAttribute(
      "data-slot",
      "empty-state-title",
    )
    expect(screen.getByText("Clear the filter to see every proof.")).toHaveAttribute(
      "data-slot",
      "empty-state-description",
    )
    expect(screen.getByRole("button", { name: "Clear filter" }).parentElement).toHaveAttribute(
      "data-slot",
      "empty-state-content",
    )
  })
})
