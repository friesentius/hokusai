"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import type { VariantProps } from "class-variance-authority"

import {
  toggleGroupItemVariants,
  toggleGroupVariants,
  type ToggleGroupStyle,
} from "@/components/ui/toggle-group-variants"
import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/** The group's style, which its items wear; an item outside a group wears the project's. */
const ToggleGroupContext = React.createContext<ToggleGroupStyle | null>(null)

type ToggleGroupProps = WithClassName<ToggleGroupPrimitive.Props> &
  VariantProps<typeof toggleGroupItemVariants>

/**
 * A Base UI toggle group: buttons that stay pressed. One at a time by
 * default; `multiple` lets several stay pressed. Arrow keys move between
 * them and Space or Enter presses one.
 */
function ToggleGroup({
  className,
  variant = defaults["toggle-group"].variant,
  size = defaults["toggle-group"].size,
  ...props
}: ToggleGroupProps) {
  const style = React.useMemo(
    () => ({
      variant: variant ?? defaults["toggle-group"].variant,
      size: size ?? defaults["toggle-group"].size,
    }),
    [variant, size],
  )
  return (
    <ToggleGroupContext value={style}>
      <ToggleGroupPrimitive
        data-slot="toggle-group"
        data-variant={style.variant}
        data-size={style.size}
        className={cn(toggleGroupVariants({ variant: style.variant }), className)}
        {...props}
      />
    </ToggleGroupContext>
  )
}

/**
 * One toggle in a group, identified by its `value`. Give an icon-only toggle
 * an `aria-label`; it is then square.
 */
function ToggleGroupItem({ className, ...props }: WithClassName<TogglePrimitive.Props>) {
  const { variant, size } = React.useContext(ToggleGroupContext) ?? defaults["toggle-group"]
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      className={cn(
        toggleGroupItemVariants({ variant, size }),
        // An icon-only toggle, named by its aria-label, is square.
        "[&[aria-label]:has(>svg)]:px-0",
        className,
      )}
      {...props}
    />
  )
}

export {
  ToggleGroup,
  ToggleGroupItem,
  toggleGroupItemVariants,
  toggleGroupVariants,
  type ToggleGroupProps,
}
