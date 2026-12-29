# Hokusai

Hokusai is a design system for React and Tailwind CSS, made to be used by coding agents. It gives any project, in any style, components that feel coherent, professional and hand-crafted, and it gives agents the rules to keep them that way.

- **Tokens, not themes.** One token layer covers colour, radius, density, typography, elevation, focus and motion. Every value can be overridden per project, per subtree, per component or per instance.
- **Presets for any style.** A preset is one complete set of token values for light and dark. Three ship today, and the showcase builds new ones live.
- **Own components on Base UI.** Base UI supplies behaviour and accessibility. Hokusai supplies the look and the feel, entirely through tokens.
- **Patterns to start from.** Pages and sections composed from the components (an app shell, sign-in, an edit form with a save bar, a data table, a dashboard, settings, a pricing section, empty and error states) install as blocks, so agents start from proven layouts instead of inventing new ones.
- **Motion as part of the system.** Named durations and curves, shared enter, exit and press patterns, interruptible transitions, and reduced motion built in.
- **One command to install.** `npx hokusai-ui init` installs the system into a project, and `npx hokusai-ui add button` adds a component. The code lands in your repo, so it is yours to change, and `npx hokusai-ui update` brings in later releases without losing your changes.
- **An agent skill.** `skills/hokusai/SKILL.md` teaches coding agents how to install Hokusai, pick or make a preset, and compose UI that stays coherent.

## Install

