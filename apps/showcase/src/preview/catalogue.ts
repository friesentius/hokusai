import type { ComponentType } from "react"

import { sourceItems } from "../../../../registry/items.ts"
import type { Route } from "../routes.ts"

import {
  AccordionBlock,
  AlertDialogBlock,
  ApprovalCardBlock,
  PromptBarBlock,
  AlertBlock,
  ChartBlock,
  ComposerBlock,
  SortableListBlock,
  FileDropZoneBlock,
  ChipBlock,
  StepperBlock,
  InputGroupBlock,
  AnimatedGridPatternBlock,
  AspectRatioBlock,
  AuroraTextBlock,
  BreadcrumbBlock,
  CalendarBlock,
  CarouselBlock,
  CollapsibleBlock,
  AvatarBlock,
  BadgeBlock,
  BorderBeamBlock,
  ButtonsBlock,
  CardBlock,
  CheckboxBlock,
  ComboboxBlock,
  CommandPaletteBlock,
  ContextMenuBlock,
  DatePickerBlock,
  DialogBlock,
  DrawerBlock,
  EmptyStateBlock,
  FieldBlock,
  HoverCardBlock,
  InputsBlock,
  InteractiveHoverButtonBlock,
  MagicCardBlock,
  MenuBlock,
  MenubarBlock,
  NavigationMenuBlock,
  NumberTickerBlock,
  OneTimeCodeInputBlock,
  PaginationBlock,
  PopoverBlock,
  ProgressBlock,
  RadioBlock,
  KbdBlock,
  MarqueeBlock,
  RainbowButtonBlock,
  ResizableBlock,
  RetroGridBlock,
  ScrollAreaBlock,
  SelectBlock,
  SeparatorBlock,
  SheetBlock,
  ShimmerButtonBlock,
  StreamingTextBlock,
  SidebarBlock,
  SpinnerBlock,
  SkeletonBlock,
  SliderBlock,
  SwitchBlock,
  TableBlock,
  TabsBlock,
  TextAnimateBlock,
  TextareaBlock,
  ToastBlock,
  ToggleGroupBlock,
  ToolChipsBlock,
  BentoGridBlock,
  LoadingStateBlock,
  ThinkingStateBlock,
  TaskRowsBlock,
  TooltipBlock,
} from "./blocks.tsx"

export const groups = ["Actions", "Forms", "Navigation", "Overlays", "Display", "Effects"] as const

export type Group = (typeof groups)[number]

/** The batch each component shipped in. A new batch only tags its own entries. */
export const batches: Record<number, string> = {
  0: "Foundation",
  1: "Batch 1",
  2: "Batch 2",
  3: "Batch 3",
  4: "Batch 4",
  5: "Batch 5",
  6: "Batch 6",
}

export interface Entry {
  slug: string
  title: string
  /** One line on what it is for. */
  summary: string
  group: Group
  batch: number
  /** Whether its examples need the full width of the page. */
  wide?: boolean
  Demo: ComponentType
}

