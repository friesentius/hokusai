"use client"

import * as React from "react"
import { CloudOffIcon, RotateCwIcon } from "lucide-react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"
import { Spinner } from "@/components/ui/spinner"

/**
 * When something failed: inline above a form for a failed save, and in place of a section that
 * could not load, with what happened, what is safe, and a retry.
 */
export function ErrorStates() {
  const [retrying, setRetrying] = React.useState(false)
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-8">
      <Alert variant="destructive">
        <AlertTitle>Changes not saved</AlertTitle>
        <AlertDescription>
          The connection dropped while saving. Your edits are still here; save again when you are
          back online.
        </AlertDescription>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Paper for this run is short</AlertTitle>
        <AlertDescription>
          1,850 sheets of Munken Pure 120gsm in stock; the run needs 2,640.
        </AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Order paper
          </Button>
        </AlertAction>
      </Alert>
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Press schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState className="border-solid py-12">
            <EmptyStateHeader>
              <EmptyStateMedia>
                <CloudOffIcon aria-hidden />
              </EmptyStateMedia>
              <EmptyStateTitle>The schedule could not load</EmptyStateTitle>
              <EmptyStateDescription>
                The press controller is not answering. Bookings are safe; this only affects what you
                can see here.
              </EmptyStateDescription>
            </EmptyStateHeader>
            <EmptyStateContent>
              <Button
                variant="outline"
                disabled={retrying}
                onClick={() => {
                  setRetrying(true)
                  window.setTimeout(() => setRetrying(false), 1500)
                }}
              >
                {retrying ? <Spinner label="Retrying" /> : <RotateCwIcon aria-hidden />}
                {retrying ? "Trying again" : "Try again"}
              </Button>
            </EmptyStateContent>
          </EmptyState>
          <p className="mt-3 text-center font-mono text-xs text-muted-foreground">
            Error ref: SCH-503-7F2A
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
