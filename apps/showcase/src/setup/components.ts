import type { ComponentType } from "react"

import type { DefaultsComponent } from "../../../../registry/defaults.ts"
import type { ComponentToken } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import {
  AccordionTokens,
  AlertTokens,
  AvatarTokens,
  BadgeTokens,
  BentoGridTokens,
  BorderBeamTokens,
  ButtonTokens,
  CalendarTokens,
  CardTokens,
  CarouselTokens,
  ChartTokens,
  CheckboxTokens,
  ChipTokens,
  ComposerTokens,
  DialogTokens,
  DrawerTokens,
  FileDropZoneTokens,
  InputTokens,
  KbdTokens,
  LoadingStateTokens,
  MagicCardTokens,
  PopoverTokens,
  ProgressTokens,
  RadioTokens,
  ScrollAreaTokens,
  SelectTokens,
  SheetTokens,
  SidebarTokens,
  SkeletonTokens,
  SliderTokens,
  SortableListTokens,
  StepperTokens,
  SwitchTokens,
  TableTokens,
  TabsTokens,
  ToggleGroupTokens,
} from "../panel/componentTokens.tsx"
import type { Group } from "../preview/catalogue.ts"

/**
 * One entry per component that has a setting, under the showcase catalogue's own slug, group
 * and order of groups, so the setup's Components step and the showcase share one vocabulary.
 * Every component token and every configurable default belongs to exactly one entry
 * (tests/setup-components.test.ts holds it to that).
 */
export interface ComponentEntry {
  /** The component's slug in the showcase catalogue. */
  id: string
  title: string
  group: Group
  /** What else the component's settings reach, or which component it follows when unset. */
  note?: string
  /** The component's own tokens, in the order its controls show them. */
  tokens: readonly ComponentToken[]
  /** The controls for those tokens. */
  Controls?: ComponentType<{ builder: Builder }>
  /** The component's entry in the defaults catalogue, if it has one. */
  defaults?: DefaultsComponent
}

