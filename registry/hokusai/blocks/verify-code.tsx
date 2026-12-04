"use client"

import * as React from "react"
import { MailCheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldError } from "@/components/ui/field"
import {
  OneTimeCodeInput,
  OneTimeCodeInputSeparator,
  OneTimeCodeInputSlot,
} from "@/components/ui/one-time-code-input"

import { AuthLayout, BackToSignIn } from "@/components/blocks/auth-layout"

/**
 * A six-digit code in two groups, with a resend countdown. `state="error"` shows a wrong code.
 */
export function VerifyCodePage({ state = "default" }: { state?: "default" | "error" }) {
  const wrong = state === "error"
  const [seconds, setSeconds] = React.useState(42)
  React.useEffect(() => {
    if (seconds === 0) return
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [seconds])
  return (
    <AuthLayout
      icon={<MailCheckIcon aria-hidden />}
      title="Enter the code we emailed you"
      description={
        <>
          Six digits, sent to{" "}
          <span className="font-medium text-foreground">mika@tidewater.press</span>.
        </>
      }
      footer={<BackToSignIn />}
    >
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
        <Field invalid={wrong} className="items-center">
          <OneTimeCodeInput
            length={6}
            defaultValue={wrong ? "482913" : "4829"}
            aria-label="Verification code"
          >
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSeparator />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
          </OneTimeCodeInput>
          {wrong ? <FieldError>That doesn't look right. Please try again.</FieldError> : null}
        </Field>
        <Button type="submit" size="lg" className="w-full">
          Verify email
        </Button>
        <p className="text-center text-sm text-muted-foreground tabular-nums">
          {seconds > 0 ? (
            <>
              Send a new code in {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </>
          ) : (
            <Button variant="link" className="h-auto p-0 text-sm" onClick={() => setSeconds(60)}>
              Send a new code
            </Button>
          )}
        </p>
      </form>
    </AuthLayout>
  )
}
