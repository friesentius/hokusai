"use client"

import * as React from "react"
import { LockIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"

import { AppShell } from "@/components/blocks/app-shell"

/** Somewhere the person may not go: say whose call it is, and offer to ask them. */
export function NoPermission() {
  const [asked, setAsked] = React.useState(false)
  return (
    <AppShell active="billing" trail={["Account", "Billing"]}>
      <div className="flex flex-1 items-center justify-center py-12">
        <EmptyState className="max-w-lg border-0">
          <EmptyStateHeader>
            <EmptyStateMedia>
              <LockIcon aria-hidden />
            </EmptyStateMedia>
            <EmptyStateTitle className="text-xl">Billing is for admins</EmptyStateTitle>
            <EmptyStateDescription>
              You are an Editor at Tidewater Press. Ask Mika Tanaka or Ren Okada to change the plan,
              or to make you an admin.
            </EmptyStateDescription>
          </EmptyStateHeader>
          <EmptyStateContent>
            <Button onClick={() => setAsked(true)} disabled={asked}>
              {asked ? "Request sent" : "Ask for access"}
            </Button>
            <Button variant="outline">Back to dashboard</Button>
          </EmptyStateContent>
        </EmptyState>
      </div>
    </AppShell>
  )
}
