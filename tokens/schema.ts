/**
 * The Hokusai token contract: every token a preset sets, with its group,
 * kind and meaning. Presets, the registry build, the showcase builder, the
 * agent skill's token reference and the tests all read this one list.
 */

export const colorTokens = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "success",
  "success-foreground",
  "warning",
  "warning-foreground",
  "info",
  "info-foreground",
  "border",
  "input",
  "control",
  "ring",
  "overlay",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
] as const

export const elevationTokens = [
  "elevation-control",
  "elevation-raised",
  "elevation-overlay",
  "elevation-modal",
] as const

export const sharedTokens = [
  "radius",
  "spacing",
  "typeface-sans",
  "typeface-heading",
  "typeface-mono",
  "heading-weight",
  "heading-tracking",
  "motion-fast",
  "motion-base",
  "motion-slow",
  "motion-ease-standard",
  "motion-ease-enter",
  "motion-ease-exit",
  "motion-pop-scale",
  "motion-distance",
  "motion-press-scale",
  "motion-press-offset",
  "focus-width",
  "focus-offset",
] as const

/**
 * Component tokens are optional. When unset, each component falls back to the
 * global token named in its fallback, so a preset only sets the ones it
 * wants to change.
 */
export const componentTokens = [
  "button-radius",
  "button-shadow",
  "button-border",
  "input-radius",
  "input-background",
  "input-shadow",
  "checkbox-radius",
  "radio-radius",
  "switch-radius",
  "switch-press-thumb",
  "popover-radius",
  "popover-shadow",
  "select-radius",
  "select-shadow",
  "tabs-radius",
  "dialog-radius",
  "dialog-shadow",
  "dialog-width",
  "sheet-width",
  "sheet-radius",
  "sheet-inset",
  "card-radius",
  "card-shadow",
  "badge-radius",
  "avatar-radius",
  "accordion-radius",
  "slider-radius",
  "toggle-group-radius",
  "table-row-height",
  "progress-radius",
  "skeleton-radius",
  "table-sort-motion",
  "skeleton-sweep",
  "kbd-radius",
  "scroll-area-radius",
  "drawer-radius",
  "sidebar-width",
  "border-beam-radius",
  "magic-card-size",
  "bento-grid-row",
  "loading-state-radius",
  "calendar-month-motion",
  "calendar-month-motion-axis",
  "carousel-nav-hover-motion",
  "carousel-nav-press-motion",
  "alert-radius",
  "stepper-radius",
  "chip-radius",
  "file-drop-zone-radius",
  "sortable-list-radius",
  "composer-radius",
  "chart-radius",
  "chart-bar-shadow",
] as const

export type ColorToken = (typeof colorTokens)[number]
export type ElevationToken = (typeof elevationTokens)[number]
export type ModeToken = ColorToken | ElevationToken
export type SharedToken = (typeof sharedTokens)[number]
export type ComponentToken = (typeof componentTokens)[number]
export type TokenName = ModeToken | SharedToken | ComponentToken

export type TokenGroup =
  "color" | "elevation" | "radius" | "density" | "typography" | "motion" | "focus" | "component"

export type TokenKind =
  "color" | "shadow" | "length" | "number" | "duration" | "easing" | "font" | "weight" | "keyword"

export interface TokenDefinition {
  name: TokenName
  group: TokenGroup
  kind: TokenKind
  /** Whether the value differs between light and dark mode. */
  perMode: boolean
  description: string
  /** For component tokens: what the component uses when the token is unset. */
  fallback?: string
}

const color = (name: ColorToken, description: string): TokenDefinition => ({
  name,
  group: "color",
  kind: "color",
  perMode: true,
  description,
})