export const catalogue: readonly Entry[] = [
  {
    slug: "button",
    title: "Button",
    summary: "Six variants and six sizes, with the preset's press and focus.",
    group: "Actions",
    batch: 0,
    wide: true,
    Demo: ButtonsBlock,
  },
  {
    slug: "toggle-group",
    title: "Toggle group",
    summary: "Buttons that stay pressed: a view switch, combined filters, a toolbar.",
    group: "Actions",
    batch: 3,
    Demo: ToggleGroupBlock,
  },
  {
    slug: "field",
    title: "Field",
    summary: "A label, a hint and an error wired to any control, with validation.",
    group: "Forms",
    batch: 1,
    Demo: FieldBlock,
  },
  {
    slug: "input",
    title: "Input",
    summary: "One line of text.",
    group: "Forms",
    batch: 0,
    Demo: InputsBlock,
  },
  {
    slug: "textarea",
    title: "Textarea",
    summary: "Several lines of text that grow with what is typed.",
    group: "Forms",
    batch: 1,
    Demo: TextareaBlock,
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    summary: "An independent yes or no, alone or in a group with select all.",
    group: "Forms",
    batch: 1,
    Demo: CheckboxBlock,
  },
  {
    slug: "radio-group",
    title: "Radio group",
    summary: "One choice from a few options shown side by side.",
    group: "Forms",
    batch: 1,
    Demo: RadioBlock,
  },
  {
    slug: "switch",
    title: "Switch",
    summary: "A setting that takes effect at once.",
    group: "Forms",
    batch: 1,
    Demo: SwitchBlock,
  },
  {
    slug: "select",
    title: "Select",
    summary: "One choice from a list too long for radios.",
    group: "Forms",
    batch: 1,
    Demo: SelectBlock,
  },
  {
    slug: "combobox",
    title: "Combobox",
    summary: "One or several choices from a long list you type to narrow.",
    group: "Forms",
    batch: 4,
    Demo: ComboboxBlock,
  },
  {
    slug: "slider",
    title: "Slider",
    summary: "A value or a range where the rough position matters most.",
    group: "Forms",
    batch: 3,
    Demo: SliderBlock,
  },
  {
    slug: "dialog",
    title: "Dialog",
    summary: "A modal surface for a decision or a short task.",
    group: "Overlays",
    batch: 0,
    Demo: DialogBlock,
  },
  {
    slug: "alert-dialog",
    title: "Alert dialog",
    summary: "A question that must be answered before going on.",
    group: "Overlays",
    batch: 4,
    Demo: AlertDialogBlock,
  },
  {
    slug: "sheet",
    title: "Sheet",
    summary: "A panel that slides in from an edge for detail or a short task.",
    group: "Overlays",
    batch: 4,
    Demo: SheetBlock,
  },
  {
    slug: "popover",
    title: "Popover",
    summary: "Interactive content anchored to a button.",
    group: "Overlays",
    batch: 2,
    Demo: PopoverBlock,
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    summary: "A short label on hover and keyboard focus.",
    group: "Overlays",
    batch: 2,
    Demo: TooltipBlock,
  },
  {
    slug: "menu",
    title: "Menu",
    summary: "A list of actions behind one button.",
    group: "Overlays",
    batch: 2,
    Demo: MenuBlock,
  },
  {
    slug: "toast",
    title: "Toast",
    summary: "A brief confirmation of something that happened.",
    group: "Overlays",
    batch: 2,
    Demo: ToastBlock,
  },
  {
    slug: "progress",
    title: "Progress",
    summary: "How far a task that takes a while has got.",
    group: "Display",
    batch: 4,
    wide: true,
    Demo: ProgressBlock,
  },
  {
    slug: "skeleton",
    title: "Skeleton",
    summary: "Placeholders in the shape of content on its way.",
    group: "Display",
    batch: 4,
    wide: true,
    Demo: SkeletonBlock,
  },
  {
    slug: "card",
    title: "Card",
    summary: "The raised surface every group of content sits on.",
    group: "Display",
    batch: 3,
    wide: true,
    Demo: CardBlock,
  },
  {
    slug: "badge",
    title: "Badge",
    summary: "A short status, count or category.",
    group: "Display",
    batch: 3,
    Demo: BadgeBlock,
  },
  {
    slug: "avatar",
    title: "Avatar",
    summary: "A person or an organisation, alone or in a group.",
    group: "Display",
    batch: 3,
    Demo: AvatarBlock,
  },
  {
    slug: "accordion",
    title: "Accordion",
    summary: "Sections a reader opens one at a time.",
    group: "Display",
    batch: 3,
    Demo: AccordionBlock,
  },
  {
    slug: "table",
    title: "Table",
    summary: "Rows of records to compare, sort and select.",
    group: "Display",
    batch: 4,
    wide: true,
    Demo: TableBlock,
  },
  {
    slug: "tabs",
    title: "Tabs",
    summary: "Views of one thing, switched in place.",
    group: "Display",
    batch: 2,
    Demo: TabsBlock,
  },
  {
    slug: "separator",
    title: "Separator",
    summary: "A hairline that divides unrelated content.",
    group: "Display",
    batch: 5,
    Demo: SeparatorBlock,
  },
  {
    slug: "breadcrumb",
    title: "Breadcrumb",
    summary: "The trail of pages above the one you are on.",
    group: "Navigation",
    batch: 5,
    Demo: BreadcrumbBlock,
  },
  {
    slug: "context-menu",
    title: "Context menu",
    summary: "Actions on the element under the pointer, by a right click.",
    group: "Overlays",
    batch: 5,
    Demo: ContextMenuBlock,
  },
  {
    slug: "hover-card",
    title: "Hover card",
    summary: "A preview that opens on hover or keyboard focus of a link.",
    group: "Overlays",
    batch: 5,
    Demo: HoverCardBlock,
  },
  {
    slug: "calendar",
    title: "Calendar",
    summary: "A month grid for choosing one date.",
    group: "Forms",
    batch: 5,
    Demo: CalendarBlock,
  },
  {
    slug: "date-picker",
    title: "Date picker",
    summary: "A button that opens a calendar in a popover.",
    group: "Forms",
    batch: 5,
    Demo: DatePickerBlock,
  },
  {
    slug: "command-palette",
    title: "Command palette",
    summary: "A floating list of commands the reader filters by typing.",
    group: "Overlays",
    batch: 5,
    Demo: CommandPaletteBlock,
  },
  {
    slug: "drawer",
    title: "Drawer",
    summary: "A panel that rises from the bottom and drags down to dismiss.",
    group: "Overlays",
    batch: 5,
    Demo: DrawerBlock,
  },
  {
    slug: "one-time-code-input",
    title: "One-time code input",
    summary: "One box per digit of a code sent by text or email.",
    group: "Forms",
    batch: 5,
    Demo: OneTimeCodeInputBlock,
  },
  {
    slug: "navigation-menu",
    title: "Navigation menu",
    summary: "A site's own navigation, with one shared, resizing popup.",
    group: "Navigation",
    batch: 5,
    wide: true,
    Demo: NavigationMenuBlock,
  },
  {
    slug: "menubar",
    title: "Menubar",
    summary: "A row of menus, like an application's File, Edit, View.",
    group: "Navigation",
    batch: 5,
    Demo: MenubarBlock,
  },
  {
    slug: "sidebar",
    title: "Sidebar",
    summary: "A column of navigation beside the page, collapsible to icons.",
    group: "Navigation",
    batch: 5,
    wide: true,
    Demo: SidebarBlock,
  },
  {
    slug: "pagination",
    title: "Pagination",
    summary: "Page links for a run too long for one screen.",
    group: "Navigation",
    batch: 5,
    Demo: PaginationBlock,
  },
  {
    slug: "collapsible",
    title: "Collapsible",
    summary: "One section a reader opens and closes by itself.",
    group: "Display",
    batch: 5,
    Demo: CollapsibleBlock,
  },
  {
    slug: "empty-state",
    title: "Empty state",
    summary: "A placeholder for a list, table or search with nothing in it.",
    group: "Display",
    batch: 5,
    Demo: EmptyStateBlock,
  },
  {
    slug: "scroll-area",
    title: "Scroll area",
    summary: "A region that scrolls under a thin overlaid scrollbar.",
    group: "Display",
    batch: 5,
    Demo: ScrollAreaBlock,
  },
  {
    slug: "resizable",
    title: "Resizable",
    summary: "Panels that trade space on a dragged handle between them.",
    group: "Display",
    batch: 5,
    Demo: ResizableBlock,
  },
  {
    slug: "carousel",
    title: "Carousel",
    summary: "A region of slides stepped through one at a time.",
    group: "Display",
    batch: 5,
    Demo: CarouselBlock,
  },
  {
    slug: "aspect-ratio",
    title: "Aspect ratio",
    summary: "Holds a shape for an image, a video or an embed.",
    group: "Display",
    batch: 5,
    Demo: AspectRatioBlock,
  },
  {
    slug: "spinner",
    title: "Spinner",
    summary: "A turning ring for a wait too short to measure.",
    group: "Display",
    batch: 5,
    Demo: SpinnerBlock,
  },
  {
    slug: "kbd",
    title: "Kbd",
    summary: "A keyboard key or shortcut, beside what it triggers.",
    group: "Display",
    batch: 5,
    Demo: KbdBlock,
  },
  {
    slug: "marquee",
    title: "Marquee",
    summary: "A row of content that scrolls past without end: logos, a ticker.",
    group: "Effects",
    batch: 5,
    Demo: MarqueeBlock,
  },
  {
    slug: "border-beam",
    title: "Border beam",
    summary: "A point of light that travels the border of whatever it sits in.",
    group: "Effects",
    batch: 5,
    Demo: BorderBeamBlock,
  },
  {
    slug: "shimmer-button",
    title: "Shimmer button",
    summary: "A Button with a light panning across its border ring on a loop.",
    group: "Effects",
    batch: 5,
    Demo: ShimmerButtonBlock,
  },
  {
    slug: "rainbow-button",
    title: "Rainbow button",
    summary: "A Button with a multi-hue band panning across its border on a loop.",
    group: "Effects",
    batch: 5,
    Demo: RainbowButtonBlock,
  },
  {
    slug: "aurora-text",
    title: "Aurora text",
    summary: "Text coloured by a slow-moving aurora of hue, for a headline accent.",
    group: "Effects",
    batch: 5,
    Demo: AuroraTextBlock,
  },
  {
    slug: "retro-grid",
    title: "Retro grid",
    summary: "A grid of lines tilted into the distance, scrolling forward on a loop.",
    group: "Effects",
    batch: 5,
    Demo: RetroGridBlock,
  },
  {
    slug: "animated-grid-pattern",
    title: "Animated grid pattern",
    summary: "A grid of lines with a handful of its squares quietly flashing on their own loop.",
    group: "Effects",
    batch: 5,
    Demo: AnimatedGridPatternBlock,
  },
  {
    slug: "interactive-hover-button",
    title: "Interactive hover button",
    summary:
      "A Button whose surface fills with the accent colour in a growing circle on hover or focus.",
    group: "Effects",
    batch: 5,
    Demo: InteractiveHoverButtonBlock,
  },
  {
    slug: "text-animate",
    title: "Text animate",
    summary: "Text that animates in word by word with a staggered rise and fade.",
    group: "Effects",
    batch: 5,
    Demo: TextAnimateBlock,
  },
  {
    slug: "number-ticker",
    title: "Number ticker",
    summary: "A number that counts up to its value once scrolled into view.",
    group: "Effects",
    batch: 5,
    Demo: NumberTickerBlock,
  },
  {
    slug: "streaming-text",
    title: "Streaming text",
    summary: "Text that reveals grapheme by grapheme as it arrives, like a model's response.",
    group: "Effects",
    batch: 5,
    Demo: StreamingTextBlock,
  },
  {
    slug: "magic-card",
    title: "Magic card",
    summary: "A Card with a glow that traces its border near the pointer.",
    group: "Effects",
    batch: 5,
    Demo: MagicCardBlock,
  },
  {
    slug: "tool-chips",
    title: "Tool chips",
    summary: "A row of small pills naming an agent's tool calls, status-first.",
    group: "Effects",
    batch: 5,
    Demo: ToolChipsBlock,
  },
  {
    slug: "bento-grid",
    title: "Bento grid",
    summary: "A grid of feature tiles, each lifting its content and revealing a cta on hover.",
    group: "Effects",
    batch: 5,
    wide: true,
    Demo: BentoGridBlock,
  },
  {
    slug: "loading-state",
    title: "Loading state",
    summary: "Nine dots pulse in a wavefront beside a shimmering label and a live elapsed timer.",
    group: "Effects",
    batch: 5,
    Demo: LoadingStateBlock,
  },
  {
    slug: "thinking-state",
    title: "Thinking state",
    summary: "An agent's reasoning trace, expandable into the steps behind it.",
    group: "Effects",
    batch: 5,
    Demo: ThinkingStateBlock,
  },
  {
    slug: "task-rows",
    title: "Task rows",
    summary: "A bordered list of task rows, each with a status badge and expandable detail.",
    group: "Effects",
    batch: 5,
    Demo: TaskRowsBlock,
  },
  {
    slug: "approval-card",
    title: "Approval card",
    summary:
      "One human-in-the-loop question at a time, built on Fieldset and a radio or checkbox group.",
    group: "Effects",
    batch: 5,
    Demo: ApprovalCardBlock,
  },
  {
    slug: "prompt-bar",
    title: "Prompt bar",
    summary: "A message composer: a textarea that grows with its content and a Send button.",
    group: "Effects",
    batch: 5,
    Demo: PromptBarBlock,
  },
  {
    slug: "alert",
    title: "Alert",
    summary: "An inline message about the page or a form, with a tone, an action and a dismiss.",
    group: "Display",
    batch: 6,
    Demo: AlertBlock,
  },
  {
    slug: "input-group",
    title: "Input group",
    summary: "One field with an icon, a prefix or suffix, a button or a hint inside its border.",
    group: "Forms",
    batch: 6,
    Demo: InputGroupBlock,
  },
  {
    slug: "stepper",
    title: "Stepper",
    summary:
      "Where a multi-step flow is: numbered steps joined by a line that fills as each is done.",
    group: "Navigation",
    batch: 6,
    Demo: StepperBlock,
  },
  {
    slug: "chip",
    title: "Chip",
    summary: "A value someone chose and can take back: a filter, a recipient, a tag.",
    group: "Display",
    batch: 6,
    Demo: ChipBlock,
  },
  {
    slug: "file-drop-zone",
    title: "File drop zone",
    summary: "Drop files or click to browse, with type, size and count limits and clear refusals.",
    group: "Forms",
    batch: 6,
    Demo: FileDropZoneBlock,
  },
  {
    slug: "sortable-list",
    title: "Sortable list",
    summary:
      "A list people reorder by dragging a handle or with the keyboard, every step announced.",
    group: "Display",
    batch: 6,
    Demo: SortableListBlock,
  },
  {
    slug: "composer",
    title: "Composer",
    summary:
      "A chat message composer: a growing field, attachments, tools, and Send that turns into Stop.",
    group: "Forms",
    batch: 6,
    Demo: ComposerBlock,
  },
  {
    slug: "chart",
    title: "Chart",
    summary:
      "Line, area and bar charts in the preset's chart colours, with a tooltip and a data table.",
    group: "Display",
    batch: 6,
    Demo: ChartBlock,
  },
]

