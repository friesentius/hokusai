import type { ReactNode } from "react"

import { AppShellExample } from "@/components/blocks/app-shell"
import { CommandSearchExample } from "@/components/blocks/command-search"
import { ConfirmFlows } from "@/components/blocks/confirm-flows"
import { EmptyStates } from "@/components/blocks/empty-states"
import { ErrorStates } from "@/components/blocks/error-states"
import { FiltersPanel } from "@/components/blocks/filters-panel"
import { FormSectionExample } from "@/components/blocks/form-section"
import { LoadingSkeleton } from "@/components/blocks/loading"
import { NoPermission } from "@/components/blocks/no-permission"
import { NotFoundPage } from "@/components/blocks/not-found"
import { OnboardingChecklistExample } from "@/components/blocks/onboarding-checklist"
import { PageHeaderExample } from "@/components/blocks/page-header"
import { ResetPasswordPage } from "@/components/blocks/reset-password"
import { SectionedFormPage } from "@/components/blocks/sectioned-form"
import { ServerErrorPage } from "@/components/blocks/server-error"
import { SignInPage } from "@/components/blocks/sign-in"
import { SignUpPage } from "@/components/blocks/sign-up"
import { SiteHeaderExample } from "@/components/blocks/site-header"
import { StepperWizardPage } from "@/components/blocks/stepper-wizard"
import { VerifyCodePage } from "@/components/blocks/verify-code"

import { blockCategories, type BlockCategory } from "../../../../registry/blocks.ts"
import { sourceItems, type SourceItem } from "../../../../registry/items.ts"
import { patternStates, type PatternState } from "./states.ts"

export const categories = blockCategories

export type CategoryId = BlockCategory

export interface Pattern {
  /** The registry item's name: `npx shadcn@latest add @hokusai/<id>`. */
  id: string
  /** A page fills the screen; a section is a piece of one. */
  kind: "page" | "section"
  /** The states worth seeing, the first being where it starts. */
  states?: readonly PatternState[]
  render: (state: string | undefined) => ReactNode
}

/** Every pattern the showcase shows, in reading order within its category. */
export const patterns: readonly Pattern[] = (
  [
    /* Shells and navigation */
    { id: "app-shell", kind: "page", render: () => <AppShellExample /> },
    { id: "page-header", kind: "section", render: () => <PageHeaderExample /> },
    { id: "site-header", kind: "section", render: () => <SiteHeaderExample /> },
    {
      id: "command-search",
      kind: "section",
      render: (state) => <CommandSearchExample open={state === "open"} />,
    },

    /* Authentication */
    {
      id: "sign-in",
      kind: "page",
      render: (state) => <SignInPage state={state === "error" ? "error" : "default"} />,
    },
    {
      id: "sign-up",
      kind: "page",
      render: (state) => <SignUpPage state={state === "invalid" ? "invalid" : "default"} />,
    },
    {
      id: "reset-password",
      kind: "page",
      render: (state) => (
        <ResetPasswordPage state={state === "sent" || state === "new" ? state : "request"} />
      ),
    },
    {
      id: "verify-code",
      kind: "page",
      render: (state) => <VerifyCodePage state={state === "error" ? "error" : "default"} />,
    },

    /* Forms and flows */
    { id: "form-section", kind: "section", render: () => <FormSectionExample /> },
    {
      id: "sectioned-form",
      kind: "page",
      render: (state) => (
        <SectionedFormPage state={state === "invalid" || state === "clean" ? state : "editing"} />
      ),
    },
    {
      id: "stepper-wizard",
      kind: "page",
      render: (state) => (
        <StepperWizardPage
          initialStep={state === "2" ? 2 : state === "3" ? 3 : state === "4" ? 4 : 1}
        />
      ),
    },
    { id: "onboarding-checklist", kind: "section", render: () => <OnboardingChecklistExample /> },
    {
      id: "confirm-flows",
      kind: "section",
      render: (state) => (
        <ConfirmFlows open={state === "delete" || state === "leave" ? state : undefined} />
      ),
    },
    { id: "filters-panel", kind: "section", render: () => <FiltersPanel /> },

    /* States and system pages */
    {
      id: "empty-states",
      kind: "section",
      render: (state) => (
        <EmptyStates state={state === "no-results" || state === "done" ? state : "first-use"} />
      ),
    },
    {
      id: "loading",
      kind: "section",
      render: (state) => <LoadingSkeleton state={state === "inline" ? "inline" : "page"} />,
    },
    { id: "error-states", kind: "section", render: () => <ErrorStates /> },
    { id: "no-permission", kind: "page", render: () => <NoPermission /> },
    { id: "not-found", kind: "page", render: () => <NotFoundPage /> },
    {
      id: "server-error",
      kind: "page",
      render: (state) => (
        <ServerErrorPage state={state === "maintenance" ? "maintenance" : "error"} />
      ),
    },
  ] satisfies Array<Omit<Pattern, "states">>
).map((pattern) => ({
  ...pattern,
  states: patternStates[pattern.id],
}))

/** A pattern's registry item, which holds its title, description and category. */
export function itemOf(pattern: Pattern): SourceItem {
  const item = sourceItems.find((each) => each.name === pattern.id)
  if (!item) throw new Error(`No registry item for the ${pattern.id} pattern`)
  return item
}

export function categoryOf(pattern: Pattern): CategoryId {
  return itemOf(pattern).categories?.[0] as CategoryId
}

export function patternNamed(id: string | null | undefined): Pattern | undefined {
  return patterns.find((pattern) => pattern.id === id)
}

/**
 * What a pattern is built from: the components and the other blocks it installs, by title.
 * Sample data and the hook are left out, as plumbing rather than parts.
 */
export function partsOf(pattern: Pattern): string[] {
  return (itemOf(pattern).registryDependencies ?? [])
    .map((name) => sourceItems.find((item) => item.name === name))
    .filter(
      (item): item is SourceItem =>
        item !== undefined && (item.type === "registry:ui" || item.type === "registry:block"),
    )
    .filter((item) => item.name !== "sample-data")
    .map((item) => item.title)
}