export const tokens: readonly TokenDefinition[] = [
  color("background", "Page canvas."),
  color("foreground", "Default text on the canvas."),
  color("card", "Raised surfaces that sit in the page: cards, panels, list groups."),
  color("card-foreground", "Text on card."),
  color("popover", "Floating surfaces: dialogs, menus, popovers, tooltips."),
  color("popover-foreground", "Text on popover."),
  color("primary", "The brand and the one main action on a screen."),
  color("primary-foreground", "Text and icons on primary."),
  color("secondary", "Quiet filled actions that sit beside a primary one."),
  color("secondary-foreground", "Text on secondary."),
  color("muted", "Subdued fills: wells, disabled fields, table stripes."),
  color("muted-foreground", "Secondary text: hints, descriptions, metadata."),
  color("accent", "Interactive highlight: hover, selected and active rows or items."),
  color("accent-foreground", "Text on accent."),
  color("destructive", "Irreversible or dangerous actions and error states."),
  color("destructive-foreground", "Text on destructive."),
  color("success", "Positive status: saved, healthy, complete."),
  color("success-foreground", "Text on success."),
  color("warning", "Cautionary status that needs attention but is not an error."),
  color("warning-foreground", "Text on warning."),
  color(
    "info",
    "Informational status that needs no action and is neither good nor bad: submitted, in review, scheduled.",
  ),
  color("info-foreground", "Text on info."),
  color("border", "Hairlines and outlines of surfaces, dividers."),
  color("input", "Borders of form fields, a step stronger than border."),
  color(
    "control",
    "Outlines of checkboxes, radios and switches while off, slider rails, and progress tracks and bars. Their outline is the only sign of them, so it reaches 3:1 on every surface.",
  ),
  color("ring", "Keyboard focus outline."),
  color("overlay", "Backdrop behind modal surfaces."),
  color(
    "chart-1",
    "First data series in a chart, and the colour of a chart with one. The five chart colours are taken in order, never by rank; each reaches 3:1 on every surface and its neighbours stay apart with colour vision deficiency.",
  ),
  color("chart-2", "Second data series in a chart."),
  color("chart-3", "Third data series in a chart."),
  color("chart-4", "Fourth data series in a chart."),
  color("chart-5", "Fifth data series in a chart."),
  {
    name: "elevation-control",
    group: "elevation",
    kind: "shadow",
    perMode: true,
    description: "Resting shadow of buttons and fields.",
  },
  {
    name: "elevation-raised",
    group: "elevation",
    kind: "shadow",
    perMode: true,
    description: "Cards and other surfaces raised off the page.",
  },
  {
    name: "elevation-overlay",
    group: "elevation",
    kind: "shadow",
    perMode: true,
    description: "Menus, popovers and other floating surfaces.",
  },
  {
    name: "elevation-modal",
    group: "elevation",
    kind: "shadow",
    perMode: true,
    description: "Dialogs and sheets above a backdrop.",
  },
  {
    name: "radius",
    group: "radius",
    kind: "length",
    perMode: false,
    description: "Base corner radius. rounded-sm to rounded-4xl scale from it.",
  },
  {
    name: "spacing",
    group: "density",
    kind: "length",
    perMode: false,
    description:
      "Density. Tailwind's spacing unit: every padding, gap and control height scales with it.",
  },
  {
    name: "typeface-sans",
    group: "typography",
    kind: "font",
    perMode: false,
    description: "Body and interface typeface (font-sans).",
  },
  {
    name: "typeface-heading",
    group: "typography",
    kind: "font",
    perMode: false,
    description: "Heading typeface (font-heading, type-heading).",
  },
  {
    name: "typeface-mono",
    group: "typography",
    kind: "font",
    perMode: false,
    description: "Code and tabular typeface (font-mono).",
  },
  {
    name: "heading-weight",
    group: "typography",
    kind: "weight",
    perMode: false,
    description: "Weight of headings and titles.",
  },
  {
    name: "heading-tracking",
    group: "typography",
    kind: "length",
    perMode: false,
    description: "Letter spacing of headings and titles.",
  },
  {
    name: "motion-fast",
    group: "motion",
    kind: "duration",
    perMode: false,
    description: "Hover, press and colour changes; every exit.",
  },
  {
    name: "motion-base",
    group: "motion",
    kind: "duration",
    perMode: false,
    description: "Entrances of popups, dialogs and menus.",
  },
  {
    name: "motion-slow",
    group: "motion",
    kind: "duration",
    perMode: false,
    description: "Large surfaces that travel: sheets, drawers, page-level reveals.",
  },
  {
    name: "motion-ease-standard",
    group: "motion",
    kind: "easing",
    perMode: false,
    description: "State changes of things already on screen.",
  },
  {
    name: "motion-ease-enter",
    group: "motion",
    kind: "easing",
    perMode: false,
    description: "Things arriving: fast start, soft landing.",
  },
  {
    name: "motion-ease-exit",
    group: "motion",
    kind: "easing",
    perMode: false,
    description: "Things leaving: gentle start, quick finish.",
  },
  {
    name: "motion-pop-scale",
    group: "motion",
    kind: "number",
    perMode: false,
    description: "Scale a popup grows from (motion-pop). 1 means fade only.",
  },
  {
    name: "motion-distance",
    group: "motion",
    kind: "length",
    perMode: false,
    description: "Distance a part travels as it enters (motion-rise).",
  },
  {
    name: "motion-press-scale",
    group: "motion",
    kind: "number",
    perMode: false,
    description: "Scale of a pressed control (motion-press). 1 means no squash.",
  },
  {
    name: "motion-press-offset",
    group: "motion",
    kind: "length",
    perMode: false,
    description: "How far a pressed control sinks, down and to the right (motion-press).",
  },
  {
    name: "focus-width",
    group: "focus",
    kind: "length",
    perMode: false,
    description: "Width of the keyboard focus outline.",
  },
  {
    name: "focus-offset",
    group: "focus",
    kind: "length",
    perMode: false,
    description: "Gap between a control and its focus outline.",
  },
  {
    name: "button-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description: "Corner radius of buttons, and of a table's sort buttons.",
    fallback: "calc(var(--radius) * 0.8)",
  },
  {
    name: "button-shadow",
    group: "component",
    kind: "shadow",
    perMode: false,
    description: "Resting shadow of filled and outline buttons.",
    fallback: "var(--elevation-control)",
  },
  {
    name: "button-border",
    group: "component",
    kind: "color",
    perMode: false,
    description:
      "Border colour of filled buttons (primary, secondary, destructive, success, warning).",
    fallback: "transparent",
  },
  {
    name: "input-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of text fields and select triggers: inputs, textareas, selects and comboboxes. A combobox's chips and buttons sit one spacing unit inside, with corners that much tighter.",
    fallback: "calc(var(--radius) * 0.8)",
  },
  {
    name: "input-background",
    group: "component",
    kind: "color",
    perMode: false,
    description:
      "Fill of form fields: inputs, textareas, native selects, comboboxes, unticked checkboxes and radios, and switches that are off.",
    fallback: "transparent",
  },
  {
    name: "input-shadow",
    group: "component",
    kind: "shadow",
    perMode: false,
    description:
      "Resting shadow of form fields: inputs, textareas, native selects, comboboxes, checkboxes, radios and switches.",
    fallback: "var(--elevation-control)",
  },
  {
    name: "checkbox-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of checkboxes. The default follows --radius but stays short of round, so a checkbox never reads as a radio.",
    fallback: "min(calc(var(--radius) * 0.5), calc(var(--spacing) * 1.25))",
  },
  {
    name: "radio-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of radio buttons. Round in every preset, which keeps a radio apart from a checkbox.",
    fallback: "9999px",
  },
  {
    name: "switch-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of switch tracks and thumbs: round in rounded presets, square in square ones.",
    fallback: "calc(var(--radius) * 9999)",
  },
  {
    name: "switch-press-thumb",
    group: "component",
    kind: "number",
    perMode: false,
    description:
      "Which part of a switch takes the press (motion-press-scale and -offset): 0 the track, like any pressable surface; 1 the thumb, while the track stays put.",
    fallback: "0",
  },
  {
    name: "popover-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of floating surfaces: popovers, menus, tooltips, toasts, the select list and the combobox list. Items inside sit one spacing unit in, with corners that much tighter.",
    fallback: "var(--radius)",
  },
  {
    name: "popover-shadow",
    group: "component",
    kind: "shadow",
    perMode: false,
    description:
      "Shadow of floating surfaces: popovers, menus, tooltips, toasts, the select list and the combobox list.",
    fallback: "var(--elevation-overlay)",
  },
  {
    name: "select-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of the select list alone. Its items sit one spacing unit inside, with corners that much tighter.",
    fallback: "var(--popover-radius, var(--radius))",
  },
  {
    name: "select-shadow",
    group: "component",
    kind: "shadow",
    perMode: false,
    description: "Shadow of the select list alone.",
    fallback: "var(--popover-shadow, var(--elevation-overlay))",
  },
  {
    name: "tabs-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of the segmented tab list. Its tabs and the sliding indicator sit one spacing unit inside, with corners that much tighter.",
    fallback: "var(--radius)",
  },
  {
    name: "dialog-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of dialogs and alert dialogs. An alert dialog's icon tile is round in rounded presets and square in square ones.",
    fallback: "calc(var(--radius) * 1.4)",
  },
  {
    name: "dialog-shadow",
    group: "component",
    kind: "shadow",
    perMode: false,
    description: "Shadow of dialogs and alert dialogs.",
    fallback: "var(--elevation-modal)",
  },
  {
    name: "dialog-width",
    group: "component",
    kind: "length",
    perMode: false,
    description: "Maximum width of the default dialog and of alert dialogs.",
    fallback: "28rem",
  },
  {
    name: "sheet-width",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Width of sheets at the inline start or end. On a narrow screen they leave twelve spacing units of the page showing; top and bottom sheets leave the same height.",
    fallback: "24rem",
  },
  {
    name: "sheet-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of sheets on the side facing the page. Unset, it follows the dialogs.",
    fallback: "var(--dialog-radius, calc(var(--radius) * 1.4))",
  },
  {
    name: "sheet-inset",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Gap between a sheet and the edge of the screen. 0 sits flush, rounded only on the side facing the page; a gap floats the sheet with every corner rounded.",
    fallback: "0px",
  },
  {
    name: "card-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of cards. A table at the top or foot of a card clips its rows to these corners.",
    fallback: "calc(var(--radius) * 1.4)",
  },
  {
    name: "card-shadow",
    group: "component",
    kind: "shadow",
    perMode: false,
    description: "Resting shadow of cards. An interactive card takes the overlay shadow on hover.",
    fallback: "var(--elevation-raised)",
  },
  {
    name: "badge-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description: "Corner radius of badges: round in rounded presets, square in square ones.",
    fallback: "calc(var(--radius) * 9999)",
  },
  {
    name: "avatar-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of avatars, the count that ends a group and skeleton avatars: round in rounded presets, square in square ones.",
    fallback: "calc(var(--radius) * 9999)",
  },
  {
    name: "accordion-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a contained accordion. Each heading's focus ring sits two spacing units inside, with corners that much tighter.",
    fallback: "calc(var(--radius) * 1.4)",
  },
  {
    name: "slider-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of slider rails, ranges and thumbs: round in rounded presets, square in square ones.",
    fallback: "calc(var(--radius) * 9999)",
  },
  {
    name: "toggle-group-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of toggle groups. Unset, it follows the segmented tab list, the same control. A segmented group's toggles sit one spacing unit inside, with corners that much tighter.",
    fallback: "var(--tabs-radius, var(--radius))",
  },
  {
    name: "table-row-height",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Height of table rows: comfortable by default, `calc(var(--spacing) * 9)` for dense. The header row is two spacing units shorter, and at least eight tall. A table's `density` sets it for one table.",
    fallback: "calc(var(--spacing) * 12)",
  },
  {
    name: "progress-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of progress tracks and bars: round in rounded presets, square in square ones.",
    fallback: "calc(var(--radius) * 9999)",
  },
  {
    name: "skeleton-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of skeleton lines and blocks. A skeleton avatar keeps the avatar's corners; a card placeholder is a Card.",
    fallback: "calc(var(--radius) * 0.6)",
  },
  {
    name: "table-sort-motion",
    group: "component",
    kind: "number",
    perMode: false,
    description:
      "Whether table rows glide to their new places when a table is re-sorted: 0 instantly, 1 over the base duration. Reduced motion always re-orders instantly. A table's `sortMotion` sets it for one table.",
    fallback: "0",
  },
  {
    name: "skeleton-sweep",
    group: "component",
    kind: "keyword",
    perMode: false,
    description:
      "How a skeleton's band sweeps, as an animation direction: `normal` across from the inline start, again and again; `alternate` across and back, turning smoothly at each end. Reduced motion keeps it still. A skeleton's `sweep` sets it for one placeholder.",
    fallback: "normal",
  },
  {
    name: "kbd-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description: "Corner radius of a Kbd key, a step squarer than a badge so it reads as a keycap.",
    fallback: "calc(var(--radius) * 0.5)",
  },
  {
    name: "scroll-area-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a scroll area's thumb: round in rounded presets, square in square ones.",
    fallback: "calc(var(--radius) * 9999)",
  },
  {
    name: "drawer-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a drawer's top edge and of its drag handle. Unset, it follows the sheet, then the dialog.",
    fallback: "var(--sheet-radius, var(--dialog-radius, calc(var(--radius) * 1.4)))",
  },
  {
    name: "sidebar-width",
    group: "component",
    kind: "length",
    perMode: false,
    description: "Width of an expanded sidebar. Collapsed to icons it narrows to a fixed square.",
    fallback: "16rem",
  },
  {
    name: "border-beam-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius a travelling border beam turns through. Unset, it follows the card. Set it to match some other container it decorates.",
    fallback: "var(--card-radius, calc(var(--radius) * 1.4))",
  },
  {
    name: "magic-card-size",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Radius of a Magic Card's glow, in cqw so it stays the same proportion of the card at any size.",
    fallback: "40cqw",
  },
  {
    name: "bento-grid-row",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Height each Bento Grid row grows to fill. A card spanning several rows (and gaps) grows with them.",
    fallback: "22rem",
  },
  {
    name: "loading-state-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a Loading State's nine dots: round in rounded presets, square in square ones.",
    fallback: "calc(var(--radius) * 9999)",
  },
  {
    name: "calendar-month-motion",
    group: "component",
    kind: "number",
    perMode: false,
    description:
      "Whether a calendar's days slide in from the direction of travel when its month changes: 0 instantly, 1 over the base duration. Reduced motion always swaps the month at once. A calendar's or date picker's `monthMotion` sets it for one.",
    fallback: "0",
  },
  {
    name: "calendar-month-motion-axis",
    group: "component",
    kind: "number",
    perMode: false,
    description:
      "Which way a calendar's days slide when a month change animates: 0 horizontally, in the direction of travel (mirrored under rtl); 1 vertically, always the same way regardless of rtl. A calendar's or date picker's `monthMotionAxis` sets it for one.",
    fallback: "0",
  },
  {
    name: "carousel-nav-hover-motion",
    group: "component",
    kind: "keyword",
    perMode: false,
    description:
      "How CarouselPrevious and CarouselNext move while hovered: `none` (colour only), `lift`, `nudge` toward the slide they lead to, `arrow` (only the arrow leans ahead), `grow`, `glow` or `fill` (a primary fill wipes across in the arrow's direction). Reduced motion drops every distance and scale and keeps the colour. A nav button's own `hoverMotion` sets it for one.",
    fallback: "none",
  },
  {
    name: "carousel-nav-press-motion",
    group: "component",
    kind: "keyword",
    perMode: false,
    description:
      "How CarouselPrevious and CarouselNext move while pressed: `preset` (the preset's own press, as any Button), `none`, `squash`, `push` toward the slide they lead to, `sink`, `spring` (squash, then back on the enter curve over the slow duration), `kick` (the arrow shoots ahead) or `pulse` (a ring ripples out on each click). Reduced motion drops every distance and scale. A nav button's own `pressMotion` sets it for one.",
    fallback: "preset",
  },
  {
    name: "alert-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of an alert's box. Its tone disc keeps the badge's corners, a small status mark.",
    fallback: "var(--radius)",
  },
  {
    name: "stepper-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a stepper's step indicators: round in rounded presets, square in square ones.",
    fallback: "calc(var(--radius) * 9999)",
  },
  {
    name: "chip-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a chip. Unset, it follows the badge, a label of the same size. Its remove button sits one spacing unit inside, with corners that much tighter.",
    fallback: "var(--badge-radius, calc(var(--radius) * 9999))",
  },
  {
    name: "file-drop-zone-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a file drop zone's dashed area. Unset, it follows the card, a box of the same size. Its icon tile keeps the button's corners.",
    fallback: "var(--card-radius, calc(var(--radius) * 1.4))",
  },
  {
    name: "sortable-list-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a sortable list's items. Each handle sits two spacing units inside, with corners that much tighter.",
    fallback: "var(--radius)",
  },
  {
    name: "composer-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a message composer. Unset, it follows the Input, the field it is. Its buttons keep the button radius.",
    fallback: "var(--input-radius, calc(var(--radius) * 0.8))",
  },
  {
    name: "chart-radius",
    group: "component",
    kind: "length",
    perMode: false,
    description:
      "Corner radius of a bar's data end in a chart; the end on the baseline stays square. The legend's swatches round by half of it.",
    fallback: "calc(var(--radius) * 0.5)",
  },
  {
    name: "chart-bar-shadow",
    group: "component",
    kind: "shadow",
    perMode: false,
    description:
      "Hard offset shadow the bars of a chart cast, as one silhouette: only its offset and colour are drawn, and a stacked column casts one shadow, not one per segment. None by default; a preset whose surfaces cast hard shadows sets an elevation here.",
    fallback: "none",
  },
]

