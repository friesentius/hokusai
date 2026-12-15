---
name: hokusai
description: Build React + Tailwind interfaces with Hokusai's tokens, presets, motion system, Base UI components and page patterns so agent-made UI looks coherent and hand-crafted. Use when creating, restyling or reviewing UI in a project that uses Hokusai (components.json lists an @hokusai registry, or the stylesheet defines --motion-base and --typeface-sans), when setting Hokusai up in a React + Tailwind project, or when choosing or creating a Hokusai preset.
---

# Hokusai

Hokusai is a design system in three layers:

1. **Tokens.** CSS custom properties for colour, radius, density, type, elevation, motion and focus. A **preset** is one complete set of token values (light and dark).
2. **Utilities.** Tailwind v4 utilities that read the tokens: `bg-card`, `rounded-button`, `shadow-raised`, `duration-base`, `ease-enter`, `motion-pop`, `focus-ring`, `type-heading`.
3. **Components.** Hokusai's own components on Base UI primitives. Base UI supplies behaviour and accessibility; every visual decision comes from a token.

The look belongs to the preset. Your job is to compose with the utilities so a preset change restyles everything you built. Full token list: [references/tokens.md](references/tokens.md).

## Project configuration

`hokusai.json`, at the project root, is the design system's source of truth: the preset, the token values that differ from it, and the default props every component takes. The stylesheet's `:root` and `.dark` token blocks and `src/lib/hokusai-defaults.ts` are generated from it. Read it before you build or change UI (`npx hokusai-ui config --json` prints it with every value it resolves to), and never edit those three files by hand during feature work.

- **Leave defaults out.** A component that is not passed a prop takes the project's default, so write `<Button>`, not `<Button size="sm">` when `sm` is the default. Pass a design prop only when this one instance needs another value for a reason the user would agree with, such as a dense table toolbar or an icon-only button. Every configurable prop, its values and what each preset recommends are in [references/defaults.md](references/defaults.md).
- **Meaning and behaviour are yours.** Button `variant` (the one primary action per region), status badges, Alert variants, destructive actions, and functional props (content, handlers, `disabled`, `loading`, `open`, `value`, `aria-*`) are always set per instance.
- **Do not restyle a component through `className`.** Its corners, shadow, height and colours come from the tokens; changing them for every instance is a system change.
- **A system change is a refresh.** A request that changes the whole system ("make every button smaller", "rounder cards", another preset) is a `refresh`, never an edit to a screen or a generated file. Run it without `--yes` first, for example `npx hokusai-ui refresh --set button.size=sm` or `--preset ember`, and show the user what it prints: every changed token and default, and the call sites that follow or pin their own value. For a larger change, write a proposal file (a `hokusai.json`, whole or in part) and run `npx hokusai-ui refresh --config <file>`. Run it again with `--yes` only after the user approves. To let the user review it visually, run it with `--open` instead (it takes no `--yes`): it prints an address, and the user changes or applies the proposal there, beside the components as they are now; it writes only when they apply it. `--json` gives the same plan as data. In a project without `hokusai.json`, `refresh` adopts its current setup first.
- **Check before you finish.** Run `npx hokusai-ui check` and fix every error: drift between `hokusai.json` and the generated files. A warning that your code restates or overrides a project default, or restyles a component's corners, shadow or height through `className`, means the code works against the system: drop the prop or class, unless this one instance has a reason the user would agree with.
- **A new project.** If `hokusai.json` exists, `init` uses it as it is. Otherwise ask the user to run `npx hokusai-ui init` at a terminal, or run `init --open` for them to set it up in the browser; use `init --yes` only when they asked you to choose.

## Set up

Check first: `components.json` with an `@hokusai` entry under `registries`, or `--motion-base` in the main stylesheet, means Hokusai is installed. Do not install it twice.

A new project needs React, Tailwind CSS v4 and an `@/*` import alias (the shadcn/ui Vite or Next.js App Router setup). Then one command installs the tokens, motion system, base styles, `cn()` and the default preset, and records the Hokusai release in `components.json`:

```sh
npx hokusai-ui init
```

At a terminal, `init` asks the user how to set the project up. Where it cannot ask, or with `--yes`, it takes the preset's recommended setup; pass `--yes` only when the user asked you to choose. To let the user set it up visually, run `init --open`: it prints an address for them to open, and waits until they finish there. Start from another preset with `--preset ember` or `--preset ledger`, or set the project up from a file with `--config ./hokusai.json`. `init` writes `hokusai.json`, the project's design system: the preset, the token values that differ from it, and the default props every component takes. The stylesheet's tokens and `src/lib/hokusai-defaults.ts` are generated from it; commit the three together, and never edit the two generated ones by hand. Then add components by name:

Then add the components the screen needs:

```sh
npx hokusai-ui add button input textarea checkbox radio-group switch select combobox field dialog alert-dialog sheet popover tooltip menu tabs toast card badge avatar accordion slider toggle-group table progress skeleton
```

