"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-avatar align-middle select-none",
  {
    variants: {
      size: {
        sm: "size-7 text-[0.6875rem]",
        default: "size-9 text-[0.8125rem]",
        lg: "size-12 text-base",
      },
    },
    defaultVariants: { size: "default" },
  },
)

type AvatarSize = NonNullable<VariantProps<typeof avatarVariants>["size"]>

/** The size an AvatarGroup gives the avatars inside it. */
const GroupSize = React.createContext<AvatarSize | undefined>(undefined)

type AvatarProps = WithClassName<AvatarPrimitive.Root.Props> & VariantProps<typeof avatarVariants>

/**
 * A Base UI avatar: a person's or an organisation's picture, with their
 * initials while it loads or when it fails. Put an AvatarImage and an
 * AvatarFallback inside.
 */
function Avatar({ className, size, ...props }: AvatarProps) {
  const groupSize = React.useContext(GroupSize)
  const resolved = size ?? groupSize ?? "default"
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={resolved}
      className={cn(avatarVariants({ size: resolved }), className)}
      {...props}
    />
  )
}

/** The picture. It shows once loaded and fades in; until then the fallback shows. */
function AvatarImage({ className, ...props }: WithClassName<AvatarPrimitive.Image.Props>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("size-full object-cover motion-fade", className)}
      {...props}
    />
  )
}

/** Initials on a quiet fill. Give it `delay` (ms) to wait for a fast image instead of flashing. */
function AvatarFallback({ className, ...props }: WithClassName<AvatarPrimitive.Fallback.Props>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center bg-secondary font-medium text-secondary-foreground",
        className,
      )}
      {...props}
    />
  )
}

/*
 * The avatars overlap along the reading direction, each cut out of the one
 * before by a ring in the colour of the surface they sit on: the page, a card
 * or a popover. Set --avatar-surface on the group for any other surface.
 */
const groupClassName = [
  "group/avatar-group flex items-center [--avatar-surface:var(--background)]",
  "in-data-[slot=card]:[--avatar-surface:var(--card)] in-data-[slot=popover-content]:[--avatar-surface:var(--popover)]",
  "data-[size=sm]:-space-x-1 data-[size=default]:-space-x-1.5 data-[size=lg]:-space-x-2.5",
  "*:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-(--avatar-surface)",
  "*:data-[slot=avatar-group-count]:ring-2 *:data-[slot=avatar-group-count]:ring-(--avatar-surface)",
]

type AvatarGroupProps = React.ComponentProps<"div"> & { size?: AvatarSize }

/** A row of overlapping avatars, all at one size. End it with an AvatarGroupCount for the rest. */
function AvatarGroup({ className, size = "default", ...props }: AvatarGroupProps) {
  return (
    <GroupSize value={size}>
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- A fieldset would make a row of pictures a form control group.
        role="group"
        data-slot="avatar-group"
        data-size={size}
        className={cn(groupClassName, className)}
        {...props}
      />
    </GroupSize>
  )
}

/**
 * How many more are in the group than it shows, such as "+3". It reads left
 * to right even on a right-to-left page, so the sign stays before the number.
 */
function AvatarGroupCount({ className, ...props }: React.ComponentProps<"span">) {
  const size = React.useContext(GroupSize) ?? "default"
  return (
    <span
      data-slot="avatar-group-count"
      dir="ltr"
      className={cn(
        avatarVariants({ size }),
        "bg-muted font-medium text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  avatarVariants,
  type AvatarGroupProps,
  type AvatarProps,
}