export const tokenByName: ReadonlyMap<TokenName, TokenDefinition> = new Map(
  tokens.map((token) => [token.name, token]),
)

/** Text and fill pairs that must reach WCAG AA (4.5:1) in every preset and mode. */
export const contrastPairs: ReadonlyArray<readonly [ColorToken, ColorToken]> = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["muted-foreground", "popover"],
  ["accent-foreground", "accent"],
  ["destructive-foreground", "destructive"],
  // Destructive is also text: error messages and quiet destructive actions.
  ["destructive", "background"],
  ["destructive", "card"],
  ["destructive", "popover"],
  ["success-foreground", "success"],
  ["warning-foreground", "warning"],
  ["info-foreground", "info"],
]

/** Non-text pairs that must reach WCAG 1.4.11 (3:1). */
export const uiContrastPairs: ReadonlyArray<readonly [ColorToken, ColorToken]> = [
  ["ring", "background"],
  ["ring", "card"],
  ["ring", "popover"],
  // An unticked checkbox, radio or off switch is found by its outline alone.
  ["control", "background"],
  ["control", "card"],
  ["control", "popover"],
  ["control", "muted"],
  // A series is found by its colour against the plot and the tooltip around it.
  ...(["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const).flatMap((series) =>
    (["background", "card", "popover"] as const).map((fill) => [series, fill] as const),
  ),
]
