import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import { PaginationBar, type PaginationBarProps } from "@/components/ui/pagination-bar"

/** A table's pagination state, held the way a screen holds it. */
function Paged({
  initialPage = 1,
  initialPageSize = 25,
  total = 132,
  ...props
}: Partial<PaginationBarProps> & { initialPage?: number; initialPageSize?: number }) {
  const [page, setPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialPageSize)
  return (
    <PaginationBar
      page={page}
      pageSize={pageSize}
      total={total}
      onPageChange={setPage}
      onPageSizeChange={(size) => {
        setPageSize(size)
        setPage(1)
      }}
      {...props}
    />
  )
}

const previous = () => screen.getByRole("button", { name: "Previous page" })
const next = () => screen.getByRole("button", { name: "Next page" })
const range = () => screen.getByText(/ of /)

describe("PaginationBar", () => {
  it("is a named nav landmark showing the range, with labelled previous and next buttons", () => {
    render(<Paged />)
    expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveAttribute(
      "data-slot",
      "pagination-bar",
    )
    expect(range()).toHaveTextContent("1–25 of 132")
    expect(range()).toHaveAttribute("aria-live", "polite")
    expect(previous()).toBeInTheDocument()
    expect(next()).toBeInTheDocument()
  })

  it("moves a page at a time and stops at each end, keeping focus on the disabled button", async () => {
    render(<Paged />)
    expect(previous()).toHaveAttribute("aria-disabled", "true")
    expect(next()).toHaveAttribute("aria-disabled", "false")

    await userEvent.click(next())
    expect(range()).toHaveTextContent("26–50 of 132")
    expect(previous()).toHaveAttribute("aria-disabled", "false")

    for (let step = 0; step < 4; step += 1) await userEvent.click(next())
    expect(range()).toHaveTextContent("126–132 of 132")
    expect(next()).toHaveAttribute("aria-disabled", "true")
    expect(next()).toHaveFocus()

    await userEvent.click(next())
    expect(range()).toHaveTextContent("126–132 of 132")

    await userEvent.click(previous())
    expect(range()).toHaveTextContent("101–125 of 132")
  })

  it("calls back with the page to show, and not past either end", async () => {
    const onPageChange = vi.fn()
    const { rerender } = render(
      <PaginationBar page={2} pageSize={10} total={30} onPageChange={onPageChange} />,
    )
    await userEvent.click(previous())
    await userEvent.click(next())
    expect(onPageChange.mock.calls).toEqual([[1], [3]])

    onPageChange.mockClear()
    rerender(<PaginationBar page={3} pageSize={10} total={30} onPageChange={onPageChange} />)
    await userEvent.click(next())
    expect(onPageChange).not.toHaveBeenCalled()
  })

  it("shows a page past the end as the last page, and an empty run as 0 of 0", () => {
    const { rerender } = render(
      <PaginationBar page={9} pageSize={25} total={60} onPageChange={() => {}} />,
    )
    expect(range()).toHaveTextContent("51–60 of 60")
    expect(next()).toHaveAttribute("aria-disabled", "true")

    rerender(<PaginationBar page={1} pageSize={25} total={0} onPageChange={() => {}} />)
    expect(range()).toHaveTextContent("0 of 0")
    expect(previous()).toHaveAttribute("aria-disabled", "true")
    expect(next()).toHaveAttribute("aria-disabled", "true")
  })

  it("groups the digits of a long run", () => {
    render(<PaginationBar page={2} pageSize={100} total={12_480} onPageChange={() => {}} />)
    expect(range()).toHaveTextContent("101–200 of 12,480")
  })

  it("picks the rows per page from a labelled select", async () => {
    render(<Paged initialPage={3} />)
    const picker = screen.getByRole("combobox", { name: "Rows per page" })
    expect(picker).toHaveTextContent("25")
    expect(range()).toHaveTextContent("51–75 of 132")

    await userEvent.click(picker)
    await screen.findByRole("listbox")
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "10",
      "25",
      "50",
      "100",
    ])
    await userEvent.click(screen.getByRole("option", { name: "50" }))
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument())
    expect(picker).toHaveTextContent("50")
    expect(range()).toHaveTextContent("1–50 of 132")
  })

  it("offers the page size in use when it is not one of the options", async () => {
    render(<Paged initialPageSize={20} pageSizeOptions={[10, 50]} />)
    const picker = screen.getByRole("combobox", { name: "Rows per page" })
    expect(picker).toHaveTextContent("20")
    await userEvent.click(picker)
    await screen.findByRole("listbox")
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "10",
      "20",
      "50",
    ])
  })

  it("leaves the picker out without onPageSizeChange", () => {
    render(<PaginationBar page={1} pageSize={25} total={132} onPageChange={() => {}} />)
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument()
  })

  it("takes its words from labels, and its landmark name from aria-label", () => {
    render(
      <Paged
        aria-label="Vendors pages"
        labels={{
          previous: "Vorherige Seite",
          next: "Nächste Seite",
          pageSize: "Zeilen pro Seite",
          range: ({ first, last, total }) => `${first}–${last} von ${total}`,
        }}
      />,
    )
    expect(screen.getByRole("navigation", { name: "Vendors pages" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Vorherige Seite" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Nächste Seite" })).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: "Zeilen pro Seite" })).toBeInTheDocument()
    expect(screen.getByText("1–25 von 132")).toBeInTheDocument()
  })

  it("mirrors its arrows under dir=rtl", () => {
    render(<Paged />)
    for (const button of [previous(), next()]) {
      expect(button.querySelector("svg")).toHaveClass("rtl:-scale-x-100")
    }
  })
})