You need a Vite + React, Next.js App Router or Astro + React project with TypeScript, Tailwind CSS v4 and an `@/*` import alias onto the folder your code is in, such as `"@/*": ["./src/*"]` or `"@/*": ["./client/*"]`. Vite's `react-ts` template and `create-next-app` give you TypeScript and the alias, and Tailwind's [Vite](https://tailwindcss.com/docs/installation/using-vite) and [Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs) guides add Tailwind. In an Astro project, `npx astro add react tailwind` adds React and Tailwind, and the alias goes in `tsconfig.json`'s `compilerOptions` as `"paths": { "@/*": ["./src/*"] }` (see [Astro](#in-an-astro-project)). Then:

```sh
npx hokusai-ui init
npx hokusai-ui add button dialog card
```

`init` adds the token layer, the motion utilities, the base styles, `cn()` and the default preset to your stylesheet, installs the fonts and the project defaults module (`src/lib/hokusai-defaults.ts`, below), and records the Hokusai release and every file it installed in `hokusai-lock.json`. Start from another preset with `npx hokusai-ui init --preset ember` (or `ledger`).

It also writes `hokusai.json`, the project's design system in one file, and asks how to set it up: see [Project configuration](#project-configuration).

`add` installs components, patterns, presets and the agent skill by name, with everything they use, from the release `hokusai-lock.json` records, so a project stays on one release however often you add to it. Every name is a Hokusai item: an unknown name stops the command with a suggestion and never falls back to another registry. To add every component:

```sh
npx hokusai-ui add button input textarea checkbox radio-group switch select combobox field dialog alert-dialog sheet popover tooltip menu tabs toast card badge avatar accordion slider toggle-group table progress skeleton separator kbd spinner aspect-ratio scroll-area collapsible breadcrumb pagination pagination-bar hover-card context-menu menubar navigation-menu one-time-code-input drawer empty-state calendar date-picker command-palette sidebar resizable carousel marquee border-beam shimmer-button rainbow-button aurora-text retro-grid animated-grid-pattern interactive-hover-button text-animate number-ticker streaming-text magic-card tool-chips bento-grid loading-state thinking-state task-rows approval-card prompt-bar alert input-group stepper chip file-drop-zone sortable-list composer chart native-select
```

The package is `hokusai-ui` (the `hokusai` name on npm belongs to another project); installed in a project with `npm install -D hokusai-ui`, its command is `hokusai`. `npx hokusai-ui` runs the latest release, and `npx hokusai-ui@0.4.0 init` installs this one. The CLI installs everything itself and reads only Hokusai's release: there is no shadcn CLI and no `components.json` to set up. It supports Vite, Next.js App Router and Astro apps (Astro with its React integration), which the end-to-end tests install every item into. Hokusai's components are TypeScript, so in a JavaScript-only project `init` stops and says so.

`hokusai-lock.json` records the release the project is on, its stylesheet and import aliases, the items you asked for and the ones they brought in, and a hash of every file as Hokusai installed it. That is how the CLI tells your changes from Hokusai's own files, so commit it with them and leave it to the CLI.

### In an existing project

- **A shadcn/ui project.** `init` asks before it changes anything. It leaves `components.json` and your other registries as they are; replaces `cn()` with Hokusai's; and replaces the theme variables in your stylesheet with Hokusai's tokens. Your components stay as they are. Where it cannot ask, as when an agent or CI runs it, it changes nothing and exits with an error; pass `--force` to go ahead.
- **Files you changed.** When `add` would overwrite a file that differs from Hokusai's, such as a component you edited or a shadcn/ui component of the same name, it shows how each differs and asks; answering no keeps your files and installs the rest. Where it cannot ask, it shows the same differences, changes nothing and exits with an error; pass `--overwrite` to replace them. A file whose name differs from Hokusai's only in case or extension, such as your own `Button.jsx` beside Hokusai's `button.tsx`, stops the install until you rename or move it: an import of Hokusai's could reach yours instead, as bundlers try `.js` and `.jsx` before `.tsx` and macOS and Windows take `Button` and `button` for one name.
- **Packages you already have.** Hokusai installs each package its items need at the version it is built and tested on, such as `@base-ui/react@1.9.0`. A package your project already has on the same major, or a later one, stays as it is, and `add` notes one that differs from the version Hokusai is tested on; it never moves a package back. One on an earlier major than the items are built for, such as `recharts` 2 where the chart is built on recharts 3, is listed with the version it needs, and `add` asks before moving it forward; answering no keeps yours, and the summary says the item may not type-check or work until you move forward. Where it cannot ask, it changes nothing and exits with an error; pass `--overwrite` to move those packages forward. `init` leaves the versions of packages you already have as they are.
- **Hokusai already set up.** Running `init` again changes nothing unless you confirm, or pass `--force`, which writes the stylesheet's tokens and the defaults module again from `hokusai.json` and resets `cn()`, and leaves your components alone. It never changes `hokusai.json`, so `--preset`, `--config` and `--open` are refused there. It never moves a project to another release; `update` does. Running `add` again leaves identical files as they are, and never rewrites the defaults module: it creates the module if it is missing and warns if it no longer matches `hokusai.json`.
- **Set up before `hokusai.json`.** `refresh` adopts the project as it is: it reads the stylesheet's tokens and the defaults module back into a `hokusai.json` on the nearest preset, with the values of its own as overrides, so nothing visible changes. `init --force` instead sets the project up as a new one: it asks, or takes the recommended setup, resets the stylesheet's tokens to the chosen preset, writes the chosen defaults to `src/lib/hokusai-defaults.ts` and writes `hokusai.json`. Until either, `add` works as before, and `check` says there is no `hokusai.json` to check against.

In a Next.js App Router app, the interactive components and blocks carry `"use client"`, so a Server Component page can render them. That makes most of their variant helpers client-only too, such as `fieldVariants()`: call those from a Client Component. A few components whose variant helper has no component state of its own (`badgeVariants`, `avatarVariants`, `cardVariants`, `chipVariants`, `sheetVariants`, `toggleGroupVariants`, `toggleGroupItemVariants`) ship that helper from a separate server-safe module instead. Server code must import it from that module, `@/components/ui/<name>-variants`, such as `import { badgeVariants } from "@/components/ui/badge-variants"` for the usual shadcn `Link` pattern. The component file still re-exports it, but only for Client Components and existing imports: through the component it stays client-only.

### In an Astro project

Hokusai's components are React components, so an Astro project needs its React integration: `init` stops, changing nothing, in an Astro project without `@astrojs/react` in its `package.json` and `astro.config`, and in one without the `@/*` alias, and says how to add each. It finds the stylesheet that imports Tailwind (`src/styles/global.css` after `npx astro add tailwind`); import that stylesheet in your layout. Astro has no React Server Components: it renders a React component to HTML on the server and hydrates it in the browser only where an `.astro` file gives it a client directive. So, as in a Vite app, the components install without `"use client"`, which would mark nothing there.

- **Static or interactive.** `<Button>` or `<Card>` in an `.astro` file renders as HTML and ships no JavaScript. A component people interact with needs a directive, such as `<Switch client:load />` or `client:visible`, or it renders but never responds. `add` says so after it installs into an Astro project.
- **Compound components share React state, so compose them in a React component.** Each component an `.astro` file renders is an island of its own, so a `<Dialog>` and its `<DialogTrigger>` and `<DialogContent>` written there would not share their state. Write a React component (a `.tsx` file) that composes them, and render that one in the `.astro` file with a directive.
- **`check` reads your React files.** It scans `.tsx` and `.ts` files for call sites, not `.astro` templates: a default restated in an `.astro` file is not reported.

### Structure only: token values in your own CSS

`npx hokusai-ui init --no-values` sets Hokusai up structure only, for a project whose token values live in CSS of its own, such as a site that keeps every colour in a theme file and checks that no other file holds a literal colour. Hokusai writes the token mapping (`--color-primary: var(--primary)` and the rest), the motion utilities, the focus ring, the base styles and the reduced-motion rules into your stylesheet, and no value: no `:root` or `.dark` token blocks, none of a preset's typefaces or font packages. Your own CSS defines every token the mapping reads, on `:root` (and `.dark` for a dark mode), and loads the typefaces they name; the [token reference](skills/hokusai/references/tokens.md) lists them.

`hokusai-lock.json` records the choice (`"values": "external"` under `project`), and every later command keeps to it: `add` installs components with their token mapping and refuses presets, `update` merges the structure and writes no value, `refresh` changes defaults only and refuses a preset, a token value or `--open`, and `check` leaves the values to you, failing only if `hokusai.json` sets some. `hokusai.json` still holds the preset (which sets the recommended defaults) and every default, and `src/lib/hokusai-defaults.ts` is still generated from it. The choice is made at the first `init`: a project set up with Hokusai's values stays that way.

### Updating and removing

`npx hokusai-ui update` moves the project to the CLI's release. Files you never changed take the new release's text. Hokusai's changes are merged into files you changed, so your changes stay; where yours and Hokusai's touch the same lines, the file stays as you have it and `update` shows both. The stylesheet is merged value by value, keeping the values you changed, and new packages the release needs are installed, as are packages you have on an earlier major than the release is built for, moved forward to the versions it needs. At a terminal it shows what it will change and asks first; without one it changes nothing unless you pass `--yes`. `--dry-run` only shows it, and `--overwrite` takes Hokusai's text where your changes conflict with it.

`npx hokusai-ui remove <name>` removes items: the files of theirs you never changed, and their CSS. It keeps files you changed unless you pass `--force`, refuses while your code still imports the item, and names the npm packages no Hokusai item uses any more, for you to uninstall if your own code does not use them either.

### Moving from the shadcn CLI

Hokusai 0.2.0 and earlier installed through the shadcn CLI, which recorded the release in `components.json`. Hokusai now installs itself. In a project installed that way, run this once:

```sh
npx hokusai-ui migrate
```

`migrate` records every Hokusai file it finds in `hokusai-lock.json`, against the release `components.json` names, and records the files you changed as your changes, so a later `update` merges into them. It makes the `"use client"` lines consistent where the shadcn CLI kept them in some files and dropped them from others, and takes Hokusai's entry out of `components.json`. When Hokusai was all shadcn served, it deletes `components.json` and uninstalls the `shadcn` package; when the project still uses shadcn (another registry in `components.json`, an import from the `shadcn` package, or files in the ui directory that are not Hokusai's), it keeps both and says why. Your components and stylesheet stay as they are. `--dry-run` shows what it would do and changes nothing. Then `npx hokusai-ui update` moves the project to this release. Until you migrate, `init`, `add` and `update` stop and tell you to run it.

