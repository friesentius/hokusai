import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

describe("Pagination", () => {
  it("is a named nav landmark with page links, the current page marked", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationLink href="/runs?page=1">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="/runs?page=2" isActive>
              2
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    )
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument()
    const current = screen.getByRole("link", { name: "2" })
    expect(current).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "1" })).not.toHaveAttribute("aria-current")
  })

  it("labels Previous and Next for a screen reader", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="/runs?page=1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="/runs?page=3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    )
    expect(screen.getByRole("link", { name: "Previous page" })).toHaveAttribute(
      "href",
      "/runs?page=1",
    )
    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute("href", "/runs?page=3")
  })
})
