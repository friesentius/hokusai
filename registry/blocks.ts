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
    registryDependencies: ["button", "kbd", "system-page"],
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
