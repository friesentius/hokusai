"use client"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { AuthLayout, InlineLink } from "@/components/blocks/auth-layout"

/**
 * Create an account: name, workspace, email and password with its rule, and the terms. `state="invalid"`
 * shows every field's error at once, as after a submit.
 */
export function SignUpPage({ state = "default" }: { state?: "default" | "invalid" }) {
  const invalid = state === "invalid"
  return (
    <AuthLayout
      title="Create your studio"
      description="Free for 14 days. No card until you send your first run to press."
      footer={
        <>
          Already have an account? <InlineLink href="/sign-in">Sign in</InlineLink>
        </>
      }
    >
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()} noValidate>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel>Your name</FieldLabel>
            <Input autoComplete="name" defaultValue="Mika Tanaka" />
          </Field>
          <Field>
            <FieldLabel>Studio name</FieldLabel>
            <Input autoComplete="organization" defaultValue="Tidewater Press" />
          </Field>
        </div>
        <Field invalid={invalid}>
          <FieldLabel>Work email</FieldLabel>
          <Input
            type="email"
            autoComplete="email"
            defaultValue={invalid ? "mika@tidewater" : "mika@tidewater.press"}
          />
          {invalid ? <FieldError>Enter an email address like name@studio.com.</FieldError> : null}
        </Field>
        <Field invalid={invalid}>
          <FieldLabel>Password</FieldLabel>
          <Input type="password" autoComplete="new-password" defaultValue={invalid ? "wave" : ""} />
          {invalid ? (
            <FieldError>Use at least 10 characters.</FieldError>
          ) : (
            <FieldDescription>
              At least 10 characters. A short sentence works well.
            </FieldDescription>
          )}
        </Field>
        <Field orientation="horizontal" invalid={invalid}>
          <Checkbox defaultChecked={!invalid} />
          <FieldContent>
            <FieldLabel>I agree to the terms of service and privacy policy</FieldLabel>
            {invalid ? <FieldError>Agree to the terms to create a studio.</FieldError> : null}
          </FieldContent>
        </Field>
        <Button type="submit" size="lg" className="w-full">
          Create studio
        </Button>
      </form>
    </AuthLayout>
  )
}
