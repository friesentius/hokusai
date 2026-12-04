"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/** Whether the app marked the field invalid, so its error shows without a validity match. */
const FieldInvalidContext = React.createContext(false)

/**
 * Centres a control on the first line of the label beside it. Labels keep a
 * 1.25rem line at every density, while controls are sized in spacing units, so
 * the offset is the difference: a 4-unit box, or a switch's 4.5 (small: 3.5)
 * units plus its border.
 */
const controlOffsets = [
  "*:data-[slot=checkbox]:mt-[calc((1.25rem-var(--spacing)*4)/2)]",
  "*:data-[slot=radio]:mt-[calc((1.25rem-var(--spacing)*4)/2)]",
  "*:data-[slot=switch]:mt-[calc((1.25rem-var(--spacing)*4.5-2px)/2)]",
  "*:data-[slot=switch]:data-[size=sm]:mt-[calc((1.25rem-var(--spacing)*3.5-2px)/2)]",
]

const fieldVariants = cva("group/field flex min-w-0", {
  variants: {
    orientation: {
      /** Label above the control: text fields, textareas, selects. */
      vertical: "flex-col gap-1.5",
      /** Control beside its label: checkboxes, radios, switches. */
      horizontal: ["flex-row items-start gap-3", controlOffsets],
    },
  },
  defaultVariants: { orientation: "vertical" },
})

type FieldProps = WithClassName<FieldPrimitive.Root.Props> & VariantProps<typeof fieldVariants>

/**
 * One form control with its label, description and error, wired by Base UI:
 * the label names the control, the description and error describe it, and
 * `invalid` (or failed validation) marks every part.
 */
function Field({ className, orientation = "vertical", invalid, ...props }: FieldProps) {
  return (
    <FieldInvalidContext value={invalid === true}>
      <FieldPrimitive.Root
        data-slot="field"
        data-orientation={orientation}
        invalid={invalid}
        className={cn(fieldVariants({ orientation }), className)}
        {...props}
      />
    </FieldInvalidContext>
  )
}

/** Label and description stacked beside a control in a horizontal field. */
function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-1", className)}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }: WithClassName<FieldPrimitive.Label.Props>) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-sm/[1.25rem] font-medium text-foreground select-none",
        "data-disabled:cursor-not-allowed data-disabled:opacity-60",
        className,
      )}
      {...props}
    />
  )
}

function FieldDescription({
  className,
  ...props
}: WithClassName<FieldPrimitive.Description.Props>) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={cn(
        "text-[0.8125rem]/[1.25rem] text-pretty text-muted-foreground",
        // An error beside it takes the description's place while it shows. Only a sibling
        // error counts, so a group's error leaves each option's own hint in place.
        "[:has(>[data-slot=field-error])>&]:hidden",
        "data-disabled:opacity-60 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The field's error message. It shows while the field is invalid: when the
 * Field has `invalid`, when `match` names a failed validity state, or, with no
 * children, with the browser's own validation message.
 */
function FieldError({ className, match, ...props }: WithClassName<FieldPrimitive.Error.Props>) {
  const invalid = React.use(FieldInvalidContext)
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      match={match ?? (invalid || undefined)}
      className={cn(
        "motion-rise text-[0.8125rem]/[1.25rem] text-pretty text-destructive",
        "[&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1 [&_ul]:ps-4",
        className,
      )}
      {...props}
    />
  )
}

/** One option of a checkbox or radio group: its control, label and description. */
function FieldItem({ className, ...props }: WithClassName<FieldPrimitive.Item.Props>) {
  return (
    <FieldPrimitive.Item
      data-slot="field-item"
      className={cn("flex min-w-0 flex-row items-start gap-3", controlOffsets, className)}
      {...props}
    />
  )
}

/** Groups related fields, or the options of a radio or checkbox group, under one legend. */
function Fieldset({ className, ...props }: WithClassName<FieldsetPrimitive.Root.Props>) {
  return (
    <FieldsetPrimitive.Root
      data-slot="fieldset"
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    />
  )
}

function FieldsetLegend({ className, ...props }: WithClassName<FieldsetPrimitive.Legend.Props>) {
  return (
    <FieldsetPrimitive.Legend
      data-slot="fieldset-legend"
      className={cn(
        "text-sm/[1.25rem] font-medium text-foreground data-disabled:opacity-60",
        className,
      )}
      {...props}
    />
  )
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldItem,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
  fieldVariants,
  type FieldProps,
}
