import { render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

/**
 * jsdom has no matchMedia, and this is the only component that reads it, so
 * the stub lives here rather than in the shared test setup. It tracks one
 * query's listeners and lets a test flip `matches` and notify them, standing
 * in for the browser crossing the breakpoint.
 */
function stubMatchMedia(initialMatches: boolean) {
  let matches = initialMatches
  const listeners = new Set<() => void>()
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return matches
      },
      media: query,
      addEventListener: (_event: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_event: string, listener: () => void) => listeners.delete(listener),
    })),
  )
  return {
    setMatches(next: boolean) {
      matches = next
      for (const listener of listeners) listener()
    },
  }
}

function Nav() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>Dashboard</SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>Settings</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  )
}

describe("Sidebar", () => {
  beforeEach(() => {
    stubMatchMedia(false)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("marks the active item with aria-current and leaves the other one unmarked", () => {
    render(<Nav />)
    expect(screen.getByRole("button", { name: "Dashboard" })).toHaveAttribute(
      "aria-current",
      "page",
    )
    expect(screen.getByRole("button", { name: "Settings" })).not.toHaveAttribute("aria-current")
  })

  it("collapses the desktop rail on its trigger, keeping menu labels as the accessible name", async () => {
    const user = userEvent.setup()
    render(<Nav />)
    const trigger = screen.getByRole("button", { name: "Toggle sidebar" })
    expect(trigger).toHaveAttribute("aria-expanded", "true")

    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument()

    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
  })

  it("hides the server-rendered rail below the mobile breakpoint, which the server cannot read", () => {
    const html = renderToString(<Nav />)
    const aside = new DOMParser().parseFromString(html, "text/html").querySelector("aside")
    expect(aside?.classList.contains("max-md:hidden")).toBe(true)
  })

  it("renders in a Sheet, closed until its trigger is clicked, below the mobile breakpoint", async () => {
    stubMatchMedia(true)
    const user = userEvent.setup()
    render(<Nav />)
    const trigger = screen.getByRole("button", { name: "Toggle sidebar" })
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute("aria-expanded", "false")

    await user.click(trigger)
    const dialog = await screen.findByRole("dialog", { name: "Sidebar" })
    expect(dialog).toBeInTheDocument()
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument()
  })
})
