/**
 * Hokusai's hand-written registry items. The token base and the presets are
 * generated from tokens/ by scripts/generate.ts, which publishes every item in
 * public/h with its files' content and its `css` source.
 */

import { blockItems } from "./blocks.ts"

export interface SourceFile {
  path: string
  type: "registry:ui" | "registry:lib" | "registry:component" | "registry:hook" | "registry:file"
  /**
   * Install path, required for registry:file. "~/" is the project root; "@components/" is the
   * project's components alias, where blocks go.
   */
  target?: string
}

export interface SourceItem {
  name: string
  type: "registry:ui" | "registry:lib" | "registry:block" | "registry:hook" | "registry:item"
  title: string
  description: string
  dependencies?: string[]
  /** Other Hokusai items, by name: an install brings them too. Published as `requires`. */
  registryDependencies?: string[]
  /** A pattern block's category, such as "auth" or "forms"; the showcase groups patterns by it. */
  categories?: string[]
  files: SourceFile[]
  /** CSS source: `@theme inline` blocks of component tokens and `hokusai-*` keyframes alone. */
  css?: string
  docs?: string
}

export const sourceItems: SourceItem[] = [
  {
    name: "utils",
    type: "registry:lib",
    title: "Utilities",
    description: "cn(): clsx plus a tailwind-merge that knows Hokusai's token utilities.",
    dependencies: ["clsx", "tailwind-merge"],
    files: [{ path: "registry/hokusai/lib/utils.ts", type: "registry:lib" }],
  },
  {
    name: "button",
    type: "registry:ui",
    title: "Button",
    description:
      "Base UI button in eight variants and six sizes, with token-driven press and focus and a loading state that keeps its width.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils", "spinner"],
    files: [{ path: "registry/hokusai/ui/button.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/button.css",
  },
  {
    name: "input",
    type: "registry:ui",
    title: "Input",
    description:
      "Base UI text field in three sizes, with token-driven fill, border, focus and invalid states.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/input.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/input.css",
  },
  {
    name: "textarea",
    type: "registry:ui",
    title: "Textarea",
    description:
      "Multi-line Base UI field control that grows with its content and shares the Input's tokens.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/textarea.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/textarea.css",
  },
  {
    name: "checkbox",
    type: "registry:ui",
    title: "Checkbox",
    description:
      "Base UI checkbox and checkbox group with ticked, mixed, disabled and invalid states from tokens.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/checkbox.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/checkbox.css",
  },
  {
    name: "radio-group",
    type: "registry:ui",
    title: "Radio group",
    description:
      "Base UI radio group with arrow-key navigation and round, token-driven radios that fill when chosen.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/radio-group.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/radio-group.css",
  },
  {
    name: "switch",
    type: "registry:ui",
    title: "Switch",
    description:
      "Base UI switch in two sizes: a field-like track when off, primary when on, with an RTL-aware thumb.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/switch.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/switch.css",
  },
  {
    name: "select",
    type: "registry:ui",
    title: "Select",
    description:
      "Base UI select: a field-like trigger and a token-driven list that opens over the value, with keyboard and typeahead.",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/select.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/select.css",
  },
  {
    name: "combobox",
    type: "registry:ui",
    title: "Combobox",
    description:
      "Base UI combobox: a field you type in to filter a list, with an empty state, one value or several as chips.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/combobox.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/combobox.css",
  },
  {
    name: "field",
    type: "registry:ui",
    title: "Field",
    description:
      "Base UI field and fieldset: label, description and error wired to any Hokusai control, with validation.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/field.tsx", type: "registry:ui" }],
  },
  {
    name: "dialog",
    type: "registry:ui",
    title: "Dialog",
    description:
      "Base UI modal dialog with the shared pop and fade motion and a token-driven surface.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/dialog.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/dialog.css",
  },
  {
    name: "alert-dialog",
    type: "registry:ui",
    title: "Alert dialog",
    description:
      "Base UI alert dialog on the Dialog's surface and motion: a question with a cancel and an action, plain or destructive.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/alert-dialog.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/alert-dialog.css",
  },
  {
    name: "sheet",
    type: "registry:ui",
    title: "Sheet",
    description:
      "Base UI dialog that slides in from any edge, with header, scrolling body and footer, flush or floating.",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils", "button"],
    files: [
      { path: "registry/hokusai/ui/sheet.tsx", type: "registry:ui" },
      { path: "registry/hokusai/ui/sheet-variants.ts", type: "registry:ui" },
    ],
    css: "registry/hokusai/ui/sheet.css",
  },
  {
    name: "popover",
    type: "registry:ui",
    title: "Popover",
    description:
      "Base UI popover on Hokusai's shared floating surface: anchored, focus-managed, and grown from its trigger.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/popover.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/popover.css",
  },
  {
    name: "tooltip",
    type: "registry:ui",
    title: "Tooltip",
    description:
      "Base UI tooltip on the shared floating surface: a short label on hover and focus, grouped so neighbours open at once.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/tooltip.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/tooltip.css",
  },
  {
    name: "menu",
    type: "registry:ui",
    title: "Menu",
    description:
      "Base UI dropdown menu on the shared floating surface: items, groups, checkbox and radio items, submenus and shortcuts.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/menu.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/menu.css",
  },
  {
    name: "tabs",
    type: "registry:ui",
    title: "Tabs",
    description:
      "Base UI tabs, segmented or over a rule, with an indicator that slides to the open tab and panels that fade in.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/tabs.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/tabs.css",
  },
  {
    name: "toast",
    type: "registry:ui",
    title: "Toast",
    description:
      "Base UI toasts on the shared floating surface: a stack that fans out on hover, with token-driven enter, exit and swipe.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/toast.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/toast.css",
  },
  {
    name: "card",
    type: "registry:ui",
    title: "Card",
    description:
      "A raised surface with header, title, description, action, content and footer slots, and an interactive variant that lifts and presses.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [
      { path: "registry/hokusai/ui/card.tsx", type: "registry:ui" },
      { path: "registry/hokusai/ui/card-variants.ts", type: "registry:ui" },
    ],
    css: "registry/hokusai/ui/card.css",
  },
  {
    name: "badge",
    type: "registry:ui",
    title: "Badge",
    description:
      "A short label for status, counts and categories: solid status colours, neutral tags, and links.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [
      { path: "registry/hokusai/ui/badge.tsx", type: "registry:ui" },
      { path: "registry/hokusai/ui/badge-variants.ts", type: "registry:ui" },
    ],
    css: "registry/hokusai/ui/badge.css",
  },
  {
    name: "avatar",
    type: "registry:ui",
    title: "Avatar",
    description:
      "Base UI avatar: an image that fades in, initials while it loads or fails, and overlapping groups with a count.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [
      { path: "registry/hokusai/ui/avatar.tsx", type: "registry:ui" },
      { path: "registry/hokusai/ui/avatar-variants.ts", type: "registry:ui" },
    ],
    css: "registry/hokusai/ui/avatar.css",
  },
  {
    name: "accordion",
    type: "registry:ui",
    title: "Accordion",
    description:
      "Base UI accordion, single or multiple, divided by rules or contained, with panels that open to their height and fade.",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/accordion.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/accordion.css",
  },
  {
    name: "slider",
    type: "registry:ui",
    title: "Slider",
    description:
      "Base UI slider for one value or a range, with a label and value row, a control-outlined rail and a token-driven press.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/slider.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/slider.css",
  },
  {
    name: "toggle-group",
    type: "registry:ui",
    title: "Toggle group",
    description:
      "Base UI toggle group, single or multiple, segmented like the tabs or as joined outlined buttons, for text and icons.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [
      { path: "registry/hokusai/ui/toggle-group.tsx", type: "registry:ui" },
      { path: "registry/hokusai/ui/toggle-group-variants.ts", type: "registry:ui" },
    ],
    css: "registry/hokusai/ui/toggle-group.css",
  },
  {
    name: "table",
    type: "registry:ui",
    title: "Table",
    description:
      "A data table with sortable headings, selected rows, comfortable or dense rows in spacing units, and sideways scroll on narrow screens.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/table.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/table.css",
  },
  {
    name: "progress",
    type: "registry:ui",
    title: "Progress",
    description:
      "A progress bar for a task that takes a while, with a label and a value: determinate, or a sweeping indeterminate bar that fades in place under reduced motion.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/progress.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/progress.css",
  },
  {
    name: "skeleton",
    type: "registry:ui",
    title: "Skeleton",
    description:
      "Placeholders for text, avatars and cards while content loads, with a sweeping band that stops under reduced motion.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/skeleton.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/skeleton.css",
  },
  {
    name: "separator",
    type: "registry:ui",
    title: "Separator",
    description: "A Base UI hairline that divides unrelated content, in the border colour.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/separator.tsx", type: "registry:ui" }],
  },
  {
    name: "aspect-ratio",
    type: "registry:ui",
    title: "Aspect ratio",
    description: "Holds a shape for an image, a video or an embed while it loads.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/aspect-ratio.tsx", type: "registry:ui" }],
  },
  {
    name: "breadcrumb",
    type: "registry:ui",
    title: "Breadcrumb",
    description: "A trail of the page's ancestors, with an ellipsis for a long one collapsed.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/breadcrumb.tsx", type: "registry:ui" }],
  },
  {
    name: "context-menu",
    type: "registry:ui",
    title: "Context menu",
    description:
      "A Base UI context menu: a list of actions at the pointer, opened by a right click, sharing Menu's popup and items.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils", "menu"],
    files: [{ path: "registry/hokusai/ui/context-menu.tsx", type: "registry:ui" }],
  },
  {
    name: "hover-card",
    type: "registry:ui",
    title: "Hover card",
    description:
      "A Base UI preview card: a preview that opens on hover or keyboard focus of a link, on the popover surface.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/hover-card.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/hover-card.css",
  },
  {
    name: "menubar",
    type: "registry:ui",
    title: "Menubar",
    description:
      "A Base UI menubar: a row of menus, like an application's File, Edit, View, sharing Menu's popup and items.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils", "menu"],
    files: [{ path: "registry/hokusai/ui/menubar.tsx", type: "registry:ui" }],
  },
  {
    name: "navigation-menu",
    type: "registry:ui",
    title: "Navigation menu",
    description:
      "A Base UI navigation menu: a row of links and menus for a site's own navigation, with one shared popup that resizes and cross-fades between items.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/navigation-menu.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/navigation-menu.css",
  },
  {
    name: "one-time-code-input",
    type: "registry:ui",
    title: "One-time code input",
    description:
      "A Base UI OTP field: one box per digit of a code sent by text or email, reading the Input's tokens.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/one-time-code-input.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/one-time-code-input.css",
  },
  {
    name: "drawer",
    type: "registry:ui",
    title: "Drawer",
    description:
      "Base UI drawer that rises from the bottom and drags back down to dismiss, for a short task or a menu on a touch screen.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/drawer.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/drawer.css",
  },
  {
    name: "calendar",
    type: "registry:ui",
    title: "Calendar",
    description:
      "A month grid for choosing one date, its own keyboard navigation and pure date arithmetic, reading the Button's variants.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/calendar.tsx", type: "registry:ui" }],
  },
  {
    name: "date-picker",
    type: "registry:ui",
    title: "Date picker",
    description:
      "A Button that opens a Calendar in a Popover, closing on a pick, with a hidden input for a plain form.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "button", "calendar", "popover"],
    files: [{ path: "registry/hokusai/ui/date-picker.tsx", type: "registry:ui" }],
  },
  {
    name: "command-palette",
    type: "registry:ui",
    title: "Command palette",
    description:
      "A Dialog whose body is an always-open, inline Combobox: a floating list the reader filters by typing, for commands and search across a whole app.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/command-palette.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/command-palette.css",
  },
  {
    name: "sidebar",
    type: "registry:ui",
    title: "Sidebar",
    description:
      "A column of navigation beside the page, collapsible to icons or off the canvas, opening as a Sheet below the mobile breakpoint.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "button", "sheet"],
    files: [{ path: "registry/hokusai/ui/sidebar.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/sidebar.css",
  },
  {
    name: "pagination",
    type: "registry:ui",
    title: "Pagination",
    description: "Page links for a run too long for one screen, in Button's own classes.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/pagination.tsx", type: "registry:ui" }],
  },
  {
    name: "pagination-bar",
    type: "registry:ui",
    title: "Pagination bar",
    description:
      "Previous and next buttons, the range showing and a rows-per-page Select, for the foot of a data table. Controlled.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils", "button", "select"],
    files: [{ path: "registry/hokusai/ui/pagination-bar.tsx", type: "registry:ui" }],
  },
  {
    name: "collapsible",
    type: "registry:ui",
    title: "Collapsible",
    description:
      "A Base UI collapsible: one section a reader opens and closes by itself, with the same measured-height motion as an accordion panel.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/collapsible.tsx", type: "registry:ui" }],
  },
  {
    name: "empty-state",
    type: "registry:ui",
    title: "Empty state",
    description:
      "A placeholder for a list, table or search with nothing in it: an icon, a title, a description and the action that fills it.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/empty-state.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/empty-state.css",
  },
  {
    name: "scroll-area",
    type: "registry:ui",
    title: "Scroll area",
    description:
      "A Base UI scroll area: a region that scrolls under a thin overlaid scrollbar instead of the browser's own.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/scroll-area.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/scroll-area.css",
  },
  {
    name: "resizable",
    type: "registry:ui",
    title: "Resizable",
    description:
      "Panels side by side or stacked that trade space on a dragged or keyboard-moved handle between them.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/resizable.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/resizable.css",
  },
  {
    name: "carousel",
    type: "registry:ui",
    title: "Carousel",
    description:
      "A region of slides the reader scrolls or steps through one at a time, with no autoplay.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/carousel.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/carousel.css",
  },
  {
    name: "spinner",
    type: "registry:ui",
    title: "Spinner",
    description:
      "A turning ring for a wait too short to measure, timed from the motion tokens and fading in place under reduced motion.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/spinner.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/spinner.css",
  },
  {
    name: "kbd",
    type: "registry:ui",
    title: "Kbd",
    description: "A keyboard key or shortcut, in the mono typeface on a raised keycap.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/kbd.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/kbd.css",
  },
  {
    name: "marquee",
    type: "registry:ui",
    title: "Marquee",
    description:
      "A row or column of content that scrolls past without end, for logos, short testimonials or a ticker.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/marquee.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/marquee.css",
  },
  {
    name: "border-beam",
    type: "registry:ui",
    title: "Border beam",
    description:
      "A point of light that travels the border of whatever it sits in, at a constant speed.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/border-beam.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/border-beam.css",
  },
  {
    name: "shimmer-button",
    type: "registry:ui",
    title: "Shimmer button",
    description:
      "A Button with a light panning across its border ring on a loop, for a primary call to action.",
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/shimmer-button.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/shimmer-button.css",
  },
  {
    name: "rainbow-button",
    type: "registry:ui",
    title: "Rainbow button",
    description:
      "A Button with a multi-hue band panning across its border on a loop, for a primary call to action.",
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/rainbow-button.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/rainbow-button.css",
  },
  {
    name: "aurora-text",
    type: "registry:ui",
    title: "Aurora text",
    description: "Text coloured by a slow-moving aurora of hue, for a headline accent.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/aurora-text.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/aurora-text.css",
  },
  {
    name: "retro-grid",
    type: "registry:ui",
    title: "Retro grid",
    description:
      "A grid of lines tilted into the distance, scrolling forward on a loop, for a hero backdrop.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/retro-grid.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/retro-grid.css",
  },
  {
    name: "animated-grid-pattern",
    type: "registry:ui",
    title: "Animated grid pattern",
    description:
      "A skewed grid of lines fading to its edges, a few of its squares gently fading in and out at a time, for a hero backdrop.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/animated-grid-pattern.tsx", type: "registry:ui" }],
  },
  {
    name: "interactive-hover-button",
    type: "registry:ui",
    title: "Interactive hover button",
    description:
      "A Button whose surface fills with the accent colour in a growing circle on hover or focus.",
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/interactive-hover-button.tsx", type: "registry:ui" }],
  },
  {
    name: "text-animate",
    type: "registry:ui",
    title: "Text animate",
    description:
      "Text that animates in word by word, each word rising and fading into place with a staggered delay.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/text-animate.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/text-animate.css",
  },
  {
    name: "number-ticker",
    type: "registry:ui",
    title: "Number ticker",
    description:
      "A number that counts up to its value once scrolled into view, instead of appearing already at rest.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/number-ticker.tsx", type: "registry:ui" }],
  },
  {
    name: "streaming-text",
    type: "registry:ui",
    title: "Streaming text",
    description:
      "Text that reveals grapheme by grapheme as it arrives, for a response streaming in from a model.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/streaming-text.tsx", type: "registry:ui" }],
  },
  {
    name: "magic-card",
    type: "registry:ui",
    title: "Magic card",
    description: "A Card with a glow that traces its border near the pointer.",
    registryDependencies: ["utils", "card"],
    files: [{ path: "registry/hokusai/ui/magic-card.tsx", type: "registry:ui" }],
  },
  {
    name: "tool-chips",
    type: "registry:ui",
    title: "Tool chips",
    description: "A row of small pills naming an agent's tool calls, status-first.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils", "badge", "spinner"],
    files: [{ path: "registry/hokusai/ui/tool-chips.tsx", type: "registry:ui" }],
  },
  {
    name: "bento-grid",
    type: "registry:ui",
    title: "Bento grid",
    description:
      "A grid of feature tiles built on Card, each lifting its content and revealing a cta on hover or focus-within.",
    registryDependencies: ["utils", "card"],
    files: [{ path: "registry/hokusai/ui/bento-grid.tsx", type: "registry:ui" }],
  },
  {
    name: "loading-state",
    type: "registry:ui",
    title: "Loading state",
    description:
      "A status for work with no progress to measure: nine dots pulse in a wavefront beside a shimmering label and a live elapsed timer.",
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/loading-state.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/loading-state.css",
  },
  {
    name: "thinking-state",
    type: "registry:ui",
    title: "Thinking state",
    description:
      "An agent's reasoning trace: a header naming what it is doing, expandable into the steps behind it.",
    registryDependencies: ["utils", "collapsible", "spinner"],
    files: [{ path: "registry/hokusai/ui/thinking-state.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/thinking-state.css",
  },
  {
    name: "task-rows",
    type: "registry:ui",
    title: "Task rows",
    description:
      "A bordered list of task rows, each with a status badge and an expandable detail panel.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils", "accordion", "badge", "spinner"],
    files: [{ path: "registry/hokusai/ui/task-rows.tsx", type: "registry:ui" }],
  },
  {
    name: "approval-card",
    type: "registry:ui",
    title: "Approval card",
    description:
      "One human-in-the-loop question at a time, built on Fieldset with a radio or checkbox group.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils", "card", "badge", "button", "field", "radio-group", "checkbox"],
    files: [{ path: "registry/hokusai/ui/approval-card.tsx", type: "registry:ui" }],
  },
  {
    name: "prompt-bar",
    type: "registry:ui",
    title: "Prompt bar",
    description: "A message composer: a textarea that grows with its content and a Send button.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "button", "kbd"],
    files: [{ path: "registry/hokusai/ui/prompt-bar.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/prompt-bar.css",
  },
  {
    name: "alert",
    type: "registry:ui",
    title: "Alert",
    description:
      "An inline message about the page or a form: a tone disc, a title, a detail, an action and a dismiss.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/alert.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/alert.css",
  },
  {
    name: "input-group",
    type: "registry:ui",
    title: "Input group",
    description:
      "One text field with addons inside its border: an icon, a prefix or suffix, a button or a keyboard hint.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils", "button"],
    files: [{ path: "registry/hokusai/ui/input-group.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/input-group.css",
  },
  {
    name: "stepper",
    type: "registry:ui",
    title: "Stepper",
    description:
      "Where a multi-step flow is: numbered steps joined by a line, done ones ticked, the current one ringed.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/stepper.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/stepper.css",
  },
  {
    name: "chip",
    type: "registry:ui",
    title: "Chip",
    description:
      "A removable chip for an applied filter, a recipient, a tag or an attachment, popping in and out.",
    dependencies: ["class-variance-authority", "lucide-react"],
    registryDependencies: ["utils"],
    files: [
      { path: "registry/hokusai/ui/chip.tsx", type: "registry:ui" },
      { path: "registry/hokusai/ui/chip-variants.ts", type: "registry:ui" },
    ],
    css: "registry/hokusai/ui/chip.css",
  },
  {
    name: "file-drop-zone",
    type: "registry:ui",
    title: "File drop zone",
    description:
      "A place to drop files or click to browse, checking type, size and count, with drag and error states.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/file-drop-zone.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/file-drop-zone.css",
  },
  {
    name: "sortable-list",
    type: "registry:ui",
    title: "Sortable list",
    description:
      "A list people put in their own order, by dragging a handle or by keyboard, with every step announced.",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/sortable-list.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/sortable-list.css",
  },
  {
    name: "composer",
    type: "registry:ui",
    title: "Composer",
    description:
      "A message composer for a chat or an agent: a growing field, attachments, a footer of tools, and Send that turns into Stop.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "button", "chip"],
    files: [{ path: "registry/hokusai/ui/composer.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/composer.css",
  },
  {
    name: "chart",
    type: "registry:ui",
    title: "Chart",
    description:
      "A small chart that wears the preset: line, area, bar, pie or donut on Recharts, with series in the chart colours, a token tooltip and a data table for assistive tech.",
    dependencies: ["@base-ui/react", "recharts", "react-is"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/chart.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/chart.css",
  },
  {
    name: "native-select",
    type: "registry:ui",
    title: "Native select",
    description:
      "A styled native select in the Input's sizes and tokens: the browser's and phone's own picker, letter type-ahead and option groups, labelled and validated by a Field.",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ path: "registry/hokusai/ui/native-select.tsx", type: "registry:ui" }],
    css: "registry/hokusai/ui/native-select.css",
  },
  {
    name: "skill",
    type: "registry:item",
    title: "Hokusai agent skill",
    description: "Teaches coding agents to build with Hokusai's tokens, motion and components.",
    files: [
      {
        path: "skills/hokusai/SKILL.md",
        type: "registry:file",
        target: "~/.claude/skills/hokusai/SKILL.md",
      },
      {
        path: "skills/hokusai/references/tokens.md",
        type: "registry:file",
        target: "~/.claude/skills/hokusai/references/tokens.md",
      },
      {
        path: "skills/hokusai/references/patterns.md",
        type: "registry:file",
        target: "~/.claude/skills/hokusai/references/patterns.md",
      },
      {
        path: "skills/hokusai/references/defaults.md",
        type: "registry:file",
        target: "~/.claude/skills/hokusai/references/defaults.md",
      },
    ],
    docs: "The Hokusai skill is in .claude/skills/hokusai. Other agents: copy that folder to wherever your agent reads skills.",
  },
  ...blockItems,
]
