# Project configuration

A Hokusai project keeps its design system in one file, `hokusai.json`, at the project root beside `hokusai-lock.json`, the record of what Hokusai installed. This page covers how a project gets one, what it holds, what the CLI generates from it and never overwrites, how the system changes later, and how agents work with it. The commands are summarised in the [README](../README.md#project-configuration).

## Setting a project up

`npx hokusai-ui init` sets Hokusai up and writes `hokusai.json`. It decides the setup in this order:

1. **The project already has a `hokusai.json`.** A project a planning tool started, with `hokusai.json` but no Hokusai setup yet, is set up from it as it is, without asking for a preset. A project already set up, such as a fresh clone, carries the generated files too, so `init` changes nothing; `init --force` writes the stylesheet's tokens and the defaults module again from `hokusai.json` (at a terminal, `init` asks before it does). `--preset`, `--config` and `--open` are refused: changing an existing system is `refresh`'s job.
2. **`--config ./hokusai.json`** sets the project up from a file you bring, whole or partial: what it leaves out takes the preset's recommendation.
3. **`--open`** opens the visual setup in your browser (below).
4. **`--yes`**, or a run without a terminal (an agent, CI), takes the preset's recommended setup. `--preset ember` or `--preset ledger` picks the preset; `sumi` is the default.
5. **At a terminal**, `init` asks how to set the project up: in the visual setup (the recommended answer), by answering a few questions there (the preset, the control size, the style of tabs and accordions, and the first day of the week), or by taking the recommended setup.

### The visual setup

`init --open`, or the first answer to `init`'s question, serves the showcase's guided setup from the CLI package on `127.0.0.1` and opens it in your browser. Its steps are Preset, Colour, Shape, Type, Motion, Components and Review, beside a live preview of real components that read the defaults you choose, as your project's will. Every step can go back to the recommendation, so you can click straight through. Finishing hands the `hokusai.json` back to the CLI, which applies it as it would a file. Nothing is written before that; Cancel in the page, or Ctrl+C at the terminal, writes nothing.

The page is the CLI's own build, so it shows only its release's presets and defaults. It answers only at its own address and only to the page it opened, which carries a one-time key in the address's fragment. If the browser does not open, the CLI prints the address: open it yourself. `BROWSER=none` stops it opening one, and `BROWSER=<command>` opens that one.

The same steps run in the showcase at `?setup` (`npm run dev` in this repository), without the CLI: they end with a `hokusai.json` to download and hand to `init --config`. The showcase's Export preset dialog also offers a `hokusai.json` for the preset you built.

## What `hokusai.json` holds

```json
{
  "$schema": "https://raw.githubusercontent.com/friesentius/hokusai/refs/tags/v0.1.0/public/config/hokusai.schema.json",
  "preset": "ember",
  "tokens": {
    "light": { "primary": "oklch(0.5 0.13 250)" },
    "dark": {},
    "shared": { "radius": "0.75rem" },
    "components": { "button-radius": null }
  },
  "themes": {
    "nord-light": { "mode": "light", "tokens": { "primary": "#3b5b84", "ring": "#3b5b84" } },
    "midnight": { "mode": "dark", "tokens": { "background": "oklch(0.18 0.03 265)" } }
  },
  "defaults": {
    "button": { "size": "sm" },
    "tabs": { "variant": "line" }
  }
}
```

- **`$schema`** pins the file to its release. Editors validate it against the release's schema, and `check` fails when it names another release than the one `hokusai-lock.json` records.
- **`preset`** is the shipped preset the tokens start from: `sumi`, `ember` or `ledger`.
- **`tokens`** holds only the values that differ from the preset, by where they live: `light` and `dark` for the colours and shadows each mode sets, `shared` for everything both modes share (radius, density, type, motion, focus), and `components` for the optional per-component tokens, where `null` unsets one the preset sets. Every token and its purpose is listed in [the token reference](../skills/hokusai/references/tokens.md).
- **`themes`**, which a project may leave out, holds its [named themes](#named-themes): palettes the page switches between with `data-theme`, each starting from the light or the dark mode.
- **`defaults`** holds the default props every component takes when an instance leaves the prop out. The CLI writes them out in full; a file you write may leave some out, and those take the preset's recommendation. Every configurable prop, its values and each preset's recommendation are in [the defaults reference](../skills/hokusai/references/defaults.md).

Only style and behaviour props are configurable: a button's size, a tab list's style, a tooltip's delay, the first day of the week. Props that carry meaning for one instance never are: a button's `variant` (one primary action per region), status badges, Alert variants, destructive menu items, icon sizes, Field `orientation`, and the placement of menus, selects, popovers and hover cards. Neither are functional props such as content, handlers, `disabled` or `aria-*`.

## What the CLI generates from it

`hokusai.json` is the source of truth. Two files are generated from it, and the three are committed together:

- **The stylesheet's token blocks**, `:root` and `.dark` in the stylesheet `hokusai-lock.json` names: the preset's values with `tokens` over them. A project with themes also gets a `[data-theme="<name>"]` block for each.
- **`src/lib/hokusai-defaults.ts`**, the defaults module. Every Hokusai component imports it as `@/lib/hokusai-defaults` and reads its default props from it: through its parameter defaults, and through `defaultVariants` for the variant helpers, so `badgeVariants()` in a Server Component takes the project's neutral badge style too. A project set up before `hokusai.json` has the stock module, which matches the components' shipped defaults.

Edit neither by hand. `npx hokusai-ui check` fails when either differs from what `hokusai.json` generates, and `init --force` writes both again. A [structure-only install](#structure-only-installs) generates the defaults module alone.

## Named themes

A project that offers more than one palette, such as a theme picker in its settings, names each in `themes`. A theme starts from one mode's colours and shadows, `"light"` or `"dark"`, as `tokens` and the preset resolve them, and sets the ones it changes in its `tokens`:

```json
"themes": {
  "nord-light": { "mode": "light", "tokens": { "primary": "#3b5b84", "ring": "#3b5b84" } },
  "midnight": { "mode": "dark" }
}
```

- **A name** is the value `data-theme` takes: lowercase letters, digits and hyphens, starting with a letter.
- **`mode`** is the mode the theme starts from. Every colour and shadow it leaves out takes that mode's value, so a theme with no tokens of its own is the light or dark mode under its own name, and a change to the mode's tokens reaches it.
- **`tokens`** holds colours and shadows only, the tokens `light` and `dark` hold. A value a theme sets stays its own when the preset or the mode's tokens change. The radius, density, typefaces, motion and component tokens are the project's, in every theme.

Each theme is generated into the stylesheet after `:root` and `.dark` as a block of its own, `[data-theme="nord-light"] { ... }`, with every colour and shadow it resolves to, so it holds whether or not `.dark` is set around it.

### Switching at runtime

Set the attribute on the page, or on any element to theme that subtree:

```js
document.documentElement.dataset.theme = "nord-light" // the whole page
delete document.documentElement.dataset.theme // back to :root, or .dark where it is set
```

Without `data-theme`, the page has the light mode (`:root`) and, under `.dark`, the dark one, as before. Where `data-theme` and `.dark` are on the same element, the theme wins. Hokusai's components read only the tokens, so a theme restyles them fully. Tailwind's `dark:` variant still follows `.dark` alone: if your own code uses `dark:`, set `.dark` beside a theme whose mode is `dark`. A popup that portals out of a themed subtree takes the page's theme unless you pass it that subtree as its `container`, as for [any subtree](../skills/hokusai/SKILL.md#customising-without-forking).

### Changing themes

Themes change through `refresh`, like the rest of the system:

- `--set themes.midnight.mode=dark` adds a theme or moves it to the other mode, `--set themes.midnight.primary="oklch(0.7 0.15 250)"` sets one of its tokens (an empty value or `null` gives the token back to its mode), and `--set themes.midnight=null` takes the theme out.
- `--config proposal.json` with `"themes"` changes the themes it names: a theme's `mode` and `tokens` go over the ones it has, and `null` takes a theme or one of its tokens out. A whole `hokusai.json` with `"themes"` replaces them all.
- A proposal that names no themes keeps the project's, including a change of preset: the themes then start from the new preset's modes, and keep the values they set.

`refresh` lists each theme added, removed or moved, and each value that changes, then writes the theme blocks with the rest. The visual setup and `refresh --open` do not edit themes: they keep the project's, with any change `--set` or `--config` proposed, which `refresh --open` lists under Themes for you to apply or keep as it was. A theme it takes out leaves the stylesheet with it: the tokens Hokusai wrote go, and a declaration of your own in that block stays. `init --force` and `update` write every theme's block again from `hokusai.json`.

`check` fails when a theme's block is missing or a value in it differs from `hokusai.json`. It also measures each theme on the contrast pairs every shipped preset is tested on, and warns, failing only with `--strict`, where text falls under 4.5:1 on its fill (`foreground` on `background`, `primary-foreground` on `primary`, and the rest) or a focus ring, control outline or chart series under 3:1 against the surfaces it sits on. It reads literal colours (`oklch()`, `oklab()`, `rgb()`, `hsl()`, hex, `white` and `black`); a value such as `var(--brand)` or `color-mix()` is not measured. The preset's own light and dark modes are tested in Hokusai's release, so `check` does not measure them.

## Structure-only installs

`npx hokusai-ui init --no-values` sets a project up whose token values live in CSS of its own: a site that keeps its colours in a theme file, for one, and checks that no other file holds a literal colour. The stylesheet gets Hokusai's structure and no value:

- **Written:** the token mapping in `@theme inline` (`--color-primary: var(--primary)`, the radius scale, typefaces, elevation and motion curves, and each component's mapping as you add it), the `dark` variant, the duration, motion, focus and heading utilities, the reduced-motion rules and the base styles.
- **Never written:** the `:root` and `.dark` token blocks a preset sets, named themes' blocks, the preset's font imports and font packages. `add preset-<name>` and `add ./preset-x.json` are refused.

Your CSS defines what the mapping reads, every token on `:root` and, for a dark mode, the colours and elevations on `.dark`, and loads the typefaces `--typeface-sans`, `--typeface-heading` and `--typeface-mono` name. Every token and its purpose is in [the token reference](../skills/hokusai/references/tokens.md): the colour roles, `radius`, `spacing`, the typefaces, `heading-weight` and `heading-tracking`, the `motion-*` durations, curves and distances, `focus-width` and `focus-offset`, the four `elevation-*` shadows, and the optional component tokens, which a component reads only when set. A token you leave undefined leaves the utilities that read it without a value.

`hokusai-lock.json` records the choice as `"values": "external"` under `project`, so every later command keeps to it:

| Command   | In a structure-only project                                                                                                                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `init`    | Running it again, with or without `--no-values`, keeps the project structure only. `--open` is refused, as is a `hokusai.json` or `--config` file that sets `tokens` or `themes`.                                                   |
| `add`     | Installs components, patterns and the skill with their token mapping. Presets are refused.                                                                                                                                          |
| `update`  | Merges the new release's structure value by value, keeping what you changed, and writes no value.                                                                                                                                   |
| `refresh` | Changes defaults (`--set button.size=sm`) and writes `hokusai.json` and the defaults module. A preset, a token value, a theme and `--open` are refused. Without `hokusai.json` it is refused: run `init --force` to write it again. |
| `check`   | Compares no token value. It fails if `hokusai.json` sets `tokens` or `themes`, and checks the defaults module and your call sites as usual.                                                                                         |
| `config`  | Prints `"values": "external"` in place of the token values.                                                                                                                                                                         |

`hokusai.json` keeps its `preset`, which sets the recommended defaults, and every default; its `tokens` stay empty, and it has no `themes`. The choice is made at the first `init`: `init --no-values` in a project Hokusai already writes values into is refused, so its stylesheet never ends up half Hokusai's.

## What the CLI never overwrites

| Situation                                    | What happens                                                                                                                                                                                                                                                                           |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `init` where `hokusai.json` exists           | Applies it as it is and never asks for a preset. `--preset`, `--config` and `--open` are refused, naming the `refresh` to run instead.                                                                                                                                                 |
| `init --force`                               | Writes the stylesheet's tokens and the defaults module again from `hokusai.json`, and resets `cn()`. It never changes `hokusai.json`, and never moves a project to another release.                                                                                                    |
| `add <component>`                            | Installs the component and asks (or, without a terminal, refuses) before it overwrites a file you changed. It never touches the tokens, `hokusai.json` or the defaults module; it creates the module only if it is missing, and warns if it drifted.                                   |
| `add preset-<name>` or `add ./preset-x.json` | Refused where `hokusai.json` exists, naming the `refresh --preset` that does it with a preview. In a project set up before `hokusai.json`, it switches the preset as before and suggests adopting.                                                                                     |
| `update`                                     | Merges Hokusai's changes into the files you changed and keeps your changes; where both touch the same lines, it keeps your file and shows both. Then it writes the stylesheet's tokens and the defaults module again from `hokusai.json`, and points its `$schema` at the new release. |
| A project set up before `hokusai.json`       | `refresh` adopts it: it reads the stylesheet and the defaults module back into a `hokusai.json` on the nearest preset, with the values of its own as overrides, so nothing visible changes.                                                                                            |

## Checking a project

`npx hokusai-ui check` compares the project with `hokusai.json`. Errors, which fail it: `hokusai.json` is invalid for its release, names another release than `hokusai-lock.json`, or the stylesheet's tokens (a named theme's included) or the defaults module differ from what it generates (in a [structure-only install](#structure-only-installs), the defaults module alone). Warnings, which `--strict` turns into failures: a [named theme](#changing-themes) whose text or controls fall short of the contrast the shipped presets reach, a call site that restates a default (`<Button size="default">` where `default` is the project's size), one that overrides a configurable default, or a `className` on a Hokusai component that replaces its corners, shadow or height (`rounded-*`, `shadow-*`, `h-*`). Hokusai's own files in `components/ui` and `components/blocks` are not scanned, nor are `.astro` templates: in an Astro project, the React files are. `--json` prints the report. It reads the release's catalogue once and works offline after.

## Changing the system: refresh

`npx hokusai-ui refresh` is the one way the design system changes. A proposal comes from any of:

- `--set button.size=sm` for a default (`<component>.<prop>=<value>`), `--set light.primary="oklch(0.55 0.2 260)"` for a token (`<light|dark|shared|components>.<token>=<value>`; `components.<token>=null` unsets one), or `--set themes.midnight.mode=dark` and `--set themes.midnight.primary=<value>` for a [named theme](#changing-themes). Repeat it for more.
- `--preset ember`, or `--preset ./preset-studio.json` for a preset exported from the showcase. A preset change keeps the project's defaults and its themes, and says which defaults the new preset recommends.
- `--config proposal.json`: a `hokusai.json`, whole or partial. A partial one changes only what it names.

`refresh` then lists every token and default that changes, before and after, and where each lands in your code: how many call sites leave the prop out and follow the new default, which pass a value of their own and stay (listed by file and line, for you to review), and which `className` overrides replace a changed token. It never edits your screens.

- **At a terminal** it asks before it writes `hokusai.json`, the stylesheet's tokens and the defaults module together, then lists the files to commit.
- **Without a terminal** it prints the plan and writes nothing, unless you pass `--yes`. `--json` prints the plan as data instead.
- **`--open`** shows the same review in your browser: every step starts from `hokusai.json` with the proposal over it, the last lists each change beside the components as they are now, with where it lands in your code and a Keep button to drop it, and applying it there writes the files. It takes neither `--yes` nor `--json`, and works without a terminal. A project on another release reviews with that release's CLI: `npx hokusai-ui@<release> refresh --open`.

The showcase does the same at `?refresh`: open a project's `hokusai.json`, change what you like, and download the proposal for `refresh --config`.

## For agents

The [agent skill](../skills/hokusai/SKILL.md) teaches these rules: read `hokusai.json` first, leave the project's defaults out, never restyle a component through `className`, change the system only through `refresh`, and run `check` before finishing. A tool that plans designs works through the same commands:

- **Read the current system:** `npx hokusai-ui config --json` prints the release, `hokusai.json`, every token value per mode it resolves to, and every default. The release's catalogue (presets, tokens, configurable props and their values, each preset's recommended defaults) is `public/config/catalogue.json` at the release's tag, and the file's schema `public/config/hokusai.schema.json`.
- **Set a project up:** write `hokusai.json` (or a file elsewhere), then `npx hokusai-ui init` (or `init --config <file>`).
- **Propose a change:** `npx hokusai-ui refresh --config <proposal> --json` returns the plan without writing: `{ release, adopted, applied, changes, drift, config }`, each change with where it lands. Show it to the person who owns the design system, and apply with `--yes` only after they approve, or let them review and apply it themselves with `--open`.
