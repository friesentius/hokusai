import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export interface FormSectionProps {
  title: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  /** Actions for this section alone. Leave out when a page-wide save bar saves everything. */
  footer?: React.ReactNode
  /** Hint beside the footer's actions, such as when the section was last saved. */
  footerNote?: React.ReactNode
  className?: string
}

/**
 * One group of related fields in a Card: a title, a short description, the fields in a grid that
 * pairs short fields from the small breakpoint, and an optional footer with its own save.
 * Give a field `className="sm:col-span-2"` to take the full row.
 */
export function FormSection({
  title,
  description,
  children,
  footer,
  footerNote,
  className,
}: FormSectionProps) {
  return (
    <Card className={className}>
      <CardHeader>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
        <CardTitle render={<h2 />} className="text-lg">
          {title}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">{children}</CardContent>
      {footer ? (
        <CardFooter className="flex-wrap justify-between gap-3 border-t">
          <p className="text-[0.8125rem] text-muted-foreground">{footerNote}</p>
          <div className="ms-auto flex flex-wrap gap-2">{footer}</div>
        </CardFooter>
      ) : null}
    </Card>
  )
}

/** A section on its own, with its own save in the footer. */
export function FormSectionExample() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-4 sm:p-8">
      <FormSection
        title="Studio details"
        description="Shown on quotes, job tickets and invoices."
        footerNote="Last saved Dec 2 by Ren Okada"
        footer={
          <>
            <Button variant="outline">Cancel</Button>
            <Button>Save details</Button>
          </>
        }
      >
        <Field>
          <FieldLabel>Studio name</FieldLabel>
          <Input defaultValue="Tidewater Press" />
        </Field>
        <Field>
          <FieldLabel>Tax number</FieldLabel>
          <Input defaultValue="T4021-0187-3365" className="font-mono" />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel>Billing email</FieldLabel>
          <Input type="email" defaultValue="accounts@tidewater.press" />
          <FieldDescription>Invoices and receipts go here.</FieldDescription>
        </Field>
      </FormSection>
    </div>
  )
}
