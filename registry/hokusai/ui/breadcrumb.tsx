"use client"

import type { ComponentProps } from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/** The trail itself: a nav landmark, named for assistive technology. */
function Breadcrumb({ className, ...props }: WithClassName<ComponentProps<"nav">>) {
  return <nav data-slot="breadcrumb" aria-label="Breadcrumb" className={cn(className)} {...props} />
}

function BreadcrumbList({ className, ...props }: WithClassName<ComponentProps<"ol">>) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-sm break-words text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: WithClassName<ComponentProps<"li">>) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("flex items-center gap-1.5", className)}
      {...props}
    />
  )
}

type BreadcrumbLinkProps = Omit<useRender.ComponentProps<"a">, "className"> & { className?: string }

/** A step along the trail. Render the current page with BreadcrumbPage instead. */
function BreadcrumbLink({ className, render, ...props }: BreadcrumbLinkProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "data-slot": "breadcrumb-link",
        className: cn(
          "focus-ring transition-colors duration-fast ease-standard outline-none hover:text-foreground",
          className,
        ),
      } as ComponentProps<"a">,
      props,
    ),
  })
}

/** The page the trail ends on: not a link, and announced as the current page. */
function BreadcrumbPage({ className, ...props }: WithClassName<ComponentProps<"span">>) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("font-medium text-foreground", className)}
      {...props}
    />
  )
}

/** The mark between two items: a chevron that mirrors under dir="rtl". */
function BreadcrumbSeparator({
  className,
  children,
  ...props
}: WithClassName<ComponentProps<"li">>) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRightIcon className="rtl:-scale-x-100" />}
    </li>
  )
}

/** Stands in for steps collapsed off a long trail. Purely visual. */
function BreadcrumbEllipsis({ className, ...props }: WithClassName<ComponentProps<"span">>) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-6 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
}