## Project configuration

`hokusai.json`, at the project root beside `hokusai-lock.json`, is the project's design system in one file: the preset, the token values that differ from it, and every default prop the components take, such as the button size or the tab style. The stylesheet's `:root` and `.dark` token blocks and `src/lib/hokusai-defaults.ts`, which the components read their default props from, are generated from it. A project with more than one palette names each in `themes`, starting from the light or the dark mode, and switches between them at runtime with `data-theme="<name>"` on the page or on any element; each gets a block of its own in the stylesheet, and `check` warns where one falls short of the contrast the shipped presets reach ([named themes](docs/configuration.md#named-themes)). Commit the three together, and change them only through the CLI. A component you add later reads the same defaults, so `<Button>` is the project's button wherever it appears; pass a prop only where one instance needs another value.

`init` writes it. At a terminal, `init` first asks how to set the project up: in the visual setup, which it opens in your browser (the showcase's guided setup, served by the CLI on your machine, with every choice previewed live on real components), by answering a few questions there (the preset, the control size, the style of tabs and accordions, and the first day of the week), or by taking the preset's recommended setup. `--open` goes straight to the visual setup, and works without a terminal too: the CLI prints the address and waits for you to finish. `--yes` takes the recommended setup without asking, as a run without a terminal does, and `--config ./hokusai.json` sets the project up from a file you bring. In a project that has a `hokusai.json` but no Hokusai setup yet, as a planning tool leaves it, `init` sets the project up from it without asking for a preset; in one already set up, such as a fresh clone, it changes nothing, and `init --force` writes the generated files again from `hokusai.json`.

`npx hokusai-ui check` tells you whether the project still matches `hokusai.json`. It fails when the stylesheet's tokens or the defaults module differ from what `hokusai.json` generates, or when `hokusai.json` is invalid or names another release. It warns, without failing, where your code restates a project default (`<Button size="default">`), overrides one, or restyles a Hokusai component's corners, shadow or height through `className`; `--strict` fails on those too, and `--json` prints the report for a script or an agent. Files in `components/ui` and `components/blocks` are Hokusai's and not scanned. `npx hokusai-ui config --json` prints the project's design system: the release, `hokusai.json`, every token value it resolves to and every default.

The file format, every configurable default, what the CLI never overwrites, and how agents use it are in [docs/configuration.md](docs/configuration.md).

## Refreshing your design system

`npx hokusai-ui refresh` is how the design system changes. Propose a change with `--set button.size=sm` (a default), `--set light.primary="oklch(0.55 0.2 260)"` (a token) or `--set themes.midnight.mode=dark` (a named theme), repeated as often as you like, a preset with `--preset ember` or `--preset ./preset-studio.json`, or a whole or partial `hokusai.json` with `--config proposal.json`. `refresh` lists every token and default that changes, before and after, and where each lands: how many call sites leave a prop out and follow the new default, which pass their own value and stay, and which `className` overrides replace a changed token. At a terminal it then asks before it writes `hokusai.json`, the stylesheet's tokens and the defaults module together; without one it writes nothing unless you pass `--yes`, and `--json` prints the plan for a script or an agent. It never edits your screens. A change of preset keeps your defaults and your themes, and says which defaults the new preset recommends.

`npx hokusai-ui refresh --open` shows the same review in your browser: every step starts from `hokusai.json` (and from any `--preset`, `--set` or `--config` you pass), the last lists each change beside the components as they are now with where it lands in your code, any change can be kept as it is, and applying it there writes the files. A project set up before `hokusai.json` is adopted first, as it is.

## Patterns

Patterns are pages and sections built from the components, published as blocks. Each installs into `src/components/blocks/` with every component and block it uses, carrying sample content to replace with your own:

```sh
npx hokusai-ui add app-shell sign-in sectioned-form empty-states
```

They cover shells and navigation, authentication, forms and flows, data and lists, dashboards and activity, messaging and comments, files and media, account, team and billing, marketing sections, and states and system pages. The full list, with what each block exports, is in [skills/hokusai/references/patterns.md](skills/hokusai/references/patterns.md); the showcase shows every one live at phone, tablet and desktop widths (`#/patterns`).

## Presets

| Preset           | Character                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `sumi` (default) | Untinted neutral ink. Quiet and precise, closest to shadcn/ui. Geist, 0.5rem radius, crisp expo-out motion.      |
| `ember`          | Warm paper and terracotta. Fraunces headings, pill buttons, comfortable density, soft springy motion.            |
| `ledger`         | Newsprint and hard rules. Square corners, hard offset shadows, compact density, brisk motion, an acid highlight. |

Start a project on another preset with `npx hokusai-ui init --preset ember`. Switch an existing project with:

```sh
npx hokusai-ui refresh --preset ember
```

Switching replaces every token value, component tokens included, so no value from the old preset lingers, and keeps the project's defaults. Font packages and imports the new preset does not use stay installed; remove them if you like. In a project with a `hokusai.json`, `add` refuses a preset item or an exported preset file, which would replace the tokens behind `hokusai.json`'s back; a project set up before it still switches with `npx hokusai-ui add preset-ember`.

To make your own preset, open the showcase's preset builder, change any token while the whole showcase restyles live, and export it. To try a preset in another colour, pick a colour theme (or any colour) under the preset: it recolours the brand roles (primary, ring, accent and their foregrounds) in light and dark, keeps text and controls at WCAG AA, and the export carries the result. The export is a preset file you install with `npx hokusai-ui refresh --preset ./preset-<name>.json`, a `hokusai.json` to set a new project up with `npx hokusai-ui init --config ./hokusai.json`, or plain CSS for the `:root` and `.dark` blocks of your stylesheet, plus the font packages to install and their `@import` lines, which go at the top of the stylesheet right after `@import "tailwindcss"`.

## Customising

| Scope              | How                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Whole project      | Edit the values in the `:root` and `.dark` blocks of your stylesheet.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| One subtree        | Set custom properties on a wrapper element. Pass it as `container` to every part that portals (`DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent`, `ComboboxContent`, `PopoverContent`, `TooltipContent`, `HoverCardContent`, `MenuContent` and `MenuSubContent`, `ContextMenuContent`, `NavigationMenuPopup`, `DrawerContent`, `DatePicker`, `CommandPaletteContent`, `Sidebar`, `Toaster`) so the popups follow.                                                                                         |
| Default props      | `src/lib/hokusai-defaults.ts` holds the props every instance takes when it does not pass its own: the default size of buttons, fields, selects, switches, toggle groups, chips, avatars and cards, the style of tabs, accordions, toggle groups, chips and neutral badges, the side sheets and tooltips open from, the tooltip delay, the toast timeout and stack limit, and the first day of the week. Components, and the server-safe `*-variants` helpers called with no arguments, read it, and no `add` ever rewrites it. |
| One component type | Set a component token, such as `--button-radius: 9999px` or `--input-background: var(--muted)`.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| One instance       | Pass `className`. `cn()` knows Hokusai's utilities, so `rounded-none` replaces `rounded-button`.                                                                                                                                                                                                                                                                                                                                                                                                                               |

The full list of tokens, the utilities that read them and the component token fallbacks is in [skills/hokusai/references/tokens.md](skills/hokusai/references/tokens.md).

## The agent skill

Install the skill into a project for Claude Code:

```sh
npx hokusai-ui add skill
```

It lands in `.claude/skills/hokusai`. For other agents, copy [`skills/hokusai`](skills/hokusai) to wherever they read skills. The skill covers installing Hokusai, working with `hokusai.json` (leaving the project's defaults out, changing the system only through `refresh`, and running `check` before finishing; its `references/defaults.md` lists every configurable default), choosing and creating presets, the token and motion rules, starting from a pattern, and the composition rules that keep agent-made screens coherent.

## Showcase

The showcase is the preset builder: a panel of every token next to real screens built from Hokusai components. It needs Node.js 24 or newer.

```sh
npm install
npm run dev        # http://localhost:4320
```

Its pages are an overview of real screens, a page per component (`#/components/slider`), the patterns (`#/patterns`, with a page per pattern such as `#/patterns/sign-in`), the components new in the latest batch (`#/new`) and the foundations (`#/foundations`); the panel stays beside every one. A pattern also opens on its own at `?pattern=sign-in&state=error&preset=ember&mode=dark`, at whatever size the window is. Open `?preset=ember&mode=dark` to start from a given preset and mode, and add `&motion=reduced` or `&motion=full` to override the reduced-motion setting of your system. Both survive a reload: `?preset=ledger&mode=dark#/new`.

`?setup` opens the guided project setup: the builder as steps (preset, colour, shape, type, motion, then one row per component with its defaults and tokens) beside a live preview of real components, ending in a review of every choice and the `hokusai.json` it makes, to download and hand to `npx hokusai-ui init`. The preview's components leave their default props out and read the defaults module, as in a project: the showcase points `@/lib/hokusai-defaults` at a store the setup changes as you choose. Open an existing `hokusai.json` in the review to start from it. `?refresh` does the same for a project's design system: open its `hokusai.json`, change what you like, and the last step lists every change with the components as they are now beside the proposal, which you download and apply with `npx hokusai-ui refresh --config`.

## Repository layout

| Path                   | What it holds                                                                                                                                                                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens/`              | The token contract (`schema.ts`), the presets and the serialisers. The source of truth for every value.                                                                                                                                  |
| `registry/hokusai/`    | What gets installed: the token layer (`styles/hokusai.css`), `cn()`, the components with their component tokens, the pattern blocks (`blocks/`) and their hook (`hooks/`).                                                               |
| `registry/items.ts`    | Registry metadata for the components, utilities and skill; `registry/blocks.ts` holds the blocks'.                                                                                                                                       |
| `registry/defaults.ts` | The project defaults catalogue: the style and behaviour props a project sets once in `hokusai.json`, with their values and stock values.                                                                                                 |
| `public/h/`            | The published registry: an index with every file's hash, and one file per item. Generated by `npm run generate`. Do not edit by hand.                                                                                                    |
| `public/config/`       | The release's configuration catalogue and `hokusai.json` schema, generated by `npm run generate`. Do not edit by hand.                                                                                                                   |
| `apps/showcase/`       | The showcase and preset builder.                                                                                                                                                                                                         |
| `skills/hokusai/`      | The agent skill. `references/tokens.md`, `references/patterns.md` and `references/defaults.md` are generated.                                                                                                                            |
| `packages/cli/`        | The Hokusai CLI, published to npm as `hokusai-ui`. `lib/engine/` installs, updates and removes items; `lib/config.js` is the `hokusai.json` contract the CLI and showcase share; `setup/`, built when it is packed, is the visual setup. |
| `docs/`                | Advanced docs: project configuration (`configuration.md`), and each release's note (`releases/`).                                                                                                                                        |
| `scripts/`             | The registry generator and the end-to-end install tests.                                                                                                                                                                                 |
| `tests/`               | Unit and component tests, preset contrast checks and component rules.                                                                                                                                                                    |
| `e2e/`                 | Browser checks against a build of the showcase: animations, transitions and rendered pixels.                                                                                                                                             |

## Development

Open pull requests against `dev`; `main` holds only releases (see [Releasing](#releasing)).

```sh
npm run check        # lint, format check, typecheck, tests, generated files up to date, browser tests
npm run test:browser # browser tests only
npm run generate     # rebuild public/h, public/config and the token and pattern references
npm run build        # generate, then build the showcase
npm run engine:e2e   # every item into fresh Vite and Next.js apps from the packed CLI, then the browser tests
npm run astro:e2e    # every item into a fresh Astro app, with Hokusai's values and structure only
npm run migrate:e2e  # migrate v0.2.0 apps installed through the shadcn CLI, then update them
npm run cli:e2e      # the packed CLI's commands in fresh, existing and Next.js apps
```

`npm run engine:e2e` does what a user does, from the CLI as npm would publish it. It packs `packages/cli` into its tarball and checks it holds no shadcn, serves the release build of the registry, scaffolds a fresh Vite app and a fresh Next.js App Router app, installs the tarball in each, runs `init --yes` and adds every item. Neither app has shadcn anywhere in its dependency tree or a `components.json`. It checks every package the installed files import is one the app declares, and that running `init` and `add` again changes nothing. Both apps type-check and build; the Next.js build prerenders a Server Component page that renders a selection of components and calls the server-safe variant helpers, which catches a missing `"use client"` or a helper that is not callable from the server. Last, it runs the repo's browser tests (`e2e/`) against the Vite app's installed components instead of the registry's sources. It serves the files at the release's own path on a local origin, so only the host differs from the release, and fails if the CLI asks that origin for any file outside the release; the unit tests check no generated file links another version or branch. It needs network access to npm and Playwright's Chromium.

`npm run astro:e2e` does the same in a fresh Astro app (create-astro's minimal template, then `astro add react tailwind` and the `@/*` alias), twice: set up with `init --yes`, and structure only with `init --yes --no-values`. Each adds every item, checks that running `init` and `add` again changes nothing, type-checks with `astro check` and builds with `astro build`, whose page renders a Button and a Badge as static HTML, a Switch as an island of its own, and every component the Next.js page renders inside one island; the built HTML must hold all three. The structure-only app's lock must record the choice, its stylesheet must map the tokens and hold no literal colour (no hex colour, no colour function given numbers) and no token block, it must install none of a preset's typefaces, and `check` must pass. It needs network access to npm.

`npm run migrate:e2e` installs Hokusai v0.2.0 from its git tag through the shadcn CLI, as v0.2.0 documented, in a fresh Vite app and a fresh Next.js app, adding every item, and changes one component and one stylesheet value as a person would. It then installs the packed CLI and checks that `migrate --dry-run` changes nothing; that `migrate` leaves no `components.json` and no shadcn package, a `hokusai-lock.json` on v0.2.0 and the person's changes where they were; that adding every item again changes no file; and that `update --yes` moves the project to this release with the person's changes kept, after which a second `update` changes nothing. Both apps type-check and build. It needs network access to npm and the `v0.2.0` tag (`git fetch --tags`).

`npm run cli:e2e` is the release check for the Hokusai CLI. It packs the CLI into the tarball npm would publish, installs it in a fresh Vite app, runs `hokusai init` and `hokusai add button dialog card`, checks every new file is Hokusai's and that every item and npm dependency came from the release, and runs a production build. It repeats that in an app with a shadcn/ui setup (made with the shadcn CLI, which the test fetches with npx), another registry and a changed button, and checks the documented behaviour: `init` and `add` change nothing without consent, a "no" at the prompt keeps the changed button while the rest installs, `--overwrite` replaces it, running `init` or `add` again changes nothing, and an unknown name fails. It holds `init`, `add` and `check` to the rules for `hokusai.json`: a fresh `init` writes the recommended `hokusai.json` that `check` passes, `init --config` applies a file, `--preset` and preset items are refused where `hokusai.json` exists, `check` fails on a hand-edited token or defaults module and warns on an overridden default (failing with `--strict`), `init --force` repairs both, `add` recreates a deleted defaults module, and a project without `hokusai.json` keeps today's behaviour. It sets a fresh app up with `init --open` and changes the system with `refresh --open`, with Playwright playing the person in the browser: the page shows the CLI's own count of call sites, applying writes `hokusai.json` and the module alone, and cancelling writes nothing. It changes the system with `refresh`: a default change shows the call sites that follow and the one that pins its own value, writes nothing without `--yes`, and with it writes `hokusai.json` and the module alone; a preset change writes every token a fresh install of that preset has; a repeated refresh changes nothing; and a project without `hokusai.json` is adopted, writing `hokusai.json` alone, with its preset, its own token value and its defaults read back. Last, it sets Hokusai up in a fresh Next.js App Router app from a `hokusai.json` written beforehand, adds every component and block, builds the Server Component page `engine:e2e` builds, and checks the stylesheet carries that file's token override and the prerendered page its defaults. Like `engine:e2e` it serves the release build at the release's own path on a local origin, which the CLI reads from `HOKUSAI_REGISTRY_ORIGIN`; `npm run cli:e2e -- --release` uses the published release instead. It needs network access to npm, util-linux `script` to answer a prompt as a person would, and Playwright's Chromium (`npx playwright install chromium`).

`npm run test:browser` builds the showcase, serves it on port 4329 and runs the Playwright checks in `e2e/` in Chromium: that each effect paints, really moves, holds still under reduced motion, and shows no visible defect such as a gradient seam, read off computed styles and rendered pixels, which jsdom cannot run, and that the guided setup and refresh (`?setup`, `?refresh`) work end to end. Install the browser once with `npx playwright install chromium`.

The tests check, among other things, that every preset reaches WCAG AA contrast for each text pair in light and dark, that components and blocks contain no hard-coded colours, durations, easings, shadows, radii or `dark:` variants, that every pattern renders in each of its states, and that the generated registry publishes every item its index lists, with the hashes the index gives.

### Releasing

`main` holds only releases, and every push to it runs the release workflow. Work happens on `dev`: open feature and fix pull requests against `dev`, never `main`.

A release is a git tag, `v<version>`, the registry files committed at it (`public/h` and `public/config`), and the CLI published to npm from it. Every registry URL is built from the `version` in `package.json` (`registry/release.ts`), so the files at a tag link only to that tag.

1. On `dev`, bump `version` in `package.json` and `packages/cli/package.json`, run `npm install --package-lock-only` at the root and in `packages/cli` and `npm run generate`, and change the version in the install commands of this README and `skills/hokusai/SKILL.md` (the tests fail until they match). A release that changes how people install or update can have a note of its own in `docs/releases/v<version>.md`; changes already noted for it wait in `docs/releases/unreleased.md`, which becomes that file.
2. Open a pull request from `dev` into `main` and squash-merge it once CI passes.
3. The merge releases the new version (`.github/workflows/release.yml`). `scripts/release-plan.ts` finds no `v<version>` tag, so the workflow runs every CI check, tags the merge commit, runs the packed CLI against the release from its tag, publishes the CLI with `npm publish ./packages/cli`, and creates the GitHub release: the release's note, if it has one, then generated notes. Packing reinstalls the CLI's locked dependencies first, so the packages it bundles (`@babel/parser` and `postcss`) are the tested ones, and builds the visual setup into the package (`npm run cli:setup`), so it is the release's own. A push to `main` whose version is already released does nothing.
4. Merge `main` back into `dev` with a merge commit, so `dev` carries the release and the next release pull request holds only new work.

A run that stops after tagging never moves or deletes the tag. If a check from the tag finds a fault in the release itself, fix it on `dev` and release the next patch version. If the run stopped for another reason, such as a network error or npm refusing the publish, fix that and run the workflow by hand on `main` (Actions, Release, Run workflow): it finds the tag on the same commit, checks the release from its tag again, and publishes what is missing.

A raw GitHub URL is only as immutable as its tag: a repository ruleset keeps `v*` tags from being moved or deleted, and the release workflow only ever creates them.

#### Publishing to npm

The workflow publishes with [npm trusted publishing](https://docs.npmjs.com/trusted-publishers): npm accepts the release workflow's GitHub OIDC token in place of an npm token, so no token is stored anywhere. It is set up once, on npmjs.com under the `hokusai-ui` package's Settings, Trusted publishing, GitHub Actions:

| Field             | Value         |
| ----------------- | ------------- |
| Organization/user | `friesentius` |
| Repository        | `hokusai`     |
| Workflow filename | `release.yml` |
| Environment       | (empty)       |

## Credits

Component anatomy and class conventions take [shadcn/ui](https://github.com/shadcn-ui/ui) (MIT) as a reference. Behaviour comes from [Base UI](https://base-ui.com) (MIT). Charts draw with [Recharts](https://recharts.github.io) (MIT). Typefaces are from [Fontsource](https://fontsource.org) under their own open licences.

## License

[MIT](LICENSE)