The rules for `add`, `--force` and `--overwrite`, how `hokusai.json` changes `init`, and the Next.js Server Component caveat are in [references/setup.md](references/setup.md). Read it before you run `add` or `init --force`.

## Presets

| Preset           | Character                                                                   | Reach for it when                                                |
| ---------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `sumi` (default) | Neutral ink, 0.5rem radius, Geist, crisp expo-out motion                    | Tools, dashboards, anything that should feel precise and quiet   |
| `ember`          | Warm paper, terracotta, Fraunces headings, pill buttons, soft spring motion | Consumer, editorial, hospitality, anything that should feel warm |
| `ledger`         | Newsprint, hard rules, square corners, hard shadows, brisk motion           | Bold marketing, developer tools with attitude, brutalist briefs  |

Switch an installed project to another preset (every token is replaced, component tokens included; defaults stay), after the user has seen the plan:

```sh
npx hokusai-ui refresh --preset ember
```

**Create a preset** when the project has its own brand:

- Prefer the showcase's preset builder: change tokens live, then export the registry item or the CSS.
- By hand: copy the `:root` and `.dark` blocks of the closest preset and change values. Keep every token.
- Colours are OKLCH. Every text pair must reach 4.5:1, for example `foreground` on `background` and `primary-foreground` on `primary`. `ring` must reach 3:1 against `background`, `card` and `popover`, and `control` against those and `muted`. The chart colours `chart-1` to `chart-5` reach 3:1 against `background`, `card` and `popover` too, and each keeps apart from its neighbours with colour vision deficiency, so keep both when you change one.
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

## Customising without forking

To restyle one subtree, one component type or one instance without a system change, set custom properties on a wrapper or a component token on `:root`, and pass `container` to every part that portals. The scopes, with examples, are in [references/customising.md](references/customising.md). Reach for the narrowest scope; a change that should apply everywhere is a `refresh`.

## Patterns

Before you compose a screen or a section, look for a pattern: a page or section already built from the components, installed as a block. Full list with each block's exports: [references/patterns.md](references/patterns.md).

- **Start from the closest one.** A sign-in page, a data table, a settings page, a pricing section, an empty state or an app shell is `npx hokusai-ui add <name>` away. It installs into `src/components/blocks/` with every component and block it uses, so the composition, spacing, states and responsive behaviour come with it.
- **Change the content, keep the composition.** Each block ships with sample content (`sample-data.ts`, a print studio). Replace the data, copy and links with your own; keep the layout, the order of actions and the states unless the product needs something else.
- **Pages and sections.** Page blocks (`SignInPage`, `NoPermission`, `AppShell`) fill the screen; section blocks (`FormSection`, `PageHeader`, `EmptyStates`) sit inside one. The `Example` exports show a section in place.
- **States are props.** Blocks that have states take them as props, such as `<SignInPage state="error" />` or `<ConfirmFlows open="delete" />`, so you can see every state before wiring your own logic.
- **Compose new screens from the same parts.** A screen no pattern covers still starts inside `AppShell` with a `PageHeader`, groups fields in `FormSection`s, and uses `EmptyStates` and `Alert` for its empty and error states.

## Components and effects

Every component (Button, Field, Input, Select, Dialog, Table, Chart and the rest) and every decorative effect (Marquee, Border beam, Prompt bar and the rest) has an entry in [references/components.md](references/components.md): import path, props, defaults and usage rules. Before you use a component, read its entry there; never guess a prop or a variant from another library.

Two rules hold for all of them:

- Put a form control in a `Field` with a `FieldLabel` and `FieldError`. A `Select` is the exception: label it with `SelectLabel`.
- Hokusai is growing one component at a time. When you need one it does not have yet, build it on the Base UI primitive (`@base-ui/react/<part>`) with these rules: tokens only, `data-slot` on every part, `cn()` for `className`, a motion pattern for anything that enters or leaves, `focus-ring` on anything interactive. Do not copy another library's styling.

## Before you finish

- [ ] The screen starts from the closest pattern in [references/patterns.md](references/patterns.md), or says why none fits.
- [ ] No palette colours, hex values, `dark:` variants, numeric durations or stock easings in UI code.
- [ ] Every surface has a role (`background`, `card`, `popover`) and its foreground.
- [ ] Each region has one primary action and buttons that say what they do.
- [ ] Every custom interactive element has `focus-ring` and a visible label.
- [ ] Every form control sits in a `Field`, and errors show through `FieldError`.
- [ ] Sides are logical (`ps-`, `me-`, `start-`, `end-`), so the screen mirrors under `dir="rtl"`.
- [ ] Everything that appears or disappears uses a motion pattern.
- [ ] Spacing follows the rhythm above, with no pixel values.
- [ ] Check the screen in light and dark, and ideally in a second preset. If it only looks right in one, a value is hard-coded somewhere.
- [ ] `npx hokusai-ui check` reports no error, and no warning you cannot name a reason for.
