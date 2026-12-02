---
name: hokusai
description: Build React + Tailwind interfaces with Hokusai's tokens, presets, motion system and Base UI components so agent-made UI looks coherent and hand-crafted. Use when creating, restyling or reviewing UI in a project that uses Hokusai (components.json lists an @hokusai registry, or the stylesheet defines --motion-base and --typeface-sans), when setting Hokusai up in a React + Tailwind project, or when choosing or creating a Hokusai preset.
---

# Hokusai

Hokusai is a design system in three layers:

1. **Tokens.** CSS custom properties for colour, radius, density, type, elevation, motion and focus. A **preset** is one complete set of token values (light and dark).
2. **Utilities.** Tailwind v4 utilities that read the tokens: `bg-card`, `rounded-button`, `shadow-raised`, `duration-base`, `ease-enter`, `motion-pop`, `focus-ring`, `type-heading`.
3. **Components.** Hokusai's own components on Base UI primitives. Base UI supplies behaviour and accessibility; every visual decision comes from a token.

The look belongs to the preset. Your job is to compose with the utilities so a preset change restyles everything you built. Full token list: [references/tokens.md](references/tokens.md).

## Set up

Check first: `components.json` with an `@hokusai` entry under `registries`, or `--motion-base` in the main stylesheet, means Hokusai is installed. Do not install it twice.

A new project needs React, Tailwind CSS v4 and an `@/*` import alias (the shadcn Vite or Next.js setup). Then one command installs the tokens, motion system, base styles, `cn()` and the default preset, and registers the `@hokusai` namespace:

```sh
npx shadcn@latest init https://raw.githubusercontent.com/friesentius/hokusai/main/public/r/hokusai.json
```

Start from another preset with `hokusai-ember.json` or `hokusai-ledger.json` in place of `hokusai.json`. Then add components:

```sh
npx shadcn@latest add @hokusai/button @hokusai/input @hokusai/textarea @hokusai/checkbox @hokusai/radio-group @hokusai/switch @hokusai/select @hokusai/combobox @hokusai/field @hokusai/dialog @hokusai/alert-dialog @hokusai/sheet @hokusai/popover @hokusai/tooltip @hokusai/menu @hokusai/tabs @hokusai/toast @hokusai/card @hokusai/badge @hokusai/avatar @hokusai/accordion @hokusai/slider @hokusai/toggle-group @hokusai/table @hokusai/progress @hokusai/skeleton
```

- Always use the `@hokusai/` prefix. A bare `npx shadcn add button` installs shadcn/ui's button, not Hokusai's.
- Installed files are yours to edit: they live in `src/components/ui` and `src/lib/utils.ts`.

## Presets

| Preset           | Character                                                                   | Reach for it when                                                |
| ---------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `sumi` (default) | Neutral ink, 0.5rem radius, Geist, crisp expo-out motion                    | Tools, dashboards, anything that should feel precise and quiet   |
| `ember`          | Warm paper, terracotta, Fraunces headings, pill buttons, soft spring motion | Consumer, editorial, hospitality, anything that should feel warm |
| `ledger`         | Newsprint, hard rules, square corners, hard shadows, brisk motion           | Bold marketing, developer tools with attitude, brutalist briefs  |

Switch an installed project to another preset (every token is replaced, component tokens included):

```sh
npx shadcn@latest add @hokusai/preset-ember
```

**Create a preset** when the project has its own brand:

- Prefer the showcase's preset builder: change tokens live, then export the registry item or the CSS.
- By hand: copy the `:root` and `.dark` blocks of the closest preset and change values. Keep every token.
- Colours are OKLCH. Every text pair must reach 4.5:1, for example `foreground` on `background` and `primary-foreground` on `primary`. `ring` must reach 3:1 against `background`, `card` and `popover`, and `control` against those and `muted`.
- Change the character, not just the hue: radius, density, typefaces, heading weight, elevation and motion are what make a preset feel designed.

## Token rules

**Colour**

