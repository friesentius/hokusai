import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cva, type VariantProps } from "class-variance-authority"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The selector for the group's own control, the input or textarea people type in. */
const control = "[data-slot=input-group-control]"

type InputGroupProps = Omit<React.ComponentProps<"div">, "className"> & { className?: string }

/**
 * One text field with addons inside its border: an icon, a prefix or
 * suffix, a button, a keyboard hint. The group is the field: it wears the
 * Input's tokens (radius, border, fill, shadow) and shows the focus ring,
 * the invalid border and the disabled fill for the control inside it, so
 * the addons read as part of the field, not boxes beside it.
 */
function InputGroup({ className, ...props }: InputGroupProps) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- A fieldset would need a legend and reset the layout; the group only ties the field and its addons together.
      role="group"
      data-slot="input-group"
      className={cn(
        "group/input-group relative flex h-9 w-full min-w-0 items-center rounded-input border border-input bg-input-background text-foreground shadow-input",
        "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
        // The ring sits around the whole group, the way a plain Input's does around itself.
        "has-[[data-slot=input-group-control]:focus-visible]:outline-(length:--focus-width) has-[[data-slot=input-group-control]:focus-visible]:outline-offset-(--focus-offset) has-[[data-slot=input-group-control]:focus-visible]:outline-ring",
        "has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive has-[[data-slot=input-group-control][aria-invalid=true]]:[--ring:var(--destructive)] has-[[data-slot=input-group-control][data-invalid]]:border-destructive has-[[data-slot=input-group-control][data-invalid]]:[--ring:var(--destructive)]",
        "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:bg-muted has-[[data-slot=input-group-control]:disabled]:opacity-60",
        // A textarea or an addon above or below the control stacks the group and lets it grow.
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto",
        className,
      )}
      {...props}
    />
  )
}

const addonVariants = cva(
  [
    "flex h-auto cursor-text items-center gap-2 text-sm text-muted-foreground select-none",
    "group-has-[[data-slot=input-group-control]:disabled]/input-group:cursor-not-allowed",
    "[&>svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      align: {
        /** Before the control, in the reading direction. */
        "inline-start": "order-first ps-3 has-[>button]:ps-1",
        /** After the control, in the reading direction. */
        "inline-end": "order-last pe-3 has-[>button]:pe-1",
        /** A row above the control; the group stacks. */
        "block-start": "order-first w-full justify-start px-3 pt-2.5",
        /** A row below the control; the group stacks. */
        "block-end":
          "order-last w-full justify-start px-3 pb-2.5 has-[>button]:px-1.5 has-[>button]:pb-1.5",
      },
    },
    defaultVariants: { align: "inline-start" },
  },
)

type InputGroupAddonProps = Omit<React.ComponentProps<"div">, "className"> &
  VariantProps<typeof addonVariants> & { className?: string }

/**
 * An icon, text, a Kbd or an InputGroupButton inside the field. `align` puts
 * it at the inline start (the default) or end, or on a row above or below.
 * A click on it, away from its own buttons, puts the caret in the field.
 */
function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  ...props
}: InputGroupAddonProps) {
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- A pointer convenience only: the control it focuses is reachable by Tab.
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(addonVariants({ align }), className)}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || (event.target as Element).closest("button, a, input")) return
        event.currentTarget.parentElement
          ?.querySelector<HTMLElement>(control)
          ?.focus({ preventScroll: true })
      }}
      {...props}
    />
  )
}

type InputGroupTextProps = Omit<React.ComponentProps<"span">, "className"> & { className?: string }

/** A prefix or suffix in words or units: "https://", "gsm", "copies". */
function InputGroupText({ className, ...props }: InputGroupTextProps) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center gap-2 whitespace-nowrap text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

type InputGroupInputProps = Omit<InputPrimitive.Props, "className"> & { className?: string }

/**
 * The one-line control inside an InputGroup: a Base UI input, so a Field
 * labels, describes and validates it like an Input. It draws no border, fill
 * or ring of its own; the group does.
 */
function InputGroupInput({ className, type = "text", ...props }: InputGroupInputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input-group-control"
      className={cn(
        "h-full w-full min-w-0 flex-1 border-0 bg-transparent px-3 py-1 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
        "group-has-[>[data-align=inline-end]]/input-group:pe-2 group-has-[>[data-align=inline-start]]/input-group:ps-2",
        "group-has-[>[data-align=block-end]]/input-group:h-9 group-has-[>[data-align=block-start]]/input-group:h-9",
        "[&::-webkit-search-cancel-button]:appearance-none",
        className,
      )}
      {...props}
    />
  )
}

type InputGroupTextareaProps = Omit<React.ComponentProps<"textarea">, "className"> & {
  className?: string
  /** Called with the new text on every change. */
  onValueChange?: FieldPrimitive.Control.Props["onValueChange"]
}

/**
 * The multi-line control inside an InputGroup, growing with its content. It
 * is Base UI's field control rendered as a textarea, like Textarea, without
 * a border, fill or ring of its own.
 */
function InputGroupTextarea({ className, ...props }: InputGroupTextareaProps) {
  return (
    <FieldPrimitive.Control
      data-slot="input-group-control"
      render={<textarea />}
      className={cn(
        "field-sizing-content min-h-16 w-full min-w-0 flex-1 resize-none border-0 bg-transparent px-3 py-2.5 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
        className,
      )}
      // The control renders the textarea, so its props are the textarea's.
      {...(props as unknown as FieldPrimitive.Control.Props)}
    />
  )
}

type InputGroupButtonProps = Omit<React.ComponentProps<typeof Button>, "size"> & {
  /** `sm` for a word, `icon` for an icon alone (give it an `aria-label`). */
  size?: "sm" | "icon"
}

/**
 * A button inside the field: copy, clear, show a password, search. It is a
 * Button one spacing unit inside the group, with corners that much tighter
 * so they stay concentric with the field's.
 */
function InputGroupButton({
  className,
  variant = "ghost",
  size = "sm",
  type = "button",
  ...props
}: InputGroupButtonProps) {
  return (
    <Button
      data-slot="input-group-button"
      type={type}
      variant={variant}
      size={size === "icon" ? "icon-sm" : "sm"}
      className={cn(
        "rounded-input-group-inset shadow-none",
        size === "icon" ? "size-7" : "h-7 px-2.5 has-[>svg]:px-2",
        className,
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
  type InputGroupAddonProps,
  type InputGroupButtonProps,
  type InputGroupInputProps,
  type InputGroupProps,
  type InputGroupTextProps,
  type InputGroupTextareaProps,
}
