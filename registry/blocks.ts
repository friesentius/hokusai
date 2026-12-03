import type { SourceItem } from "./items.ts"

/** The categories the pattern blocks fall in, in reading order. */
export const blockCategories = [
  {
    id: "shell",
    title: "Shells and navigation",
    summary: "The frame every app screen sits in, the top of a page, and the ways to move around.",
  },
  {
    id: "auth",
    title: "Authentication",
    summary: "Sign in, sign up, reset and verify, on one shared split layout.",
  },
  {
    id: "forms",
    title: "Forms and flows",
    summary:
      "Editing records, multi-step flows, filters and the confirmations around risky actions.",
  },
  {
    id: "data",
    title: "Data and lists",
    summary:
      "Tables, lists, boards and schedules: the screens for finding and working through records.",
  },
  {
    id: "dashboards",
    title: "Dashboards and activity",
    summary: "Figures at a glance, what changed and what needs attention.",
  },
  {
    id: "communication",
    title: "Messaging and comments",
    summary:
      "Conversations between people, in a dedicated screen or beside the thing they discuss.",
  },
  {
    id: "files",
    title: "Files and media",
    summary: "Getting files in, and showing the images and documents that come back.",
  },
  {
    id: "account",
    title: "Account, team and billing",
    summary: "Settings, profiles, members, plans, invoices and paying.",
  },
  {
    id: "marketing",
    title: "Marketing sections",
    summary: "The sections of a product site, and a landing page composed from them.",
  },
  {
    id: "states",
    title: "States and system pages",
    summary: "Empty, loading, error and no-access states, and the pages outside the app.",
  },
] as const

export type BlockCategory = (typeof blockCategories)[number]["id"]

/**
 * The blocks: patterns composed from the components, and the support pieces they share. Each
 * installs into components/blocks and pulls in the components and blocks it uses;
 * tests/registry.test.ts checks every import is declared.
 */