- Use role utilities only: `bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `bg-accent`, `bg-primary`, `bg-secondary`, `bg-destructive`, `bg-success`, `bg-warning`, `border-border`, `border-input`, `border-control`.
- Outlines: `border-border` for surfaces and dividers, `border-input` for text fields, `border-control` for small controls whose outline is the only sign of them (an unticked checkbox, an off switch track, a slider rail). `control` reaches 3:1 on every surface; never draw such a control with `border` or `input`.
- Never use Tailwind palette colours (`bg-zinc-900`, `text-white`), hex or `rgb()` in UI code.
- Never use `dark:`. Tokens already carry the mode; a `dark:` override breaks every other preset.
- Pair each fill with its foreground: `bg-primary text-primary-foreground`, `bg-card text-card-foreground`.
- `primary` is a fill, not a text colour. Text on the page is `text-foreground`; secondary text is `text-muted-foreground`; links are `text-foreground` with an underline.
- `destructive` works as a fill and as text, for error messages and quiet destructive actions.
- Opacity modifiers are fine for hover and tint (`hover:bg-primary/90`, `bg-muted/60`). Do not mix new colours.

**Surfaces and elevation**

- Page: `bg-background`. Grouped content: a `Card` (below), never a hand-made `div` with a border and shadow.
- Choose a shadow by role: `shadow-raised` for raised panels that are not a Card (Cards carry `shadow-card`), `shadow-overlay` for menus and popovers, `shadow-modal` for dialogs. Controls already carry `shadow-control`, and Hokusai's floating components carry `shadow-popover`, which is `shadow-overlay` unless `--popover-shadow` says otherwise.
- Every surface has a 1px border (`border` uses `--border` by default). Elevation is border plus shadow, never glow.
- Do not nest cards. Inside a card, divide with `border-t` or `border-b` and keep the card's padding.

**Radius**

- Components use their own tokens (`rounded-button`, `rounded-input`, `rounded-dialog`). Leave them alone.
- Layout: `rounded-xl` for panels that are not a Card, `rounded-lg` for wells and tiles inside a card, `rounded-md` for small chips.
- `rounded-pill` for progress tracks and other pill shapes you draw yourself: round in rounded presets, square in square ones. Never `rounded-full` for those. Badges and avatars carry `rounded-badge` and `rounded-avatar`.
- Nested corners: an inner radius is one step smaller than the outer one.

**Spacing and density**

- Use the Tailwind spacing scale (`gap-2`, `p-6`, `h-9`). The preset scales it through `--spacing`, so never use pixel values.
- Rhythm: `gap-1.5` from a label to its text, `gap-2` between a label and its field, `gap-4` between fields, `p-6` inside cards, `gap-6` between cards, `gap-16` to `gap-20` between page sections.
- Controls are `h-9` by default, `h-8` small, `h-10` large. Keep one size within a toolbar or form.

**Type**

- Interface text is `text-sm`; body copy `text-[0.9375rem]` or `text-base` with `text-pretty`; metadata `text-xs` or `text-[0.8125rem]` in `text-muted-foreground`.
- Headings use `type-heading` plus a size: `text-lg` (dialog title), `text-xl` (card title), `text-2xl` (section), `text-4xl` (page title). `type-heading` brings the preset's face, weight and tracking.
- Use `font-mono` for code, IDs and token names, and `tabular-nums` for figures that change or align.
- Use sentence case everywhere.

**Focus**

- Every custom interactive element gets `focus-ring`. Never `outline-none` without it.
- A field in error (`<Field invalid>`, or failed validation) gets `aria-invalid`; Hokusai turns its border and focus ring destructive.

## Motion rules

- **Durations:** `duration-fast` for hover, press, colour changes and every exit; `duration-base` for popups and dialogs entering; `duration-slow` for large surfaces such as sheets, which leave one step faster at `duration-base`. Never `duration-200`.
- **Curves:** `ease-standard` for state changes on screen, `ease-enter` for arrivals, `ease-exit` for departures. Never `ease-in-out` or a hand-written `cubic-bezier()`.
- **Patterns:**
  - `motion-pop`: popovers, menus, tooltips, dialogs. It grows from `--transform-origin`, which Base UI sets for anchored popups. Add `data-instant:transition-none` where Base UI asks for an instant change (a tooltip handing over to its neighbour).
  - `motion-rise`: inline reveals. Toasts rise four times its distance, through the Toast component.
  - `motion-fade`: backdrops.
  - `motion-press`: pressable surfaces that are not a Button.
- The patterns key off Base UI's `data-starting-style` and `data-ending-style`, so use them on Base UI parts. On your own element, set `data-starting-style` on mount and remove it on the next frame.
- Use transitions, not keyframes. A transition reverses from wherever it is when interrupted; a keyframe animation jumps. The one exception is waiting with no end state to transition to, built into the components: an indeterminate Progress and a Skeleton's band. They loop on the component's own `@keyframes hokusai-*`, timed from `--motion-slow`, and under reduced motion only fade or stop.
- Animate `opacity`, `scale`, `translate`, colours and shadows. Never animate `width`, `height`, `top` or `left` of anything in the flow of the page; only an absolutely positioned part that nothing else wraps around, such as the tab indicator, may change size as it moves. The one exception is a disclosure whose height is its state, the Accordion panel: it opens to Base UI's measured `--accordion-panel-height`, and reduced motion makes it jump while its text still fades.
- No motion on page load, no loops of your own and no attention-seeking effects in product UI.
- Reduced motion is built in: the tokens drop scale, travel and press squash and keep fades. For bespoke motion that travels, add `motion-reduce:` variants and the same with `in-data-[motion=reduced]:`, so a subtree marked `data-motion="reduced"` follows too.

## Composition rules

- **One primary action per region.** Pair it with `outline` or `secondary`. Use `ghost` or `link` for tertiary actions.
- **Dialog footers:** cancel first, the confirm action last, and the confirm button says what it does ("Send invite", "Cancel run", never "OK" or "Submit"). A question the user must answer before going on, such as a destructive confirmation, is an `AlertDialog` with `variant="destructive"` on its action.
- **Forms:** every control sits in a `Field`: a label above it (`FieldLabel`, or `SelectLabel` for a Select), an optional `FieldDescription` hint below, and a `FieldError` that takes the hint's place while it shows. Field wires the label, `aria-describedby` and `aria-invalid`, so never hand-wire ids. Group related fields, or the options of a radio or checkbox group, in a `Fieldset` with a `FieldsetLegend`.
- **Right to left:** Hokusai lays out with logical sides (`ps-`, `pe-`, `start`, `end`), so `dir="rtl"` on the page mirrors it. Also wrap the app in Base UI's `<DirectionProvider direction="rtl">` (`@base-ui/react/direction-provider`) so arrow keys in radio groups and lists follow the reading direction.
- **Icons:** lucide-react. Buttons size them automatically. Mark decorative icons `aria-hidden`; give icon-only buttons an `aria-label`.
- **Alignment:** keep one left edge per surface. Rows inside a card share its horizontal padding (`px-6`).
- **Content:** realistic names, numbers and dates. No lorem ipsum, "Test", "Item 1" or emoji as decoration.
- **Restraint:** one accent colour, one radius language and one shadow per role. When unsure, remove decoration rather than add it.

## Customising without forking

| Scope              | How                                                                                                                                                                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Whole project      | Change values in the `:root` and `.dark` blocks of the stylesheet.                                                                                                                                                                                                                                                                                         |
| One subtree        | Set custom properties on a wrapper: `style={{ "--primary": "oklch(0.55 0.2 265)" }}`. Pass that wrapper as `container` to every part that portals (`DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent`, `ComboboxContent`, `PopoverContent`, `TooltipContent`, `MenuContent` and `MenuSubContent`, `Toaster`) so the popups inherit it. |
| One component type | Set a component token on `:root`, for example `--button-radius: 9999px` or `--input-background: var(--muted)`. Unset means the global token.                                                                                                                                                                                                               |
| One instance       | Pass `className`. `cn()` knows Hokusai's utilities, so `className="rounded-none"` replaces `rounded-button`. An arbitrary property works too: `className="[--primary:var(--destructive)]"`.                                                                                                                                                                |

Every Hokusai component sets `data-slot` (and Button also `data-variant` and `data-size`), so a stylesheet can target `[data-slot="button"][data-variant="outline"]` when a token is not enough.

## Components

- **Button** (`@/components/ui/button`): `variant` is `default | secondary | outline | ghost | destructive | link`; `size` is `sm | default | lg | icon | icon-sm | icon-lg`. For a link that looks like a button: `<Button nativeButton={false} render={<a href="/docs" />}>Docs</Button>`.
- **Field** (`@/components/ui/field`): `Field` (`orientation`: `vertical` for text fields and selects, `horizontal` for a checkbox, radio or switch beside its label), `FieldLabel`, `FieldDescription`, `FieldError`, `FieldContent` (stacks a label and description beside a control), `FieldItem` (one option of a group), `Fieldset`, `FieldsetLegend`.
  - Errors from your app or server: `<Field invalid>` plus `<FieldError>Enter at least 250 copies.</FieldError>`.
  - Native constraints (`required`, `type="email"`, `minLength`): one `<FieldError match="valueMissing">` per message; `validationMode="onBlur"` checks when focus leaves, the default checks on submit. Base UI waits for a changed value before reporting `required`.
  - `<Field disabled>` disables the control and dims its label and description. `name` on the Field names the control for form submission.
- **Input** (`@/components/ui/input`): a Base UI text field. Put it in a `Field` with a `FieldLabel`; outside a Field, give it a `<label htmlFor>` and set `aria-invalid` for errors.
- **Textarea** (`@/components/ui/textarea`): multi-line text that grows with its content (`field-sizing: content`, at least three lines). Use it for notes, messages and descriptions; use Input for one line. Put it in a `Field` like an Input; cap the growth with `className="max-h-64"`. It reads the Input's tokens, so `--input-radius` restyles both.
- **Checkbox** (`@/components/ui/checkbox`): `Checkbox` (`checked`, `defaultChecked`, `indeterminate`, `onCheckedChange`) and `CheckboxGroup`. Use a checkbox for an independent yes or no that takes effect on submit; use a Switch for a setting that applies at once.
  - One checkbox: `<Field orientation="horizontal"><Checkbox /><FieldLabel>Email me when the run ships</FieldLabel></Field>`. With a hint, wrap the label and `FieldDescription` in `FieldContent`.
  - A group: `<Field name="finishes"><Fieldset render={<CheckboxGroup defaultValue={["foil"]} />}><FieldsetLegend>Finishing</FieldsetLegend>`, then one `<FieldItem><Checkbox value="foil" /><FieldLabel>Foil title</FieldLabel></FieldItem>` per option.
  - A "select all" box: control the group (`value`, `onValueChange`), pass every value as `allValues`, and give the first checkbox `parent`. It shows the mixed state by itself.
- **Radio group** (`@/components/ui/radio-group`): `RadioGroup` (`value`, `defaultValue`, `onValueChange`) and `RadioGroupItem` (`value`). Use it for one choice from two to six visible options; more than that, or a choice that does not need comparing side by side, takes a Select.
  - Labelled group: `<Field name="stock"><Fieldset render={<RadioGroup defaultValue="munken" />}><FieldsetLegend>Paper stock</FieldsetLegend>`, then one `<FieldItem><RadioGroupItem value="munken" /><FieldLabel>Munken Pure</FieldLabel></FieldItem>` per option. Add a hint by wrapping the label and a `FieldDescription` in `FieldContent`.
  - Lay short options in a row with `<RadioGroup className="flex-row gap-6" />`. `<FieldItem disabled>` disables one option; arrow keys skip it.
- **Select** (`@/components/ui/select`): `Select` (`items`, `value`, `defaultValue`, `onValueChange`, `multiple`), `SelectLabel`, `SelectTrigger` (`size`: `default | sm`), `SelectValue` (`placeholder`), `SelectContent`, `SelectItem`, `SelectGroup`, `SelectGroupLabel`, `SelectSeparator`. Use it for one choice from a list too long to show as radios; a list long enough that people would rather type than scroll (more than about ten, or names they know) takes a Combobox.
  - In a form: `<Field><Select items={stocks} defaultValue="munken"><SelectLabel>Paper stock</SelectLabel><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{stocks.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent></Select><FieldDescription>…</FieldDescription></Field>`.
  - Label a select with `SelectLabel` inside `Select`, not `FieldLabel`: clicking it focuses the trigger without opening the list, as a native select does. The Field still adds the description, the error and `aria-invalid`.
  - Pass `items` (value and label pairs) so the trigger shows the label, not the raw value.
  - The list opens over the trigger with the chosen item on the value and fades in place. `alignItemWithTrigger={false}` drops it below the trigger and pops it from there, which suits toolbars and filters. It is portalled to `<body>`; pass `container` to keep it inside a themed subtree.
- **Combobox** (`@/components/ui/combobox`): `Combobox` (`items`, `value`, `defaultValue`, `onValueChange`, `multiple`, `autoHighlight`), `ComboboxInput` (`placeholder`, `showTrigger`, `showClear`), `ComboboxContent` (`container`), `ComboboxEmpty`, `ComboboxList`, `ComboboxItem`, `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxCollection`, `ComboboxSeparator`, and for several values `ComboboxChips`, `ComboboxValue`, `ComboboxChip`, `ComboboxChipsInput`. Use it to choose from a long list by typing: a paper stock, a person, a run. A short list takes a Select or radios; free text that only suggests takes an Input.
  - `<Field><FieldLabel>Paper stock</FieldLabel><Combobox items={papers}><ComboboxInput placeholder="Search 9 stocks" /><ComboboxContent><ComboboxEmpty>No stock matches.</ComboboxEmpty><ComboboxList>{(paper) => <ComboboxItem key={paper.value} value={paper}>{paper.label}</ComboboxItem>}</ComboboxList></ComboboxContent></Combobox></Field>`. Items are `{ value, label }` objects, so the field shows the label and filters on it.
  - The input is the control, so label it with `FieldLabel` (unlike a Select). Always give a `ComboboxEmpty` that says what to do when nothing matches.
  - Typing filters and highlights the first match, so Enter chooses it; arrows move, Esc closes the list, and Esc again clears the field. `showClear` adds a clear button.
  - Several values: `multiple`, and in place of `ComboboxInput`: `<ComboboxChips><ComboboxValue>{(chosen) => chosen.map((person) => <ComboboxChip key={person.value}>{person.label}</ComboboxChip>)}</ComboboxValue><ComboboxChipsInput placeholder="Add a person" /></ComboboxChips>`. Arrow Left from the start of the input moves into the chips; Backspace removes one.
  - Groups: pass `items` as `{ value, items }` groups and render each with `<ComboboxGroup items={group.items}><ComboboxGroupLabel>…</ComboboxGroupLabel><ComboboxCollection>{(item) => …}</ComboboxCollection></ComboboxGroup>`.
  - The field reads the Input's tokens and the list the popover tokens, so `--input-radius` and `--popover-radius` restyle it with everything else; chips and the field's buttons sit one spacing unit inside it.
- **Calendar** (`@/components/ui/calendar`): `value`, `defaultValue`, `onValueChange`, `month`, `defaultMonth`, `onMonthChange`, `min`, `max`, `isDateDisabled` (a predicate), `disabled` (a boolean, disables the whole calendar), `locale` (BCP 47, default `en-US`), `weekStartsOn` (`0 | 1`). One date only; a range takes two Calendars, or a shared `min`/`max` pair. Use it inline, or behind an Input in a date picker. Own date arithmetic, no dependency of its own; it reads the Button's variants for its day, today and selected styles.
  - `<Calendar defaultMonth={new Date(2026, 2, 1)} value={pickupDate} onValueChange={setPickupDate} min={new Date()} />`.
  - A real `<table role="grid">`, always six weeks so a popover around it never changes height; the arrow keys move a day and flip the month at its edges, Home and End move to the start and end of the week, Page Up and Page Down move a month, and with Shift a year. Mirrors under `dir="rtl"`.
- **Date picker** (`@/components/ui/date-picker`): `value`, `defaultValue`, `onValueChange`, `min`, `max`, `isDateDisabled`, `disabled`, `locale`, `weekStartsOn`, `placeholder`, `name` (a hidden input, `YYYY-MM-DD`, for a plain form), `container`. A Button that opens a Calendar in a Popover, closing on a pick; no typed date to parse. Pair it with an Input where free text matters too, such as a search that also takes a date range.
  - `<DatePicker placeholder="Delivery date" value={deliveryDate} onValueChange={setDeliveryDate} min={new Date()} />`.
  - Its own text names the trigger, so an `aria-label` or a surrounding `Field`'s `FieldLabel` does not reach it the way it does an Input; set `aria-label` directly, as `placeholder` alone does for an unlabelled one.
- **Command palette** (`@/components/ui/command-palette`): `CommandPalette` (`open`, `defaultOpen`, `onOpenChange`), `CommandPaletteTrigger`, `CommandPaletteContent` (`items`, `onValueChange`, `container`), `CommandPaletteInput`, `CommandPaletteList`, `CommandPaletteEmpty`, `CommandPaletteItem`, `CommandPaletteShortcut`, `CommandPaletteGroup`, `CommandPaletteGroupLabel`, `CommandPaletteCollection`, `CommandPaletteSeparator`. A Dialog whose body is an always-open, inline Combobox, so typing filters and the first match is highlighted exactly as in a Combobox; picking one closes it. Use it for commands and search across a whole app, opened from a button or a shortcut like <kbd>⌘K</kbd>. A single list scoped to one field takes a Combobox.
  - `<CommandPalette open={open} onOpenChange={setOpen}><CommandPaletteContent items={commands} onValueChange={(command) => command && run(command)}><CommandPaletteInput placeholder="Type a command or search…" /><CommandPaletteEmpty>No commands match.</CommandPaletteEmpty><CommandPaletteList>{(command) => <CommandPaletteItem key={command.value} value={command}>{command.label}<CommandPaletteShortcut><Kbd>⏎</Kbd></CommandPaletteShortcut></CommandPaletteItem>}</CommandPaletteList></CommandPaletteContent></CommandPalette>`.
  - `CommandPaletteContent`'s inline combobox reads the dialog's own open state, so Esc, the backdrop and picking an item all reset the filter and the highlight together with the dialog closing.
- **Switch** (`@/components/ui/switch`): `checked`, `defaultChecked`, `onCheckedChange`; `size` is `default | sm`. Use it for a setting that takes effect at once (notifications, a preference); a form that waits for submit takes a Checkbox.
  - Settings row: `<Field orientation="horizontal"><FieldContent><FieldLabel>Proof reminders</FieldLabel><FieldDescription>…</FieldDescription></FieldContent><Switch /></Field>`, with the switch at the end of the row.
  - The thumb slides toward the end of the reading direction, so it flips under `dir="rtl"`. It keeps that short slide under reduced motion, because the position is the state.
- **Popover** (`@/components/ui/popover`): `Popover`, `PopoverTrigger`, `PopoverContent` (`side`, `align`, `sideOffset`, `container`), `PopoverHeader`, `PopoverTitle`, `PopoverDescription`, `PopoverClose`. Use it for interactive content anchored to a button: a share link, a quick filter, a short form. Content the user must act on before going on takes a Dialog.
  - `<Popover><PopoverTrigger render={<Button variant="outline" />}>Share proof</PopoverTrigger><PopoverContent align="start"><PopoverHeader><PopoverTitle>…</PopoverTitle><PopoverDescription>…</PopoverDescription></PopoverHeader>…</PopoverContent></Popover>`. Width is `w-72`; pass `className="w-80"` for more.
  - Focus moves to the first field when it opens and back to the trigger when it closes; Esc and a click outside close it. A ghost or outline trigger stays highlighted while it is open.
  - An infotip (an info icon whose content matters) is a popover that also opens on hover: `<PopoverTrigger openOnHover delay={150} render={<Button variant="ghost" size="icon-sm" aria-label="Price breaks" />}>`. Unlike a tooltip, it reaches touch and screen-reader users.
  - It is the shared floating surface (`bg-popover`, `rounded-popover`, `shadow-popover`, `motion-pop` from the trigger). `--popover-radius` and `--popover-shadow` restyle popovers, menus, tooltips, toasts and the select list together.
- **Hover card** (`@/components/ui/hover-card`): `HoverCard`, `HoverCardTrigger` (renders an `<a>`; `delay`, 600 ms, `closeDelay`, 300 ms), `HoverCardContent` (`side`, `align`, `container`). Use it for a preview on hover or keyboard focus of a link: who a name is, what a reference points to. Content the reader must act on takes a Popover; a short label on any control, not just a link, takes a Tooltip.
  - `<HoverCard><HoverCardTrigger href="/shops/hokuto-offset">Hokuto Offset</HoverCardTrigger><HoverCardContent><div className="flex items-start gap-3"><Avatar>…</Avatar><div className="flex flex-col gap-1"><p className="font-medium text-popover-foreground">Hokuto Offset</p><p className="text-[0.8125rem] text-muted-foreground">…</p></div></div></HoverCardContent></HoverCard>`.
  - It is the shared floating surface (`bg-popover`, `rounded-popover`, `shadow-popover`, `motion-pop` from the trigger), like a Popover, but it reaches touch and screen-reader users at the link alone: the preview itself is a hover-only bonus, never essential.
- **Tooltip** (`@/components/ui/tooltip`): `TooltipProvider` (`delay`, 500 ms), `Tooltip`, `TooltipTrigger`, `TooltipContent` (`side`, `align`, `container`). Use it for a short label on an icon-only button or a truncated value. Wrap the app in one `TooltipProvider`, so once a tooltip shows, its neighbours open at once.
  - `<Tooltip><TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Download proof" />}><DownloadIcon aria-hidden /></TooltipTrigger><TooltipContent>Download proof</TooltipContent></Tooltip>`. The trigger keeps its own `aria-label`: a tooltip is visual only and never reaches touch or screen-reader users.
  - Keep it to a few words. Anything longer, interactive or essential takes a Popover (an infotip) or text on the page.
  - It shows on hover and keyboard focus, closes on Esc, and sits `side="top"` by default; `inline-start` and `inline-end` mirror under `dir="rtl"`.
- **Menu** (`@/components/ui/menu`): `Menu`, `MenuTrigger`, `MenuContent` (`side`, `align`, `container`), `MenuItem` (`variant`: `default | destructive`), `MenuLinkItem`, `MenuGroup`, `MenuGroupLabel`, `MenuSeparator`, `MenuShortcut`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuSub`, `MenuSubTrigger`, `MenuSubContent`. Use it for a list of actions behind one button: row actions, an overflow "more" button, view options. A value the user picks for a form takes a Select.
  - `<Menu><MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Actions for Ren Okada" />}><MoreHorizontalIcon aria-hidden /></MenuTrigger><MenuContent align="end">…</MenuContent></Menu>`.
  - Group related items under a `MenuGroupLabel`, separate groups with `MenuSeparator`, and put the destructive action last, alone, with `variant="destructive"`. Disable an item that does not apply rather than hiding it.
  - Leading icons go first in the item (`<MenuItem><DownloadIcon aria-hidden />Download PDF<MenuShortcut>⌘D</MenuShortcut></MenuItem>`). `MenuShortcut` only shows the keys; bind them yourself.
  - `MenuCheckboxItem` (`checked`, `onCheckedChange`) and `MenuRadioItem` inside a `MenuRadioGroup` (`value`, `onValueChange`) stay open when chosen and mark the choice at the end, like the Select.
  - A submenu: `<MenuSub><MenuSubTrigger>Change role</MenuSubTrigger><MenuSubContent>…</MenuSubContent></MenuSub>`. It opens at the inline end, so it flips under `dir="rtl"`.
  - To give an icon trigger a tooltip too: `<Tooltip><TooltipTrigger render={<MenuTrigger render={<Button … />} />}>…</TooltipTrigger><TooltipContent>Member actions</TooltipContent></Tooltip>` inside the `Menu`.
- **Menubar** (`@/components/ui/menubar`): `Menubar` (the row), `MenubarTrigger` (one item's visible label). Put a `Menu` (from `@/components/ui/menu`) per item inside the Menubar, a `MenubarTrigger` and a `MenuContent` built from Menu's usual items. Use it for an application's own command surface: File, Edit, View. A single set of actions on a page takes a Menu or a toolbar of buttons.
  - `<Menubar><Menu><MenubarTrigger>File</MenubarTrigger><MenuContent align="start"><MenuItem>New run<MenuShortcut>⌘N</MenuShortcut></MenuItem></MenuContent></Menu><Menu><MenubarTrigger>Edit</MenubarTrigger><MenuContent align="start">…</MenuContent></Menu></Menubar>`.
  - Arrow keys move along the row; opening one menu and hovering another trigger switches straight to it. Otherwise each menu behaves exactly as a plain Menu.
- **Navigation menu** (`@/components/ui/navigation-menu`): `NavigationMenu`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink` (inside a content, `data-active` when it is the current page), `NavigationMenuLinkTrigger` (a row item that is a plain link, no menu), `NavigationMenuPopup` (the shared floating surface; one per NavigationMenu, after the list). Use it for a site's own primary navigation. A single set of actions on a page, not the site's navigation, takes a Menu.
  - `<NavigationMenu><NavigationMenuList><NavigationMenuItem><NavigationMenuTrigger>Catalogue</NavigationMenuTrigger><NavigationMenuContent><ul><li><NavigationMenuLink href="/catalogue/autumn"><p className="font-medium text-popover-foreground">Autumn catalogue</p><p className="text-muted-foreground">…</p></NavigationMenuLink></li></ul></NavigationMenuContent></NavigationMenuItem><NavigationMenuItem><NavigationMenuLinkTrigger href="/pricing">Pricing</NavigationMenuLinkTrigger></NavigationMenuItem></NavigationMenuList><NavigationMenuPopup /></NavigationMenu>`.
  - One popup is shared by every item: it resizes to the active item's content and the content cross-fades and slides along the row as the active item changes; reduced motion keeps only the fade.
- **Sidebar** (`@/components/ui/sidebar`): `SidebarProvider` (`open`, `defaultOpen`, `onOpenChange`) holds the shared state; `useSidebar()` reads it. `Sidebar` (`side`: `inline-start | inline-end`; `collapsible`: `offcanvas | icon`; `container`), `SidebarTrigger` (toggles it), `SidebarInset` (the page beside it), `SidebarHeader`, `SidebarContent`, `SidebarFooter`, `SidebarGroup`, `SidebarGroupLabel` (hides when collapsed to icons), `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton` (`isActive`, `render`). Use it for an application's own persistent navigation beside the page. A site's own navigation across pages takes a Navigation menu instead.
  - `<SidebarProvider><Sidebar collapsible="icon"><SidebarContent><SidebarGroup><SidebarGroupLabel>Workspace</SidebarGroupLabel><SidebarMenu><SidebarMenuItem><SidebarMenuButton isActive><LayoutDashboardIcon aria-hidden /><span>Dashboard</span></SidebarMenuButton></SidebarMenuItem></SidebarMenu></SidebarGroup></SidebarContent></Sidebar><SidebarInset><SidebarTrigger />…</SidebarInset></SidebarProvider>`.
  - Below the mobile breakpoint it renders in its own Sheet instead of narrowing in place, with separate open state, so collapsing the desktop rail never also closes an open mobile overlay. Collapsed to icons, a menu button's label stays in the DOM, visually hidden, as its accessible name; collapsed off the canvas it is `inert`, so its items leave the tab order.
- **Context menu** (`@/components/ui/context-menu`): `ContextMenu`, `ContextMenuTrigger` (wraps the surface it opens on), `ContextMenuContent` (`container`). It shares Menu's items: build its content from `MenuItem`, `MenuGroup`, `MenuGroupLabel`, `MenuSeparator`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuSub` and `MenuShortcut`. Use it for actions on the element under the pointer: a row, a canvas object, a file. A button that opens the same actions takes a Menu; offer both when a feature should also reach touch.
  - `<ContextMenu><ContextMenuTrigger className="…">Proof 4</ContextMenuTrigger><ContextMenuContent><MenuItem><DownloadIcon aria-hidden />Download PDF</MenuItem><MenuSeparator /><MenuItem variant="destructive"><Trash2Icon aria-hidden />Delete</MenuItem></ContextMenuContent></ContextMenu>`.
  - It opens by a right click or Shift+F10 at the pointer, not the trigger, and otherwise behaves exactly as a Menu: arrow keys move, Enter chooses, Esc closes.
- **Tabs** (`@/components/ui/tabs`): `Tabs` (`defaultValue`, `value`, `onValueChange`, `orientation`), `TabsList` (`variant`: `default | line`), `TabsTrigger` (`value`, `disabled`), `TabsContent` (`value`). Use tabs to switch between views of one thing in place: a run's overview, proofs and shipping; alert channels. Steps of a process take separate screens or a form, and two to five short options that set a value take a RadioGroup.
  - `<Tabs defaultValue="overview"><TabsList aria-label="Autumn catalogue"><TabsTrigger value="overview">Overview</TabsTrigger>…</TabsList><TabsContent value="overview">…</TabsContent>…</Tabs>`. Name the list with `aria-label` when no heading names it.
  - `default` is a segmented control on a muted track, for a compact switch inside a card or toolbar; `line` sits over a rule, for page or card sections. Stretch a segmented list across a card with `className="w-full *:flex-1"`.
  - The indicator slides to the open tab (it jumps under reduced motion) and the panel fades in. Arrow keys move, Enter or Space opens, Tab moves into the panel. Under `dir="rtl"` with a `DirectionProvider`, the tabs, the arrow keys and the indicator mirror.
  - `--tabs-radius` sets the track's corners; tabs and the indicator sit one spacing unit inside. Ember sets it to a pill, like its buttons.
- **Toast** (`@/components/ui/toast`): `Toaster` (`limit`, 3; `timeout`, 5000 ms; `container`), `toast` (the app's manager: `add`, `update`, `close`, `promise`), `useToast()`. Use a toast to confirm something that happened in the background or away from the pointer (a saved draft, a sent order), with an Undo where it can be undone. Errors the user must fix stay next to the field; anything that needs a decision takes a Dialog.
  - Render `<Toaster />` once near the root (wrap the app in it if components should call `useToast()`), then from anywhere: `toast.add({ type: "success", title: "Proof ordered", description: "Ren Okada gets proof 4 by Thursday.", actionProps: { children: "Undo", onClick: undo } })`.
  - `type` is `success`, `error` or `warning` for a status mark in that colour, or leave it out. Titles say what happened in a few words; the description adds the one detail that matters.
  - `toast.promise(save(), { loading: { title: "Sending to press" }, success: { type: "success", title: "Sent to press" }, error: { type: "error", title: "Could not send" } })` turns one toast through the states.
  - The stack sits at the bottom end, three at a time; it fans out on hover or F6 and pauses while open. Swipe down or toward the edge to dismiss. Enter, exit, stacking and swipe come from the motion tokens; reduced motion keeps only the fades.
- **Card** (`@/components/ui/card`): `Card` (`variant`: `default | interactive`; `size`: `default | sm`; `render`), `CardHeader`, `CardTitle` (an `h3`; `render={<h2 />}` for another level), `CardDescription`, `CardAction`, `CardContent`, `CardFooter`. Use it for every group of related content on a page: a form, a list, a summary, a settings group.
  - `<Card><CardHeader><CardTitle>Studio team</CardTitle><CardDescription>4 members</CardDescription><CardAction><Button variant="outline" size="sm">Invite</Button></CardAction></CardHeader><CardContent>…</CardContent><CardFooter className="border-t">…</CardFooter></Card>`. The parts share the card's inline padding and `gap-6` (`gap-4` at `size="sm"`), so do not add your own `p-6`.
  - A full-width list or table goes straight inside the Card, between the header and the footer, with `border-y`. A list's rows keep `px-6` themselves; a Table's first and last cells line up with the card's padding by themselves.
  - `variant="interactive"` makes the whole card one link: `<Card variant="interactive" render={<a href="/runs/autumn" />}>`. (A `<button>` may hold only phrasing content, so render a button card's title and text as `<span>`s.) It lifts by the press offset with the overlay shadow on hover and presses like any pressable surface. Keep other buttons and links out of it; a card with several actions stays a plain Card with a button in its footer.
  - `--card-radius` and `--card-shadow` restyle every card.
- **Badge** (`@/components/ui/badge`): `variant` is `default | secondary | outline | destructive | success | warning`; `render` makes it a link. Use it for a short status, a count or a category next to what it describes, never as a button.
  - Status: `success` (shipped, approved, healthy), `warning` (needs attention, running low), `destructive` (failed, overdue). They are solid fills with their own foreground, so they keep contrast in every preset; do not tint them yourself (`bg-success/15 text-success` fails contrast).
  - Neutral: `secondary` for tags and counts, `outline` for quiet categories, `default` (primary) for the one thing that should stand out, such as "New".
  - One or two words in sentence case ("On press", "3 warnings"). An icon goes first and sizes itself: `<Badge variant="warning"><TriangleAlertIcon aria-hidden />2 warnings</Badge>`.
  - In a card header it goes in `CardAction`. `--badge-radius` restyles every badge; it is a pill by default.
- **Avatar** (`@/components/ui/avatar`): `Avatar` (`size`: `sm | default | lg`), `AvatarImage` (`src`, `alt`), `AvatarFallback` (`delay`), `AvatarGroup` (`size`), `AvatarGroupCount`. Use it for a person or an organisation next to their name, and a group for who is on something.
  - `<Avatar><AvatarImage src={member.photo} alt="" /><AvatarFallback>RO</AvatarFallback></Avatar>`. Always give a fallback: two initials. The image fades in once loaded; until then, or if it fails, the initials show. `alt=""` when the name is written beside it, the name otherwise.
  - `default` (`size-9`) sits beside a two-line name in a list row; `sm` beside a single line or in a dense table; `lg` heads a profile.
  - `<AvatarGroup size="sm"><Avatar>…</Avatar><Avatar>…</Avatar><AvatarGroupCount>+3</AvatarGroupCount></AvatarGroup>`: up to four avatars, then the count. Each avatar is cut out of the one before by a ring in the surface colour; it follows a Card or a popover by itself, and `className="[--avatar-surface:var(--muted)]"` sets it for any other surface. Label the group (`aria-label="Ren Okada, Ana Ferreira and 3 others"`) when nothing beside it names them.
  - `--avatar-radius` restyles every avatar: round in rounded presets, square in square ones.
- **Accordion** (`@/components/ui/accordion`): `Accordion` (`multiple`, `defaultValue`, `value`, `onValueChange`; `variant`: `default | contained`), `AccordionItem` (`value`, `disabled`), `AccordionTrigger`, `AccordionContent`. Use it for sections a reader opens one at a time: questions and answers, a preflight report, advanced settings. Content everyone needs stays on the page; switching between views of one thing takes Tabs.
  - `<Accordion defaultValue={["colour"]}><AccordionItem value="colour"><AccordionTrigger>Colour</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>…</Accordion>`. The value is always an array, even for one open item.
  - One item opens at a time by default, and opening another closes it; `multiple` lets several stay open, which suits a checklist the reader works through.
  - `default` divides rows with rules and takes no padding, so it sits inside a `CardContent` or a page column; `contained` draws its own bordered box with `--accordion-radius` corners, for an accordion on its own on the page.
  - Each trigger is a button inside an `h3`. Put a short status beside its text with a Badge: `<AccordionTrigger><span className="flex flex-1 items-center gap-2">Fonts<Badge variant="success">Embedded</Badge></span></AccordionTrigger>`.
  - Tab moves between the headings; Enter or Space opens or closes one. `<AccordionItem disabled>` keeps a heading visible but shut.
- **Slider** (`@/components/ui/slider`): `Slider` (`defaultValue`, `value`, `onValueChange`, `onValueCommitted`, `min`, `max`, `step`, `largeStep`, `format`, `disabled`, `orientation`, `thumbLabels`), `SliderLabel`, `SliderValue`. Use it to pick a value or a range where the rough position matters more than the exact figure: paper weight, a price range, a zoom level. An exact figure the user knows (copies, a price) takes an Input.
  - One value: `<Field><Slider defaultValue={70} max={100} step={5}><SliderLabel>Ink density</SliderLabel><SliderValue /></Slider><FieldDescription>…</FieldDescription></Field>`. The label sits at the inline start of a row above the rail and the value at its end.
  - A range: pass an array, one value per thumb, and name each thumb: `<Slider defaultValue={[90, 170]} min={60} max={300} step={10} thumbLabels={["Lightest", "Heaviest"]}>`. `SliderValue` shows "90 – 170".
  - Units and formats: `format={{ style: "unit", unit: "percent" }}`, or children on `SliderValue`: `<SliderValue>{(values) => `${values.join(" to ")} gsm`}</SliderValue>`.
  - Label it with `SliderLabel` inside the Slider, not `FieldLabel`; the Field still adds the description, the error and the invalid state.
  - Arrow keys step, Page Up and Page Down take `largeStep`, Home and End jump to the ends; under a right-to-left `DirectionProvider` the rail fills from the right. A click or key glides the thumb there; dragging follows the pointer exactly. The thumb presses like a switch thumb.
  - The rail is outlined in `control`, the range fills with primary, and `--slider-radius` rounds the rail, range and thumb: round in rounded presets, square in square ones.
- **Toggle group** (`@/components/ui/toggle-group`): `ToggleGroup` (`defaultValue`, `value`, `onValueChange`, `multiple`, `orientation`, `disabled`; `variant`: `default | outline`; `size`: `sm | default | lg`) and `ToggleGroupItem` (`value`, `disabled`). Use it for buttons that stay pressed: a view switch (list or grid), filters that combine, text formatting in a toolbar. A value a form submits takes a RadioGroup or Checkboxes, and switching panels of content takes Tabs.
  - One at a time: `<ToggleGroup defaultValue={["list"]} aria-label="View"><ToggleGroupItem value="list"><ListIcon aria-hidden />List</ToggleGroupItem><ToggleGroupItem value="grid">…</ToggleGroupItem></ToggleGroup>`. The value is always an array. Pressing the pressed one clears it; control the value and ignore an empty change to keep one always on.
  - Several: `multiple`, for filters such as finishes or formatting.
  - Icon only: the toggle is square; give it an `aria-label`, and a Tooltip when the icon is not obvious. Name the group with `aria-label`.
  - `default` is a segmented control on a muted track, the same as the segmented TabsList, for a compact switch inside a card or toolbar. `outline` joins outlined buttons and fills a pressed one with primary, as a ticked checkbox fills, for filters where the pressed state must stand out.
  - Arrow keys move between toggles (they follow the reading direction under a `DirectionProvider`), Space or Enter presses one, and each toggle presses like a button. `--toggle-group-radius` sets the corners; unset, it follows `--tabs-radius`.
- **Table** (`@/components/ui/table`): `Table` (`density`: `comfortable | dense`; `sortMotion`: `instant | animated`; `containerClassName`), `TableHeader`, `TableBody`, `TableFooter`, `TableRow` (`selected`), `TableHead` (`sort`: `ascending | descending | none`; `onSort`), `TableCell`, `TableCaption`. Use it for records people compare across columns: print runs, stock, invoices. A list of people or things read one at a time stays a list; two or three facts about one thing take a description list.
  - `<Table aria-label="Print runs"><TableHeader><TableRow><TableHead>Run</TableHead><TableHead className="text-end">Copies</TableHead></TableRow></TableHeader><TableBody>{runs.map((run) => <TableRow key={run.id}><TableCell className="font-medium">{run.name}</TableCell><TableCell className="text-end tabular-nums">{run.copies}</TableCell></TableRow>)}</TableBody></Table>`. Name it with `aria-label` or a `TableCaption`. Numbers align to the end with `tabular-nums`, on the heading too.
  - Sorting: give a heading `sort` and `onSort`, and it becomes a button that says the order with an arrow and `aria-sort`. Sort the rows yourself in `onSort`: ascending first, then flip; only one column is sorted at a time, the others `"none"`. Key rows by the record (`key={run.id}`), never the index, so a re-sort moves them.
  - `--table-sort-motion: 1` (or `sortMotion="animated"` on one table) glides rows to their new places over `duration-base` when the same rows come back in a new order; rows a filter adds or removes appear in place, and reduced motion always re-orders at once. Unset, sorting is instant.
  - Selection: a first column of Checkboxes with `aria-label="Select Autumn catalogue"`, and `selected` on the row so it stays tinted. The heading's Checkbox selects all, `indeterminate` while only some are; the column shrinks to the box by itself.
  - Rows are `--table-row-height` tall, in spacing units (comfortable `calc(var(--spacing) * 12)`, dense `calc(var(--spacing) * 9)`), so the preset's spacing scales them. `density` sets it for one table.
  - Cells do not wrap. A table wider than its container scrolls sideways inside it, and while it scrolls, Tab reaches it so the arrow keys can scroll it; it is then a region named as the table is. `whitespace-normal` on a cell lets long text wrap.
- **Progress** (`@/components/ui/progress`): `Progress` (`value`, `max`, `min`, `format`, `locale`, `getAriaValueText`), `ProgressLabel`, `ProgressValue`. Use it for a task that takes more than a second or two and reports how far it has got: printing, an upload, an export. A wait you cannot measure takes `value={null}`; a short wait for content to arrive takes Skeletons where the content will be.
  - `<Progress value={68}><ProgressLabel>Sheets printed</ProgressLabel><ProgressValue /></Progress>`. The label sits at the inline start of a row above the track and the value, a percentage, at its end. Without a label row, name it: `<Progress value={25} aria-label="Uploading photographs" />`.
  - Say it your way with children on `ProgressValue`: `{(formatted, value) => `${value} of 2,400 sheets`}` with `max={2400}`.
  - The bar grows to a new value at `duration-slow`; reduced motion sets it at once. With `value={null}` a bar a third of the track long sweeps from the inline start on a loop, and under reduced motion the whole track fades in place instead.
  - The track and bar are outlined in `control`, so the bar stays readable on any primary, and `--progress-radius` rounds them: round in rounded presets, square in square ones.
- **Skeleton** (`@/components/ui/skeleton`): `Skeleton`, `SkeletonText` (`lines`), `SkeletonAvatar` (`size`: `sm | default | lg`); each takes `sweep`: `one-way | back-and-forth`. Use it where content is on its way for a moment: a list, a card, a profile loading. Show it in the shape of what is coming, in the same layout, so nothing moves when the content arrives. A task whose progress you can measure takes a Progress; a button waiting on its own action stays a button with its label changed.
  - Text: `<SkeletonText lines={3} />`. Each line is one line of the text it stands in for, from the font size (`text-sm` by default), so give it the classes the text will have: a name and a role are `<SkeletonText lines={1} className="w-28" />` and `<SkeletonText lines={1} className="w-20 text-[0.8125rem]" />` in the same column the text sits in.
  - An avatar: `<SkeletonAvatar size="sm" />`, the Avatar's size and `--avatar-radius` corners. An image or a badge: `<Skeleton className="aspect-[3/2] w-full" />`, `<Skeleton className="h-5.5 w-16" />`.
  - A card on its way is a real `Card` with skeletons inside, so its surface, corners and shadow are already right.
  - The skeletons are hidden from screen readers. Mark the region that is loading with `aria-busy={loading}`, and name it if nothing else does.
  - A light band sweeps across each from the inline start, from the right under `dir="rtl"`, again and again; `--skeleton-sweep: alternate` (or `sweep="back-and-forth"`) sweeps it across and back, turning smoothly at each end. Reduced motion stops it and leaves the muted fill. `--skeleton-radius` rounds lines and blocks.
- **Separator** (`@/components/ui/separator`): `orientation` (`horizontal | vertical`). Use it to divide unrelated content: sections of a form, items in an inline list. A heading or a card boundary already divides content; do not add one beside it.
  - `<Separator />` between blocks; `<Separator orientation="vertical" className="h-4" />` between inline items, with a height of its own since a vertical line has no content to size it.
  - It carries `role="separator"` and the orientation for assistive technology, and takes its colour from `--border`, so it follows the preset.
- **Breadcrumb** (`@/components/ui/breadcrumb`): `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink` (`render` makes it something other than an anchor), `BreadcrumbPage` (the current page, not a link), `BreadcrumbSeparator`, `BreadcrumbEllipsis` (steps collapsed off a long trail). Use it to show where a page sits among its ancestors on a site with real hierarchy; a single level back takes a plain "Back" link.
  - `<Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="/catalogue">Catalogue</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Autumn</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>`.
  - The separator is a chevron that mirrors under `dir="rtl"`; swap in `BreadcrumbEllipsis` for a step too deep to show.
- **Pagination** (`@/components/ui/pagination`): `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink` (`isActive`), `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`. Use it for page links on a run too long for one screen: search results, an order history. A feed that just keeps loading takes a "Load more" button or infinite scroll instead.
  - `<Pagination><PaginationContent><PaginationItem><PaginationPrevious href="/runs?page=2" /></PaginationItem><PaginationItem><PaginationLink href="/runs?page=1">1</PaginationLink></PaginationItem><PaginationItem><PaginationLink href="/runs?page=3" isActive>3</PaginationLink></PaginationItem><PaginationItem><PaginationEllipsis /></PaginationItem><PaginationItem><PaginationNext href="/runs?page=4" /></PaginationItem></PaginationContent></Pagination>`.
  - Each link is a real `<a>` in Button's classes (`isActive` takes the outline variant, the rest ghost), so it keeps every button state while staying a link a screen reader and the browser's own context menu treat as one; `Previous` and `Next` hide their word below the `sm` breakpoint and keep only the arrow, which mirrors under `dir="rtl"`.
- **Collapsible** (`@/components/ui/collapsible`): `Collapsible` (`open`, `defaultOpen`, `onOpenChange`, `disabled`), `CollapsibleTrigger`, `CollapsibleContent`. Use it for one section a reader opens by itself: advanced settings, a long note under a short one. Several sections that open one at a time as a set take an Accordion.
  - `<Collapsible><CollapsibleTrigger><ChevronDownIcon aria-hidden className="transition-[rotate] group-data-panel-open/collapsible-trigger:rotate-180" />Shipping details</CollapsibleTrigger><CollapsibleContent>…</CollapsibleContent></Collapsible>`.
  - The panel opens to its measured height and closes back to none, its text fading as it goes; reduced motion keeps only the fade and the height jumps.
- **Empty state** (`@/components/ui/empty-state`): `EmptyState`, `EmptyStateHeader`, `EmptyStateMedia` (an icon), `EmptyStateTitle`, `EmptyStateDescription`, `EmptyStateContent` (its actions). Use it where a list, table or search result has nothing to show, so the space reads as empty on purpose rather than broken.
  - `<EmptyState><EmptyStateHeader><EmptyStateMedia><SearchIcon aria-hidden /></EmptyStateMedia><EmptyStateTitle>No proofs match "Hokuto"</EmptyStateTitle><EmptyStateDescription>…</EmptyStateDescription></EmptyStateHeader><EmptyStateContent><Button variant="outline">Clear filter</Button><Button>New proof</Button></EmptyStateContent></EmptyState>`.
  - It is a dashed, rounded box with no component tokens of its own: the box takes `--card-radius`, the media tile `--avatar-radius`, as a tile of the same visual weight as an avatar.
- **Scroll area** (`@/components/ui/scroll-area`): `ScrollArea`, `ScrollAreaViewport`, `ScrollAreaScrollbar` (`orientation`: `vertical | horizontal`), `ScrollAreaThumb`. Use it where the browser's own scrollbar would shift the layout or look out of place: a sidebar list, a chip row, a long menu. A page that simply runs long needs no ScrollArea at all.
  - `<ScrollArea className="h-64 w-56 rounded-md border"><ScrollAreaViewport><ul>…</ul></ScrollAreaViewport><ScrollAreaScrollbar><ScrollAreaThumb /></ScrollAreaScrollbar></ScrollArea>`. Horizontal: add `orientation="horizontal"` on the Scrollbar and lay the viewport's content out in a row.
  - The scrollbar overlays the content, fading in on hover or while scrolling, and stays hidden where its axis has no overflow.
- **Resizable** (`@/components/ui/resizable`): `ResizablePanelGroup` (`direction`: `horizontal | vertical`), `ResizablePanel` (`defaultSize`, `minSize`, `maxSize`, all percent), `ResizableHandle` (`withHandle` shows a small grip). Use it for panels the reader trades space between: a sidebar and its content, a preview above its console. No persistence and no imperative API; sizes reset on reload.
  - `<ResizablePanelGroup direction="horizontal" className="h-64"><ResizablePanel defaultSize={30}>…</ResizablePanel><ResizableHandle withHandle /><ResizablePanel defaultSize={70}>…</ResizablePanel></ResizablePanelGroup>`.
  - The handle is `role="separator"` with `aria-valuenow`, dragged by pointer or moved by the arrow keys, Home and End; the arrow that grows it flips under RTL. It is not a Separator: that one only divides, it does not move.
  - ResizablePanel and ResizableHandle must be direct children of ResizablePanelGroup: it reads their positions from its own children to pair each handle with the panels either side of it.
- **Carousel** (`@/components/ui/carousel`): `Carousel` (`aria-label`), `CarouselContent`, `CarouselItem` (give it `basis-*` to show more than one at a time), `CarouselPrevious`, `CarouselNext`. Use it for slides the reader steps through one at a time: a proof's pages, a gallery, testimonials. No autoplay; a page of several unrelated things takes a plain grid.
  - `<Carousel aria-label="Proof pages"><CarouselContent><CarouselItem>…</CarouselItem><CarouselItem>…</CarouselItem></CarouselContent><CarouselPrevious /><CarouselNext /></Carousel>`.
  - A scroll-snap track underneath: drag it, or use the Previous and Next buttons, which disable at the ends. Each slide is `role="group"` with `aria-roledescription="slide"`, named "n of N".
- **Aspect ratio** (`@/components/ui/aspect-ratio`): `ratio` (width over height; `1`, a square, by default). Use it to hold a shape for an image, a video or an embed that loads later, so the page does not jump.
  - `<AspectRatio ratio={16 / 9}><img src={photo} alt="" className="size-full object-cover" /></AspectRatio>`. One child fills it; crop a taller or wider image with `object-cover`.
- **Spinner** (`@/components/ui/spinner`): `label` (read by a screen reader; "Loading" by default). Use it for a wait too short to measure: a button sending, a panel fetching. A wait you can measure takes a Progress; a moment or two of content on its way takes Skeletons in its shape.
  - Alone: `<Spinner label="Loading the run" />`. In a sending button: `<Button disabled><Spinner className="size-4" />Sending</Button>`.
  - It turns once every six base durations on the standard curve; reduced motion fades it in place instead of turning, so there is still a sign of life.
- **Kbd** (`@/components/ui/kbd`): `Kbd`, `KbdGroup` for a chord. Use it for a literal key or shortcut next to what it triggers, never to describe a gesture in words ("press Enter" stays text; `<Kbd>Enter</Kbd>` is the key itself).
  - `Press <Kbd>Esc</Kbd> to close`; a chord: `<KbdGroup><Kbd>Ctrl</Kbd><Kbd>Shift</Kbd><Kbd>P</Kbd></KbdGroup>`.
  - It is the mono typeface on a muted keycap with a stronger border at the foot; `--kbd-radius` squares or rounds it, a step tighter than a badge.
- **One-time code input** (`@/components/ui/one-time-code-input`): `OneTimeCodeInput` (`length`, `value`, `defaultValue`, `onValueChange`, `onValueComplete`, `disabled`), `OneTimeCodeInputSlot` (one per digit; render `length` of them), `OneTimeCodeInputSeparator` (between groups). Use it for a verification code sent by text or email. A password or any other free text stays an Input.
  - `<OneTimeCodeInput length={6} aria-label="One-time code" onValueComplete={verify}><OneTimeCodeInputSlot /><OneTimeCodeInputSlot /><OneTimeCodeInputSlot /><OneTimeCodeInputSeparator /><OneTimeCodeInputSlot /><OneTimeCodeInputSlot /><OneTimeCodeInputSlot /></OneTimeCodeInput>`.
  - Pasting the whole code fills every slot at once and fires `onValueComplete`. Each slot reads the Input's tokens, so `--input-radius` restyles it with every other field, and the filled slot's border takes the ring colour.
- **Dialog** (`@/components/ui/dialog`): `Dialog`, `DialogTrigger`, `DialogContent` (`showCloseButton`, `container`), `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`. Triggers and closes take a `render` prop: `<DialogTrigger render={<Button variant="outline" />}>Invite</DialogTrigger>`.
- **Alert dialog** (`@/components/ui/alert-dialog`): `AlertDialog` (`open`, `onOpenChange`), `AlertDialogTrigger`, `AlertDialogContent` (`container`), `AlertDialogHeader`, `AlertDialogMedia` (`variant`: `default | destructive`), `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogCancel`, `AlertDialogAction` (both take Button's `variant` and `size`). Use it for a question that must be answered before anything else happens: cancelling a run, deleting a proof, leaving with unsaved changes. A task with fields takes a Dialog; an undoable action needs no question at all, only a toast with Undo.
  - `<AlertDialog><AlertDialogTrigger render={<Button variant="destructive" />}>Cancel run</AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogMedia variant="destructive"><TriangleAlertIcon /></AlertDialogMedia><AlertDialogTitle>Cancel the Autumn catalogue run?</AlertDialogTitle><AlertDialogDescription>…</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep run</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={cancelRun}>Cancel run</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>`.
  - The title is the question; the description says what happens and what is kept. The cancel says what stays ("Keep run"), the action what it does ("Cancel run"), never "OK".
  - It is a Dialog in every look (`--dialog-radius`, `--dialog-shadow`, `--dialog-width`, the same pop and backdrop) with no close button in the corner. A click outside does nothing; Esc and the cancel answer no, and focus starts on the cancel, so a stray Enter never confirms.
  - Both buttons close it. For an action that takes a moment, control `open` and use a plain Button that closes it when the work is done. From a menu item, control `open` and set it in the item's `onClick`.
- **Sheet** (`@/components/ui/sheet`): `Sheet` (`open`, `onOpenChange`), `SheetTrigger`, `SheetContent` (`side`: `inline-end | inline-start | top | bottom`; `showCloseButton`, `container`), `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody` (`render`), `SheetFooter`, `SheetClose`. Use it for detail or a short task beside the page: a proof's details and comments, a job ticket to edit, filters, navigation on a small screen. A decision takes an AlertDialog; a short task that needs the whole attention takes a Dialog.
  - `<Sheet><SheetTrigger render={<Button variant="secondary" />}>View proof</SheetTrigger><SheetContent><SheetHeader><SheetTitle>Proof 3</SheetTitle><SheetDescription>…</SheetDescription></SheetHeader><SheetBody>…</SheetBody><SheetFooter><SheetClose render={<Button variant="outline" />}>Close</SheetClose><Button>Download PDF</Button></SheetFooter></SheetContent></Sheet>`.
  - `SheetBody` scrolls between the header and the footer and keeps the sheet's `px-6`; `render={<form />}` makes it the form. The footer sits over a rule at the foot, cancel first.
  - `inline-end` (the default) and `inline-start` follow the reading direction, so they swap under `dir="rtl"`. Side sheets are `--sheet-width` wide (24rem) and leave twelve spacing units of the page showing on a phone.
  - It is a Dialog from an edge: focus moves in and stays, Esc and the backdrop close it, focus returns to the trigger. It travels in at `duration-slow` and leaves at `duration-base`, turning back if closed while it opens; reduced motion fades it in place.
  - `--sheet-radius` rounds the side facing the page (unset, it follows `--dialog-radius`), and `--sheet-inset` holds the sheet off the edges so it floats with every corner rounded.
- **Drawer** (`@/components/ui/drawer`): `Drawer` (`open`, `onOpenChange`), `DrawerTrigger`, `DrawerContent` (`showCloseButton`, `container`), `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerFooter`, `DrawerClose`. Use it for a short task or a menu on a touch screen: it rises from the bottom and drags back down to dismiss, following the pointer as it goes. A panel from any edge opened and closed by a button alone, with no drag, takes a Sheet instead.
  - `<Drawer><DrawerTrigger render={<Button variant="outline" />}>Track shipment</DrawerTrigger><DrawerContent><DrawerHeader><DrawerTitle>Shipment HK-2291</DrawerTitle><DrawerDescription>…</DrawerDescription></DrawerHeader><DrawerFooter><DrawerClose render={<Button />}>Done</DrawerClose></DrawerFooter></DrawerContent></Drawer>`.
  - A grip handle sits above the header automatically; there is no separate handle component to add.
  - It travels in at `duration-slow` and leaves at `duration-base`, turning back if closed while it opens; a drag follows the pointer exactly and reduced motion fades it in place instead of sliding.
  - `--drawer-radius` rounds the top corners and the grip handle (unset, it follows `--sheet-radius`, then `--dialog-radius`); the handle stays a pill at any radius since its own height clamps it.

Hokusai is growing one component at a time. When you need one it does not have yet, build it on the Base UI primitive (`@base-ui/react/<part>`) with these rules: tokens only, `data-slot` on every part, `cn()` for `className`, a motion pattern for anything that enters or leaves, `focus-ring` on anything interactive. Do not copy another library's styling.

## Effects

Decorative, ambient pieces, catalogued separately from components. Same token rules apply: a looping animation is on the component's own `hokusai-*` keyframe, timed from the motion tokens, and reduced motion either stops it or fades it, never anything else.

- **Marquee** (`@/components/ui/marquee`): `Marquee` (`reverse`, `vertical`, `pauseOnHover`, `repeat`, default 4). A row (or column, `vertical`) of content that scrolls past without end: logos, short testimonials, a ticker. Give it enough children to fill the track once; `repeat` copies the whole set side by side so the loop has no visible seam, more of them hiding the seam on shorter content. It scrolls toward the start at a constant speed by default (upward if `vertical`, a deliberate exception to the usual eased motion so it never lurches); `reverse` scrolls toward the end instead, and the travel direction flips again under RTL since the copies themselves lay out the other way round. Reduced motion holds the first copy still; every other copy is `aria-hidden` and `inert`, since it is a decorative duplicate that should never take focus or a click.
- **Border beam** (`@/components/ui/border-beam`): `BorderBeam` (`size`, `reverse`). A point of light that travels the border of whatever it sits in, at a constant speed (the same deliberate exception to eased motion as Marquee). Drop it inside a `className="relative"` container as the first child; its own radius follows the card radius by default, so it turns through the same corner a Card already has, or set `--border-beam-radius` for some other container. The lap is a clockwise trip around a physical rectangle, not a reading-direction concept, so `reverse` is the only way to flip it; it does not mirror under RTL. Reduced motion holds it still at the top of its path.
- **Shimmer button** (`@/components/ui/shimmer-button`): `ShimmerButton`. A Button with a light sweeping across its surface on a loop, for a primary call to action worth a second glance. It is a Button in every other way (same `variant`, `size`, focus ring, disabled and press states), styled with Skeleton's own sweep technique in the button's text colour, so it reads on any variant. Reduced motion drops the sweep and leaves a plain Button.

## Before you finish

- [ ] No palette colours, hex values, `dark:` variants, numeric durations or stock easings in UI code.
- [ ] Every surface has a role (`background`, `card`, `popover`) and its foreground.
- [ ] Each region has one primary action and buttons that say what they do.
- [ ] Every custom interactive element has `focus-ring` and a visible label.
- [ ] Every form control sits in a `Field`, and errors show through `FieldError`.
- [ ] Sides are logical (`ps-`, `me-`, `start-`, `end-`), so the screen mirrors under `dir="rtl"`.
- [ ] Everything that appears or disappears uses a motion pattern.
- [ ] Spacing follows the rhythm above, with no pixel values.
- [ ] Check the screen in light and dark, and ideally in a second preset. If it only looks right in one, a value is hard-coded somewhere.
