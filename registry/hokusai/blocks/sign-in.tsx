"use client"

import { KeyRoundIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { AuthLayout, InlineLink, OrDivider } from "@/components/blocks/auth-layout"

/**
 * Sign in with email and password, with forgot password beside the label, keep me signed in,
 * single sign-on and a switch to sign up. `state="error"` shows a wrong password.
 */
export function SignInPage({ state = "default" }: { state?: "default" | "error" }) {
  const failed = state === "error"
  return (
    <AuthLayout
      title="Sign in to Tidewater"
      description="Welcome back. Pick up where your runs left off."
      footer={
        <>
          New to Tidewater? <InlineLink href="/sign-up">Create an account</InlineLink>
        </>
      }
    >
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()} noValidate>
        {failed ? (
          <Alert variant="destructive">
            <AlertTitle>That email and password do not match</AlertTitle>
            <AlertDescription>Check them and try again, or reset your password.</AlertDescription>
          </Alert>
        ) : null}
        <Field invalid={failed}>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" autoComplete="email" defaultValue="mika@tidewater.press" />
        </Field>
        <Field invalid={failed}>
          <div className="flex items-center justify-between gap-2">
            <FieldLabel>Password</FieldLabel>
            <InlineLink href="/reset-password" className="text-[0.8125rem] font-normal">
              Forgot password?
            </InlineLink>
          </div>
          <Input
            type="password"
            autoComplete="current-password"
            defaultValue={failed ? "tidewater" : ""}
          />
        </Field>
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <FieldLabel>Keep me signed in on this device</FieldLabel>
        </Field>
        <Button type="submit" size="lg" className="w-full">
          Sign in
        </Button>
        <OrDivider />
        <Button type="button" variant="outline" size="lg" className="w-full">
          <KeyRoundIcon aria-hidden />
          Sign in with single sign-on
        </Button>
      </form>
    </AuthLayout>
  )
}
