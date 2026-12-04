"use client"

import { MailCheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { AuthLayout, BackToSignIn } from "@/components/blocks/auth-layout"

/**
 * Password recovery in three steps: ask for the link, check your email, choose a new password.
 */
export function ResetPasswordPage({ state = "request" }: { state?: "request" | "sent" | "new" }) {
  if (state === "sent") {
    return (
      <AuthLayout
        icon={<MailCheckIcon aria-hidden />}
        title="Check your email"
        description={
          <>
            We sent a reset link to{" "}
            <span className="font-medium text-foreground">mika@tidewater.press</span>. It works for
            the next 30 minutes.
          </>
        }
        footer={<BackToSignIn />}
      >
        <div className="flex flex-col gap-3">
          <Button
            size="lg"
            className="w-full"
            nativeButton={false}
            // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The button's children supply the text.
            render={<a href="mailto:" />}
          >
            Open email app
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            No email after a minute? Check spam, or{" "}
            <Button variant="link" className="h-auto p-0 text-sm">
              send it again
            </Button>
            .
          </p>
        </div>
      </AuthLayout>
    )
  }
  if (state === "new") {
    return (
      <AuthLayout
        title="Choose a new password"
        description="For mika@tidewater.press. You will stay signed in on this device."
        footer={<BackToSignIn />}
      >
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <Field>
            <FieldLabel>New password</FieldLabel>
            <Input type="password" autoComplete="new-password" defaultValue="harbour-lights-2026" />
            <FieldDescription>At least 10 characters.</FieldDescription>
          </Field>
          <Field invalid>
            <FieldLabel>Confirm password</FieldLabel>
            <Input type="password" autoComplete="new-password" defaultValue="harbour-lights" />
            <FieldError>The passwords do not match.</FieldError>
          </Field>
          <Button type="submit" size="lg" className="w-full">
            Save password and sign in
          </Button>
        </form>
      </AuthLayout>
    )
  }
  return (
    <AuthLayout
      title="Reset your password"
      description="Enter the email you sign in with and we will send you a link to choose a new one."
      footer={<BackToSignIn />}
    >
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()} noValidate>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" autoComplete="email" placeholder="name@studio.com" />
        </Field>
        <Button type="submit" size="lg" className="w-full">
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}
