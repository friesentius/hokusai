import type { ComponentProps } from "react"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

import { buttonVariants, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/** The page navigation itself: a nav landmark, named for assistive technology. */
function Pagination({ className, ...props }: WithClassName<ComponentProps<"nav">>) {
  return (
    <nav
      data-slot="pagination"
      aria-label="Pagination"
      className={cn("flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({ className, ...props }: WithClassName<ComponentProps<"ul">>) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  )
}

function PaginationItem(props: ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = WithClassName<ComponentProps<"a">> & {
  /** Whether this is the page the reader is on. */
  isActive?: boolean
  size?: ButtonProps["size"]
}

/** One page number. Render the current page with isActive, never as a link to itself. */
function PaginationLink({
  className,
  isActive = false,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    // oxlint-disable-next-line jsx-a11y/anchor-has-content -- The caller supplies the page number or an icon and label.
    <a
      data-slot="pagination-link"
      aria-current={isActive ? "page" : undefined}
      className={cn(buttonVariants({ variant: isActive ? "outline" : "ghost", size }), className)}
      {...props}
    />
  )
}

/** The link back a page, with its label hidden below the sm breakpoint. */
function PaginationPrevious({ className, ...props }: WithClassName<ComponentProps<"a">>) {
  return (
    <PaginationLink
      aria-label="Previous page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pe-3.5", className)}
      {...props}
    >
      <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
      <span className="hidden sm:inline">Previous</span>
    </PaginationLink>
  )
}

/** The link forward a page, with its label hidden below the sm breakpoint. */
function PaginationNext({ className, ...props }: WithClassName<ComponentProps<"a">>) {
  return (
    <PaginationLink
      aria-label="Next page"
      size="default"
      className={cn("gap-1 px-2.5 sm:ps-3.5", className)}
      {...props}
    >
      <span className="hidden sm:inline">Next</span>
      <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
    </PaginationLink>
  )
}

/** Stands in for pages collapsed off a long run. Purely visual. */
function PaginationEllipsis({ className, ...props }: WithClassName<ComponentProps<"span">>) {
  return (
    <span
      data-slot="pagination-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