export const blockItems: SourceItem[] = [
  {
    name: "use-media-query",
    type: "registry:hook",
    title: "useMediaQuery",
    description:
      "A hook that reads whether a media query matches, live, for layouts that change shape rather than only style.",
    files: [{ path: "registry/hokusai/hooks/use-media-query.ts", type: "registry:hook" }],
  },
  {
    name: "sample-data",
    type: "registry:block",
    title: "Sample data",
    description:
      "Sample content for the blocks: a print studio's people, runs and formatting helpers. Replace it with your own.",
    files: [
      {
        path: "registry/hokusai/blocks/sample-data.ts",
        type: "registry:component",
        target: "@components/blocks/sample-data.ts",
      },
    ],
  },
  {
    name: "brand-mark",
    type: "registry:block",
    title: "Brand mark",
    description:
      "The product's mark as initials on the primary fill, a stand-in for your logo in shells and sign-in pages.",
    registryDependencies: ["avatar", "utils"],
    files: [
      {
        path: "registry/hokusai/blocks/brand-mark.tsx",
        type: "registry:component",
        target: "@components/blocks/brand-mark.tsx",
      },
    ],
  },
  {
    name: "system-page",
    type: "registry:block",
    title: "System page",
    description:
      "The frame for pages outside the app: the mark, a code or icon, a title, next steps and actions.",
    registryDependencies: ["brand-mark"],
    files: [
      {
        path: "registry/hokusai/blocks/system-page.tsx",
        type: "registry:component",
        target: "@components/blocks/system-page.tsx",
      },
    ],
  },
  {
    name: "auth-layout",
    type: "registry:block",
    title: "Auth layout",
    description:
      "The frame for sign-in pages: the form on the start side and a quote panel from the large breakpoint.",
    dependencies: ["lucide-react"],
    registryDependencies: ["brand-mark", "separator", "utils"],
    files: [
      {
        path: "registry/hokusai/blocks/auth-layout.tsx",
        type: "registry:component",
        target: "@components/blocks/auth-layout.tsx",
      },
    ],
  },
  {
    name: "save-bar",
    type: "registry:block",
    title: "Save bar",
    description:
      "A bar that sticks to the foot of a form while it has unsaved changes, with discard and save.",
    registryDependencies: ["button", "spinner", "utils"],
    files: [
      {
        path: "registry/hokusai/blocks/save-bar.tsx",
        type: "registry:component",
        target: "@components/blocks/save-bar.tsx",
      },
    ],
  },
  {
    name: "marketing-layout",
    type: "registry:block",
    title: "Marketing layout",
    description:
      "The container and section intro (eyebrow, title, lede) that marketing sections share.",
    registryDependencies: ["utils"],
    files: [
      {
        path: "registry/hokusai/blocks/marketing-layout.tsx",
        type: "registry:component",
        target: "@components/blocks/marketing-layout.tsx",
      },
    ],
  },
  {
    name: "artwork",
    type: "registry:block",
    title: "Artwork",
    description:
      "Generated placeholder artwork in the theme's colours, for galleries, covers and avatars.",
    registryDependencies: ["utils"],
    files: [
      {
        path: "registry/hokusai/blocks/artwork.tsx",
        type: "registry:component",
        target: "@components/blocks/artwork.tsx",
      },
    ],
  },
  {
    name: "app-shell",
    type: "registry:block",
    title: "App shell",
    description:
      "Sidebar of destinations, a header bar with the trail, search and notifications, and the page beside it. The rail collapses to icons on tablets and becomes a sheet on phones.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "avatar",
      "brand-mark",
      "breadcrumb",
      "button",
      "command-search",
      "kbd",
      "menu",
      "page-header",
      "sample-data",
      "separator",
      "sidebar",
      "utils",
    ],
    categories: ["shell"],
    files: [
      {
        path: "registry/hokusai/blocks/app-shell.tsx",
        type: "registry:component",
        target: "@components/blocks/app-shell.tsx",
      },
    ],
  },
  {
    name: "page-header",
    type: "registry:block",
    title: "Page header",
    description:
      "Title, status, facts and the page's actions at the end, with line tabs for a record's sections. Actions wrap under the title on narrow screens.",
    dependencies: ["lucide-react"],
    registryDependencies: ["badge", "button", "menu", "tabs", "utils"],
    categories: ["shell"],
    files: [
      {
        path: "registry/hokusai/blocks/page-header.tsx",
        type: "registry:component",
        target: "@components/blocks/page-header.tsx",
      },
    ],
  },
  {
    name: "site-header",
    type: "registry:block",
    title: "Site header",
    description:
      "A product site's top bar: the mark, navigation with a dropdown, sign in and sign up. Below the medium breakpoint the navigation folds into a sheet.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "brand-mark",
      "button",
      "marketing-layout",
      "navigation-menu",
      "separator",
      "sheet",
    ],
    categories: ["shell"],
    files: [
      {
        path: "registry/hokusai/blocks/site-header.tsx",
        type: "registry:component",
        target: "@components/blocks/site-header.tsx",
      },
    ],
  },
  {
    name: "command-search",
    type: "registry:block",
    title: "Command search",
    description:
      "A search button in the header that shows its shortcut and opens a palette of actions and records, grouped by kind. Cmd or Ctrl+K opens it anywhere.",
    dependencies: ["lucide-react"],
    registryDependencies: ["brand-mark", "button", "command-palette", "kbd", "toast"],
    categories: ["shell"],
    files: [
      {
        path: "registry/hokusai/blocks/command-search.tsx",
        type: "registry:component",
        target: "@components/blocks/command-search.tsx",
      },
    ],
  },
  {
    name: "sign-in",
    type: "registry:block",
    title: "Sign in",
    description:
      "Email and password with forgot password beside the label, keep me signed in, single sign-on, and a switch to sign up. The shared auth layout adds a customer quote from the large breakpoint.",
    dependencies: ["lucide-react"],
    registryDependencies: ["alert", "auth-layout", "button", "checkbox", "field", "input"],
    categories: ["auth"],
    files: [
      {
        path: "registry/hokusai/blocks/sign-in.tsx",
        type: "registry:component",
        target: "@components/blocks/sign-in.tsx",
      },
    ],
  },
  {
    name: "sign-up",
    type: "registry:block",
    title: "Sign up",
    description:
      "Name and studio side by side, email, password with its rule as a hint, and the terms, with inline errors in place of the hints.",
    registryDependencies: ["auth-layout", "button", "checkbox", "field", "input"],
    categories: ["auth"],
    files: [
      {
        path: "registry/hokusai/blocks/sign-up.tsx",
        type: "registry:component",
        target: "@components/blocks/sign-up.tsx",
      },
    ],
  },
  {
    name: "reset-password",
    type: "registry:block",
    title: "Reset password",
    description:
      "The three steps of a reset: ask for the email, check your inbox, choose a new password.",
    dependencies: ["lucide-react"],
    registryDependencies: ["auth-layout", "button", "field", "input"],
    categories: ["auth"],
    files: [
      {
        path: "registry/hokusai/blocks/reset-password.tsx",
        type: "registry:component",
        target: "@components/blocks/reset-password.tsx",
      },
    ],
  },
  {
    name: "verify-code",
    type: "registry:block",
    title: "Verify code",
    description: "A six-digit code in two groups, with a resend countdown and an inline error.",
    dependencies: ["lucide-react"],
    registryDependencies: ["auth-layout", "button", "field", "one-time-code-input"],
    categories: ["auth"],
    files: [
      {
        path: "registry/hokusai/blocks/verify-code.tsx",
        type: "registry:component",
        target: "@components/blocks/verify-code.tsx",
      },
    ],
  },
  {
    name: "form-section",
    type: "registry:block",
    title: "Form section",
    description:
      "The building block of every form: one Card per group of fields, short fields paired from the small breakpoint, with an optional footer that saves just this section.",
    registryDependencies: ["button", "card", "field", "input"],
    categories: ["forms"],
    files: [
      {
        path: "registry/hokusai/blocks/form-section.tsx",
        type: "registry:component",
        target: "@components/blocks/form-section.tsx",
      },
    ],
  },
  {
    name: "sectioned-form",
    type: "registry:block",
    title: "Edit form with save bar",
    description:
      "A long single-column form built from form sections, with inline validation, an error summary at the top, and a save bar that rises at the foot while there are unsaved changes.",
    registryDependencies: [
      "alert",
      "app-shell",
      "badge",
      "checkbox",
      "date-picker",
      "field",
      "form-section",
      "input",
      "page-header",
      "radio-group",
      "save-bar",
      "select",
      "switch",
      "textarea",
      "toast",
    ],
    categories: ["forms"],
    files: [
      {
        path: "registry/hokusai/blocks/sectioned-form.tsx",
        type: "registry:component",
        target: "@components/blocks/sectioned-form.tsx",
      },
    ],
  },
  {
    name: "stepper-wizard",
    type: "registry:block",
    title: "Stepper wizard",
    description:
      "A focused setup flow without app chrome: a stepper (a progress bar on phones), one step per card, back and continue at its foot, and a done step.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "brand-mark",
      "button",
      "card",
      "field",
      "input",
      "radio-group",
      "select",
      "stepper",
      "utils",
    ],
    categories: ["forms"],
    files: [
      {
        path: "registry/hokusai/blocks/stepper-wizard.tsx",
        type: "registry:component",
        target: "@components/blocks/stepper-wizard.tsx",
      },
    ],
  },
  {
    name: "onboarding-checklist",
    type: "registry:block",
    title: "Onboarding checklist",
    description:
      "A get-started card with progress, done steps ticked and the next one's action made primary.",
    dependencies: ["lucide-react"],
    registryDependencies: ["badge", "button", "card", "progress", "utils"],
    categories: ["forms"],
    files: [
      {
        path: "registry/hokusai/blocks/onboarding-checklist.tsx",
        type: "registry:component",
        target: "@components/blocks/onboarding-checklist.tsx",
      },
    ],
  },
  {
    name: "confirm-flows",
    type: "registry:block",
    title: "Confirmation flows",
    description:
      "How sure to make someone: an undoable archive gets a toast with Undo, leaving unsaved work an alert dialog, an irreversible delete a type-the-name dialog.",
    dependencies: ["lucide-react"],
    registryDependencies: ["alert-dialog", "button", "card", "dialog", "field", "input", "toast"],
    categories: ["forms"],
    files: [
      {
        path: "registry/hokusai/blocks/confirm-flows.tsx",
        type: "registry:component",
        target: "@components/blocks/confirm-flows.tsx",
      },
    ],
  },
  {
    name: "filters-panel",
    type: "registry:block",
    title: "Filters panel",
    description:
      "Filters in a column beside the results from the large breakpoint and in a sheet below it, with the filters in force as removable chips.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "badge",
      "button",
      "checkbox",
      "chip",
      "date-picker",
      "field",
      "sample-data",
      "select",
      "separator",
      "sheet",
      "slider",
    ],
    categories: ["forms"],
    files: [
      {
        path: "registry/hokusai/blocks/filters-panel.tsx",
        type: "registry:component",
        target: "@components/blocks/filters-panel.tsx",
      },
    ],
  },
  {
    name: "data-table",
    type: "registry:block",
    title: "Data table page",
    description:
      "Search, a status filter and column options above the table; selection swaps the toolbar for bulk actions; sortable headings, row menus and pagination. Secondary columns drop away on narrow screens.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "alert",
      "app-shell",
      "avatar",
      "badge",
      "button",
      "card",
      "checkbox",
      "empty-state",
      "input-group",
      "menu",
      "page-header",
      "pagination",
      "sample-data",
      "select",
      "skeleton",
      "table",
      "toast",
      "utils",
    ],
    categories: ["data"],
    files: [
      {
        path: "registry/hokusai/blocks/data-table.tsx",
        type: "registry:component",
        target: "@components/blocks/data-table.tsx",
      },
    ],
  },
  {
    name: "list-detail",
    type: "registry:block",
    title: "List and detail",
    description:
      "A searchable master list beside the selected record's detail from the medium breakpoint; on phones the list fills the screen and the detail opens in a drawer.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "app-shell",
      "avatar",
      "badge",
      "button",
      "description-list",
      "drawer",
      "input-group",
      "sample-data",
      "tabs",
      "timeline",
      "use-media-query",
      "utils",
    ],
    categories: ["data"],
    files: [
      {
        path: "registry/hokusai/blocks/list-detail.tsx",
        type: "registry:component",
        target: "@components/blocks/list-detail.tsx",
      },
    ],
  },
  {
    name: "search-results",
    type: "registry:block",
    title: "Search results",
    description:
      "A large search field, counts by type as tabs, a sort, and results that say where they live with the match highlighted.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "app-shell",
      "badge",
      "button",
      "empty-state",
      "input-group",
      "kbd",
      "pagination",
      "select",
      "tabs",
    ],
    categories: ["data"],
    files: [
      {
        path: "registry/hokusai/blocks/search-results.tsx",
        type: "registry:component",
        target: "@components/blocks/search-results.tsx",
      },
    ],
  },
  {
    name: "kanban",
    type: "registry:block",
    title: "Kanban board",
    description:
      "A column per stage with counts; cards reorder within a column by their handle and move to another stage from their menu. Columns scroll sideways and snap on phones.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "app-shell",
      "avatar",
      "badge",
      "button",
      "menu",
      "page-header",
      "sample-data",
      "sortable-list",
      "toggle-group",
    ],
    categories: ["data"],
    files: [
      {
        path: "registry/hokusai/blocks/kanban.tsx",
        type: "registry:component",
        target: "@components/blocks/kanban.tsx",
      },
    ],
  },
  {
    name: "schedule",
    type: "registry:block",
    title: "Schedule",
    description:
      "A week of bookings with a now line, back, today and forward. Phones get an agenda list instead; extra-large screens add a month calendar and totals beside it.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "app-shell",
      "badge",
      "button",
      "calendar",
      "card",
      "toggle-group",
      "use-media-query",
      "utils",
    ],
    categories: ["data"],
    files: [
      {
        path: "registry/hokusai/blocks/schedule.tsx",
        type: "registry:component",
        target: "@components/blocks/schedule.tsx",
      },
    ],
  },
  {
    name: "timeline",
    type: "registry:block",
    title: "Timeline",
    description:
      "Events joined by a rule, done steps filled: an order's history, a run's progress, an audit trail.",
    dependencies: ["lucide-react"],
    registryDependencies: ["card", "utils"],
    categories: ["data"],
    files: [
      {
        path: "registry/hokusai/blocks/timeline.tsx",
        type: "registry:component",
        target: "@components/blocks/timeline.tsx",
      },
    ],
  },
  {
    name: "stacked-list",
    type: "registry:block",
    title: "Stacked list",
    description:
      "Rows of people or things read one at a time: avatar, two lines, a status and a menu; or the whole row as one link.",
    dependencies: ["lucide-react"],
    registryDependencies: ["avatar", "badge", "button", "card", "menu", "sample-data"],
    categories: ["data"],
    files: [
      {
        path: "registry/hokusai/blocks/stacked-list.tsx",
        type: "registry:component",
        target: "@components/blocks/stacked-list.tsx",
      },
    ],
  },
  {
    name: "description-list",
    type: "registry:block",
    title: "Description list",
    description: "Facts as term and value pairs, in rows or two columns, for a record's details.",
    registryDependencies: ["badge", "button", "card", "utils"],
    categories: ["data"],
    files: [
      {
        path: "registry/hokusai/blocks/description-list.tsx",
        type: "registry:component",
        target: "@components/blocks/description-list.tsx",
      },
    ],
  },
  {
    name: "dashboard",
    type: "registry:block",
    title: "Dashboard",
    description:
      "A greeting with the period and the primary action, stat cards, a chart beside recent activity, and what is due this week.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "activity-feed",
      "app-shell",
      "badge",
      "button",
      "card",
      "chart-card",
      "page-header",
      "sample-data",
      "select",
      "stat-cards",
    ],
    categories: ["dashboards"],
    files: [
      {
        path: "registry/hokusai/blocks/dashboard.tsx",
        type: "registry:component",
        target: "@components/blocks/dashboard.tsx",
      },
    ],
  },
  {
    name: "stat-cards",
    type: "registry:block",
    title: "Stat cards",
    description:
      "Key figures with the change and what it is measured against. Four across, two on tablets, one on phones.",
    dependencies: ["lucide-react"],
    registryDependencies: ["card", "utils"],
    categories: ["dashboards"],
    files: [
      {
        path: "registry/hokusai/blocks/stat-cards.tsx",
        type: "registry:component",
        target: "@components/blocks/stat-cards.tsx",
      },
    ],
  },
  {
    name: "chart-card",
    type: "registry:block",
    title: "Chart card",
    description: "A chart in a card with the headline figure and a range switch.",
    registryDependencies: ["card", "chart", "sample-data", "toggle-group"],
    categories: ["dashboards"],
    files: [
      {
        path: "registry/hokusai/blocks/chart-card.tsx",
        type: "registry:component",
        target: "@components/blocks/chart-card.tsx",
      },
    ],
  },
  {
    name: "activity-feed",
    type: "registry:block",
    title: "Activity feed",
    description: "Who did what, grouped by day, with a quoted comment where there is one.",
    registryDependencies: ["avatar", "button", "card", "sample-data"],
    categories: ["dashboards"],
    files: [
      {
        path: "registry/hokusai/blocks/activity-feed.tsx",
        type: "registry:component",
        target: "@components/blocks/activity-feed.tsx",
      },
    ],
  },
  {
    name: "notifications",
    type: "registry:block",
    title: "Notifications",
    description:
      "The bell with its count, a popover with all, unread and mentions, mark all read, and a link to the full list.",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "popover", "tabs", "utils"],
    categories: ["dashboards"],
    files: [
      {
        path: "registry/hokusai/blocks/notifications.tsx",
        type: "registry:component",
        target: "@components/blocks/notifications.tsx",
      },
    ],
  },
  {
    name: "chat",
    type: "registry:block",
    title: "Messaging",
    description:
      "Conversations beside the open thread; on phones the list and the thread take turns. Bubbles, a file message, read marks and a composer at the foot. With nothing open, wide screens show a prompt to pick a conversation.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "app-shell",
      "avatar",
      "badge",
      "button",
      "composer",
      "empty-state",
      "input-group",
      "sample-data",
      "separator",
      "use-media-query",
      "utils",
    ],
    categories: ["communication"],
    files: [
      {
        path: "registry/hokusai/blocks/chat.tsx",
        type: "registry:component",
        target: "@components/blocks/chat.tsx",
      },
    ],
  },
  {
    name: "comment-thread",
    type: "registry:block",
    title: "Comment thread",
    description:
      "Comments with one level of replies, resolve, and a composer, for discussion beside the thing discussed.",
    dependencies: ["lucide-react"],
    registryDependencies: ["avatar", "badge", "button", "card", "composer", "sample-data", "utils"],
    categories: ["communication"],
    files: [
      {
        path: "registry/hokusai/blocks/comment-thread.tsx",
        type: "registry:component",
        target: "@components/blocks/comment-thread.tsx",
      },
    ],
  },
  {
    name: "file-upload",
    type: "registry:block",
    title: "File upload",
    description:
      "A drop zone that is also the file picker's button, and each file's progress, success or error with retry.",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "card", "file-drop-zone", "progress", "utils"],
    categories: ["files"],
    files: [
      {
        path: "registry/hokusai/blocks/file-upload.tsx",
        type: "registry:component",
        target: "@components/blocks/file-upload.tsx",
      },
    ],
  },
  {
    name: "media-gallery",
    type: "registry:block",
    title: "Media gallery",
    description:
      "A grid of images with selection for bulk download and a lightbox with previous and next.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "artwork",
      "aspect-ratio",
      "button",
      "card",
      "checkbox",
      "dialog",
      "toggle-group",
      "utils",
    ],
    categories: ["files"],
    files: [
      {
        path: "registry/hokusai/blocks/media-gallery.tsx",
        type: "registry:component",
        target: "@components/blocks/media-gallery.tsx",
      },
    ],
  },
  {
    name: "settings",
    type: "registry:block",
    title: "Settings page",
    description:
      "Section nav beside grouped settings (a scrolling row on narrow screens). Switches and the theme save at once with a toast; fields wait for the save bar with save and discard.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "app-shell",
      "avatar",
      "badge",
      "button",
      "card",
      "field",
      "input",
      "page-header",
      "sample-data",
      "save-bar",
      "select",
      "switch",
      "toast",
      "toggle-group",
      "utils",
    ],
    categories: ["account"],
    files: [
      {
        path: "registry/hokusai/blocks/settings.tsx",
        type: "registry:component",
        target: "@components/blocks/settings.tsx",
      },
    ],
  },
  {
    name: "profile",
    type: "registry:block",
    title: "Profile",
    description:
      "A person's page: banner, overlapping avatar, facts and actions, key numbers, and tabs for about and activity.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "activity-feed",
      "app-shell",
      "artwork",
      "avatar",
      "badge",
      "button",
      "card",
      "description-list",
      "sample-data",
      "tabs",
    ],
    categories: ["account"],
    files: [
      {
        path: "registry/hokusai/blocks/profile.tsx",
        type: "registry:component",
        target: "@components/blocks/profile.tsx",
      },
    ],
  },
  {
    name: "team-members",
    type: "registry:block",
    title: "Team members",
    description:
      "Seats used, members with a role picker per row, pending invites with resend and revoke, and an invite dialog.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "avatar",
      "button",
      "card",
      "dialog",
      "field",
      "menu",
      "progress",
      "sample-data",
      "select",
      "tabs",
      "textarea",
      "toast",
      "utils",
    ],
    categories: ["account"],
    files: [
      {
        path: "registry/hokusai/blocks/team-members.tsx",
        type: "registry:component",
        target: "@components/blocks/team-members.tsx",
      },
    ],
  },
  {
    name: "plan-picker",
    type: "registry:block",
    title: "Plan picker",
    description:
      "Changing plan inside the app: plans as radio cards, the current one marked, monthly or yearly, and what the change costs.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "badge",
      "button",
      "card",
      "field",
      "radio-group",
      "sample-data",
      "toggle-group",
      "utils",
    ],
    categories: ["account"],
    files: [
      {
        path: "registry/hokusai/blocks/plan-picker.tsx",
        type: "registry:component",
        target: "@components/blocks/plan-picker.tsx",
      },
    ],
  },
  {
    name: "billing",
    type: "registry:block",
    title: "Billing",
    description:
      "The plan with usage against its limits, the payment method, and invoices to download.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "app-shell",
      "badge",
      "button",
      "card",
      "page-header",
      "progress",
      "sample-data",
      "table",
    ],
    categories: ["account"],
    files: [
      {
        path: "registry/hokusai/blocks/billing.tsx",
        type: "registry:component",
        target: "@components/blocks/billing.tsx",
      },
    ],
  },
  {
    name: "checkout",
    type: "registry:block",
    title: "Checkout",
    description:
      "Contact, delivery, delivery speed as radio cards and payment beside the order summary; on phones the summary folds into a bar at the top.",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "brand-mark",
      "button",
      "checkbox",
      "collapsible",
      "field",
      "input",
      "input-group",
      "radio-group",
      "sample-data",
      "select",
      "separator",
      "utils",
    ],
    categories: ["account"],
    files: [
      {
        path: "registry/hokusai/blocks/checkout.tsx",
        type: "registry:component",
        target: "@components/blocks/checkout.tsx",
      },
    ],
  },
  {
    name: "hero",
    type: "registry:block",
    title: "Hero",
    description: "An announcement, the promise, two actions and the product in view.",
    dependencies: ["lucide-react"],
    registryDependencies: ["artwork", "badge", "button", "card", "marketing-layout", "stat-cards"],
    categories: ["marketing"],
    files: [
      {
        path: "registry/hokusai/blocks/hero.tsx",
        type: "registry:component",
        target: "@components/blocks/hero.tsx",
      },
    ],
  },
  {
    name: "feature-grid",
    type: "registry:block",
    title: "Feature grid",
    description:
      "Six features with an icon, a title and a sentence each; three, two then one across.",
    dependencies: ["lucide-react"],
    registryDependencies: ["marketing-layout"],
    categories: ["marketing"],
    files: [
      {
        path: "registry/hokusai/blocks/feature-grid.tsx",
        type: "registry:component",
        target: "@components/blocks/feature-grid.tsx",
      },
    ],
  },
  {
    name: "pricing",
    type: "registry:block",
    title: "Pricing",
    description: "Public plans with a monthly or yearly toggle, the recommended plan raised.",
    dependencies: ["lucide-react"],
    registryDependencies: ["badge", "button", "card", "marketing-layout", "plan-picker", "utils"],
    categories: ["marketing"],
    files: [
      {
        path: "registry/hokusai/blocks/pricing.tsx",
        type: "registry:component",
        target: "@components/blocks/pricing.tsx",
      },
    ],
  },
  {
    name: "testimonials",
    type: "registry:block",
    title: "Testimonials",
    description:
      "Customers in their own words, each with a face, a name and a role: three in a grid, or a longer list in two marquee rows that pause under the pointer and hold still for reduced motion.",
    registryDependencies: ["avatar", "card", "marketing-layout", "marquee", "sample-data", "utils"],
    categories: ["marketing"],
    files: [
      {
        path: "registry/hokusai/blocks/testimonials.tsx",
        type: "registry:component",
        target: "@components/blocks/testimonials.tsx",
      },
    ],
  },
  {
    name: "faq",
    type: "registry:block",
    title: "FAQ",
    description: "Common questions in an accordion beside the heading, stacked on narrow screens.",
    registryDependencies: ["accordion", "marketing-layout"],
    categories: ["marketing"],
    files: [
      {
        path: "registry/hokusai/blocks/faq.tsx",
        type: "registry:component",
        target: "@components/blocks/faq.tsx",
      },
    ],
  },
  {
    name: "cta-band",
    type: "registry:block",
    title: "Call to action",
    description:
      "The closing ask on the primary fill: one line, one sentence and the primary action.",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "marketing-layout"],
    categories: ["marketing"],
    files: [
      {
        path: "registry/hokusai/blocks/cta-band.tsx",
        type: "registry:component",
        target: "@components/blocks/cta-band.tsx",
      },
    ],
  },
  {
    name: "site-footer",
    type: "registry:block",
    title: "Site footer",
    description: "Link columns, a newsletter sign-up and the legal line.",
    registryDependencies: ["brand-mark", "field", "input-group", "marketing-layout"],
    categories: ["marketing"],
    files: [
      {
        path: "registry/hokusai/blocks/site-footer.tsx",
        type: "registry:component",
        target: "@components/blocks/site-footer.tsx",
      },
    ],
  },
  {
    name: "landing-page",
    type: "registry:block",
    title: "Landing page",
    description:
      "The sections above composed into one product page: header, hero, features, testimonials, pricing, questions, the closing ask and the footer.",
    registryDependencies: [
      "cta-band",
      "faq",
      "feature-grid",
      "hero",
      "pricing",
      "site-footer",
      "site-header",
      "testimonials",
    ],
    categories: ["marketing"],
    files: [
      {
        path: "registry/hokusai/blocks/landing-page.tsx",
        type: "registry:component",
        target: "@components/blocks/landing-page.tsx",
      },
    ],
  },
  {
    name: "empty-states",
    type: "registry:block",
    title: "Empty states",
    description:
      "Nothing yet (teach and offer the first action), nothing matches (say why, offer to widen) and nothing left (a quiet well done).",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "empty-state", "input-group"],
    categories: ["states"],
    files: [
      {
        path: "registry/hokusai/blocks/empty-states.tsx",
        type: "registry:component",
        target: "@components/blocks/empty-states.tsx",
      },
    ],
  },
  {
    name: "loading",
    type: "registry:block",
    title: "Loading",
    description:
      "Skeletons in the shape of the page that is coming, or a spinner for a short wait inside a region or a button.",
    registryDependencies: ["badge", "button", "card", "skeleton", "spinner"],
    categories: ["states"],
    files: [
      {
        path: "registry/hokusai/blocks/loading.tsx",
        type: "registry:component",
        target: "@components/blocks/loading.tsx",
      },
    ],
  },
  {
    name: "error-states",
    type: "registry:block",
    title: "Error states",
    description:
      "A failed save and a warning above a form, and a section that could not load with what is safe and a retry.",
    dependencies: ["lucide-react"],
    registryDependencies: ["alert", "button", "card", "empty-state", "spinner"],
    categories: ["states"],
    files: [
      {
        path: "registry/hokusai/blocks/error-states.tsx",
        type: "registry:component",
        target: "@components/blocks/error-states.tsx",
      },
    ],
  },
  {
    name: "no-permission",
    type: "registry:block",
    title: "No permission",
    description:
      "Somewhere the person may not go, inside the app: whose call it is, and a button to ask them.",
    dependencies: ["lucide-react"],
    registryDependencies: ["app-shell", "button", "empty-state"],
    categories: ["states"],
    files: [
      {
        path: "registry/hokusai/blocks/no-permission.tsx",
        type: "registry:component",
        target: "@components/blocks/no-permission.tsx",
      },
    ],
  },
  {
    name: "not-found",
    type: "registry:block",
    title: "404 page",
    description: "A page that does not exist: said plainly, with the way back and a search.",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "system-page"],
    categories: ["states"],
    files: [
      {
        path: "registry/hokusai/blocks/not-found.tsx",
        type: "registry:component",
        target: "@components/blocks/not-found.tsx",
      },
    ],
  },
  {
    name: "server-error",
    type: "registry:block",
    title: "Error and maintenance pages",
    description:
      "A server error with a reference to quote, and planned maintenance with the time it ends.",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "system-page"],
    categories: ["states"],
    files: [
      {
        path: "registry/hokusai/blocks/server-error.tsx",
        type: "registry:component",
        target: "@components/blocks/server-error.tsx",
      },
    ],
  },
]
