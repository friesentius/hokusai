import { MenuIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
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
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

import { BrandMark } from "@/components/blocks/brand-mark"
import { Container } from "@/components/blocks/marketing-layout"

const productLinks = [
  {
    title: "Proofing",
    note: "Clients approve or mark up proofs in the browser.",
    href: "/proofing",
  },
  { title: "Production board", note: "Every run's stage, for the whole studio.", href: "/board" },
  {
    title: "Press schedule",
    note: "Book presses by the hour, see conflicts early.",
    href: "/schedule",
  },
  { title: "Invoicing", note: "Quote, invoice and get paid from the run.", href: "/invoicing" },
]

const pageLinks = [
  { title: "Customers", href: "/customers" },
  { title: "Pricing", href: "/pricing" },
  { title: "Guides", href: "/guides" },
]

/**
 * A product site's header: the mark, primary navigation with a dropdown, and sign in and sign up
 * at the end. Below the medium breakpoint the navigation folds into a sheet behind a menu button.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <Container className="flex h-16 items-center gap-6">
        <a
          href="/"
          className="flex items-center gap-2.5 rounded-md text-sm font-semibold focus-ring outline-none"
        >
          <BrandMark />
          Tidewater
        </a>
        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Product</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[30rem] grid-cols-2 gap-1">
                  {productLinks.map((item) => (
                    <li key={item.title}>
                      <NavigationMenuLink href={item.href}>
                        <p className="text-sm font-medium text-popover-foreground">{item.title}</p>
                        <p className="text-[0.8125rem] text-muted-foreground">{item.note}</p>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {pageLinks.map((item) => (
              <NavigationMenuItem key={item.title}>
                <NavigationMenuLinkTrigger href={item.href}>{item.title}</NavigationMenuLinkTrigger>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
          <NavigationMenuPopup />
        </NavigationMenu>
        <div className="ms-auto flex items-center gap-2">
          <Button variant="ghost" className="hidden sm:inline-flex">
            Sign in
          </Button>
          <Button>Start free</Button>
          <Sheet>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />
              }
            >
              <MenuIcon aria-hidden />
            </SheetTrigger>
            {/* The menu slides in from the edge its trigger sits on, whatever the project's default side. */}
            <SheetContent side="inline-end">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <SheetBody render={<nav aria-label="Site" />}>
                <p className="mb-2 text-xs font-medium text-muted-foreground">Product</p>
                <ul className="flex flex-col">
                  {productLinks.map((item) => (
                    <li key={item.title}>
                      <a
                        href={item.href}
                        className="block rounded-md px-2 py-2 text-sm focus-ring outline-none hover:bg-accent"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
                <Separator className="my-3" />
                <ul className="flex flex-col">
                  {pageLinks.map((item) => (
                    <li key={item.title}>
                      <a
                        href={item.href}
                        className="block rounded-md px-2 py-2 text-sm font-medium focus-ring outline-none hover:bg-accent"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </SheetBody>
              <SheetFooter>
                <Button variant="outline">Sign in</Button>
                <Button>Start free</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  )
}

/** The header above the start of a page. */
export function SiteHeaderExample() {
  return (
    <div className="min-h-[26rem]">
      <SiteHeader />
      <Container className="py-16 text-sm text-muted-foreground">The page starts here.</Container>
    </div>
  )
}