/** The most recent batch: the one the "New" page and badges show. */
export const latestBatch = Math.max(...catalogue.map((entry) => entry.batch))

export const latestName = batches[latestBatch] ?? `Batch ${latestBatch}`

const byRegistryOrder = (a: Entry, b: Entry) =>
  sourceItems.findIndex((item) => item.name === a.slug) -
  sourceItems.findIndex((item) => item.name === b.slug)

/** The newest batch's components, in the order the registry lists them. */
export const latest = catalogue
  .filter((entry) => entry.batch === latestBatch && entry.group !== "Effects")
  .toSorted(byRegistryOrder)

/** The newest batch's effects, in the order the registry lists them. */
export const latestEffects = catalogue
  .filter((entry) => entry.batch === latestBatch && entry.group === "Effects")
  .toSorted(byRegistryOrder)

/** Where a component came from, for its page's eyebrow. */
export function provenance(entry: Entry): string {
  return entry.batch === 0
    ? `${entry.group}, from the foundation`
    : `${entry.group}, added in ${(batches[entry.batch] ?? `batch ${entry.batch}`).toLowerCase()}`
}

export function entryNamed(slug: string): Entry | undefined {
  return catalogue.find((entry) => entry.slug === slug)
}

/** The pages along the top of the preview, in order. */
export const pages: Array<{ route: Route; label: string }> = [
  { route: { page: "overview" }, label: "Overview" },
  { route: { page: "components" }, label: "Components" },
  { route: { page: "new" }, label: `New in ${latestName.toLowerCase()}` },
  ...(latestEffects.length > 0
    ? [{ route: { page: "new-effects" } as Route, label: `Effects in ${latestName.toLowerCase()}` }]
    : []),
  { route: { page: "foundations" }, label: "Foundations" },
]

/** Whether a page link is the current page, or holds it. */
export function isCurrent(link: Route, route: Route): boolean {
  if (link.page === "components") return route.page === "components" || route.page === "component"
  return link.page === route.page
}
