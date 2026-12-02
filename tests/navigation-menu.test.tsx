import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkTrigger,
  NavigationMenuList,
  NavigationMenuPopup,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

describe("NavigationMenu", () => {
  it("opens an item's content from its trigger", async () => {
    const user = userEvent.setup()
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Catalogue</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="/catalogue/autumn">Autumn catalogue</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLinkTrigger href="/pricing">Pricing</NavigationMenuLinkTrigger>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuPopup />
      </NavigationMenu>,
    )
    expect(screen.queryByText("Autumn catalogue")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Catalogue" }))
    expect(await screen.findByRole("link", { name: "Autumn catalogue" })).toHaveAttribute(
      "href",
      "/catalogue/autumn",
    )
  })

  it("renders a plain link item with no menu of its own", () => {
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLinkTrigger href="/pricing">Pricing</NavigationMenuLinkTrigger>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuPopup />
      </NavigationMenu>,
    )
    expect(screen.getByRole("link", { name: "Pricing" })).toHaveAttribute("href", "/pricing")
  })
})
