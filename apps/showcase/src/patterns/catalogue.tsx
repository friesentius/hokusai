import type { ReactNode } from "react"

import { ActivityFeedExample } from "@/components/blocks/activity-feed"
import { ChartCardExample } from "@/components/blocks/chart-card"
import { ChatPage } from "@/components/blocks/chat"
import { CommentThreadExample } from "@/components/blocks/comment-thread"
import { DashboardPage } from "@/components/blocks/dashboard"
import { DataTablePage, type TableState } from "@/components/blocks/data-table"
import { FileUploadExample } from "@/components/blocks/file-upload"
import { Hero } from "@/components/blocks/hero"
import { KanbanPage } from "@/components/blocks/kanban"
import { LandingPage } from "@/components/blocks/landing-page"
import { ListDetailPage } from "@/components/blocks/list-detail"
import { SearchResultsPage } from "@/components/blocks/search-results"
import { StatCardsExample } from "@/components/blocks/stat-cards"
import { AppShellExample } from "@/components/blocks/app-shell"
import { BillingPage } from "@/components/blocks/billing"
import { CheckoutPage } from "@/components/blocks/checkout"
import { CommandSearchExample } from "@/components/blocks/command-search"
import { ConfirmFlows } from "@/components/blocks/confirm-flows"
import { CtaBand } from "@/components/blocks/cta-band"
import { DescriptionListExample } from "@/components/blocks/description-list"
import { EmptyStates } from "@/components/blocks/empty-states"
import { ErrorStates } from "@/components/blocks/error-states"
import { FaqSection } from "@/components/blocks/faq"
import { FeatureGrid } from "@/components/blocks/feature-grid"
import { FiltersPanel } from "@/components/blocks/filters-panel"
import { FormSectionExample } from "@/components/blocks/form-section"
import { LoadingSkeleton } from "@/components/blocks/loading"
import { MediaGalleryExample } from "@/components/blocks/media-gallery"
import { NoPermission } from "@/components/blocks/no-permission"
import { NotFoundPage } from "@/components/blocks/not-found"
import { NotificationsExample } from "@/components/blocks/notifications"
import { OnboardingChecklistExample } from "@/components/blocks/onboarding-checklist"
import { PageHeaderExample } from "@/components/blocks/page-header"
import { PlanPickerExample } from "@/components/blocks/plan-picker"
import { PricingSection } from "@/components/blocks/pricing"
import { ProfilePage } from "@/components/blocks/profile"
import { ResetPasswordPage } from "@/components/blocks/reset-password"
import { SchedulePage } from "@/components/blocks/schedule"
import { SectionedFormPage } from "@/components/blocks/sectioned-form"
import { ServerErrorPage } from "@/components/blocks/server-error"
import { SettingsPage } from "@/components/blocks/settings"
import { SignInPage } from "@/components/blocks/sign-in"
import { SignUpPage } from "@/components/blocks/sign-up"
import { SiteFooter } from "@/components/blocks/site-footer"
import { SiteHeaderExample } from "@/components/blocks/site-header"
import { StackedList } from "@/components/blocks/stacked-list"
import { StepperWizardPage } from "@/components/blocks/stepper-wizard"
import { TeamMembersExample } from "@/components/blocks/team-members"
import { Testimonials } from "@/components/blocks/testimonials"
import { TimelineExample } from "@/components/blocks/timeline"
import { VerifyCodePage } from "@/components/blocks/verify-code"

import { blockCategories, type BlockCategory } from "../../../../registry/blocks.ts"
import { sourceItems, type SourceItem } from "../../../../registry/items.ts"
import { patternStates, type PatternState } from "./states.ts"

export const categories = blockCategories

const tableStates: readonly TableState[] = ["data", "loading", "empty", "no-results", "error"]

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

    /* Data and lists */
    {
      id: "data-table",
      kind: "page",
      render: (state) => (
        <DataTablePage
          state={tableStates.includes(state as TableState) ? (state as TableState) : "data"}
        />
      ),
    },
    { id: "list-detail", kind: "page", render: () => <ListDetailPage /> },
    {
      id: "search-results",
      kind: "page",
      render: (state) => <SearchResultsPage state={state === "empty" ? "empty" : "results"} />,
    },
    { id: "kanban", kind: "page", render: () => <KanbanPage /> },
    { id: "schedule", kind: "page", render: () => <SchedulePage /> },
    { id: "timeline", kind: "section", render: () => <TimelineExample /> },
    { id: "stacked-list", kind: "section", render: () => <StackedList /> },
    { id: "description-list", kind: "section", render: () => <DescriptionListExample /> },

    /* Dashboards and activity */
    { id: "dashboard", kind: "page", render: () => <DashboardPage /> },
    { id: "stat-cards", kind: "section", render: () => <StatCardsExample /> },
    { id: "chart-card", kind: "section", render: () => <ChartCardExample /> },
    { id: "activity-feed", kind: "section", render: () => <ActivityFeedExample /> },
    {
      id: "notifications",
      kind: "section",
      render: (state) => <NotificationsExample open={state === "open"} />,
    },

    /* Messaging and comments */
    {
      id: "chat",
      kind: "page",
      render: (state) => <ChatPage state={state === "list" ? "list" : "thread"} />,
    },
    { id: "comment-thread", kind: "section", render: () => <CommentThreadExample /> },

    /* Files and media */
    { id: "file-upload", kind: "section", render: () => <FileUploadExample /> },
    { id: "media-gallery", kind: "section", render: () => <MediaGalleryExample /> },

    /* Account, team and billing */
    { id: "settings", kind: "page", render: () => <SettingsPage /> },
    { id: "profile", kind: "page", render: () => <ProfilePage /> },
    { id: "team-members", kind: "section", render: () => <TeamMembersExample /> },
    { id: "plan-picker", kind: "section", render: () => <PlanPickerExample /> },
    { id: "billing", kind: "page", render: () => <BillingPage /> },
    { id: "checkout", kind: "page", render: () => <CheckoutPage /> },

    /* Marketing sections */
    { id: "landing-page", kind: "page", render: () => <LandingPage /> },
    { id: "hero", kind: "section", render: () => <Hero /> },
    { id: "feature-grid", kind: "section", render: () => <FeatureGrid /> },
    { id: "pricing", kind: "section", render: () => <PricingSection /> },
    {
      id: "testimonials",
      kind: "section",
      render: (state) => <Testimonials variant={state === "marquee" ? "marquee" : "grid"} />,
    },
    { id: "faq", kind: "section", render: () => <FaqSection /> },
    { id: "cta-band", kind: "section", render: () => <CtaBand /> },
    { id: "site-footer", kind: "section", render: () => <SiteFooter /> },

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