export const componentEntries: readonly ComponentEntry[] = [
  {
    id: "button",
    title: "Button",
    group: "Actions",
    tokens: ["button-radius", "button-shadow", "button-border"],
    Controls: ButtonTokens,
    defaults: "button",
  },
  {
    id: "toggle-group",
    title: "Toggle group",
    group: "Actions",
    tokens: ["toggle-group-radius"],
    Controls: ToggleGroupTokens,
    defaults: "toggle-group",
  },
  {
    id: "input",
    title: "Input",
    group: "Forms",
    note: "Text fields, textareas, select triggers, native selects and comboboxes. The fill and resting shadow also reach checkboxes, radios and switches.",
    tokens: ["input-radius", "input-background", "input-shadow"],
    Controls: InputTokens,
    defaults: "input",
  },
  {
    id: "select",
    title: "Select",
    group: "Forms",
    note: "The trigger is a field, so it takes the corners, fill and shadow of Input.",
    tokens: ["select-radius", "select-shadow"],
    Controls: SelectTokens,
    defaults: "select",
  },
  {
    id: "checkbox",
    title: "Checkbox",
    group: "Forms",
    tokens: ["checkbox-radius"],
    Controls: CheckboxTokens,
  },
  {
    id: "radio-group",
    title: "Radio group",
    group: "Forms",
    tokens: ["radio-radius"],
    Controls: RadioTokens,
  },
  {
    id: "switch",
    title: "Switch",
    group: "Forms",
    tokens: ["switch-radius", "switch-press-thumb"],
    Controls: SwitchTokens,
    defaults: "switch",
  },
  {
    id: "slider",
    title: "Slider",
    group: "Forms",
    tokens: ["slider-radius"],
    Controls: SliderTokens,
  },
  {
    id: "calendar",
    title: "Calendar and date picker",
    group: "Forms",
    note: "The date picker opens the same calendar, so it follows these too.",
    tokens: ["calendar-month-motion", "calendar-month-motion-axis"],
    Controls: CalendarTokens,
    defaults: "calendar",
  },
  {
    id: "composer",
    title: "Composer",
    group: "Forms",
    tokens: ["composer-radius"],
    Controls: ComposerTokens,
  },
  {
    id: "file-drop-zone",
    title: "File drop zone",
    group: "Forms",
    tokens: ["file-drop-zone-radius"],
    Controls: FileDropZoneTokens,
  },
  {
    id: "sidebar",
    title: "Sidebar",
    group: "Navigation",
    tokens: ["sidebar-width"],
    Controls: SidebarTokens,
  },
  {
    id: "stepper",
    title: "Stepper",
    group: "Navigation",
    tokens: ["stepper-radius"],
    Controls: StepperTokens,
  },
  {
    id: "dialog",
    title: "Dialog",
    group: "Overlays",
    note: "Dialogs and alert dialogs. Sheet and Drawer follow its corners when unset.",
    tokens: ["dialog-radius", "dialog-shadow", "dialog-width"],
    Controls: DialogTokens,
  },
  {
    id: "sheet",
    title: "Sheet",
    group: "Overlays",
    tokens: ["sheet-width", "sheet-radius", "sheet-inset"],
    Controls: SheetTokens,
    defaults: "sheet",
  },
  {
    id: "drawer",
    title: "Drawer",
    group: "Overlays",
    tokens: ["drawer-radius"],
    Controls: DrawerTokens,
  },
  {
    id: "popover",
    title: "Popover",
    group: "Overlays",
    note: "One floating surface: popovers, menus, tooltips and toasts, and the lists of Select unless it sets its own.",
    tokens: ["popover-radius", "popover-shadow"],
    Controls: PopoverTokens,
  },
  {
    id: "tooltip",
    title: "Tooltip",
    group: "Overlays",
    note: "Its corners and shadow are those of Popover.",
    tokens: [],
    defaults: "tooltip",
  },
  {
    id: "toast",
    title: "Toast",
    group: "Overlays",
    note: "Its corners and shadow are those of Popover.",
    tokens: [],
    defaults: "toast",
  },
  {
    id: "card",
    title: "Card",
    group: "Display",
    tokens: ["card-radius", "card-shadow"],
    Controls: CardTokens,
    defaults: "card",
  },
  {
    id: "badge",
    title: "Badge",
    group: "Display",
    tokens: ["badge-radius"],
    Controls: BadgeTokens,
    defaults: "badge",
  },
  {
    id: "chip",
    title: "Chip",
    group: "Display",
    tokens: ["chip-radius"],
    Controls: ChipTokens,
    defaults: "chip",
  },
  {
    id: "avatar",
    title: "Avatar",
    group: "Display",
    tokens: ["avatar-radius"],
    Controls: AvatarTokens,
    defaults: "avatar",
  },
  {
    id: "tabs",
    title: "Tabs",
    group: "Display",
    tokens: ["tabs-radius"],
    Controls: TabsTokens,
    defaults: "tabs",
  },
  {
    id: "accordion",
    title: "Accordion",
    group: "Display",
    tokens: ["accordion-radius"],
    Controls: AccordionTokens,
    defaults: "accordion",
  },
  {
    id: "table",
    title: "Table",
    group: "Display",
    tokens: ["table-row-height", "table-sort-motion"],
    Controls: TableTokens,
  },
  {
    id: "chart",
    title: "Chart",
    group: "Display",
    tokens: ["chart-radius", "chart-bar-shadow"],
    Controls: ChartTokens,
  },
  {
    id: "carousel",
    title: "Carousel",
    group: "Display",
    tokens: ["carousel-nav-hover-motion", "carousel-nav-press-motion"],
    Controls: CarouselTokens,
  },
  {
    id: "alert",
    title: "Alert",
    group: "Display",
    tokens: ["alert-radius"],
    Controls: AlertTokens,
  },
  {
    id: "progress",
    title: "Progress",
    group: "Display",
    tokens: ["progress-radius"],
    Controls: ProgressTokens,
  },
  {
    id: "skeleton",
    title: "Skeleton",
    group: "Display",
    tokens: ["skeleton-radius", "skeleton-sweep"],
    Controls: SkeletonTokens,
  },
  { id: "kbd", title: "Kbd", group: "Display", tokens: ["kbd-radius"], Controls: KbdTokens },
  {
    id: "scroll-area",
    title: "Scroll area",
    group: "Display",
    tokens: ["scroll-area-radius"],
    Controls: ScrollAreaTokens,
  },
  {
    id: "sortable-list",
    title: "Sortable list",
    group: "Display",
    tokens: ["sortable-list-radius"],
    Controls: SortableListTokens,
  },
  {
    id: "border-beam",
    title: "Border beam",
    group: "Effects",
    tokens: ["border-beam-radius"],
    Controls: BorderBeamTokens,
  },
  {
    id: "magic-card",
    title: "Magic card",
    group: "Effects",
    tokens: ["magic-card-size"],
    Controls: MagicCardTokens,
  },
  {
    id: "bento-grid",
    title: "Bento grid",
    group: "Effects",
    tokens: ["bento-grid-row"],
    Controls: BentoGridTokens,
  },
  {
    id: "loading-state",
    title: "Loading state",
    group: "Effects",
    tokens: ["loading-state-radius"],
    Controls: LoadingStateTokens,
  },
]
