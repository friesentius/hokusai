# Hokusai

Hokusai is a design system for React and Tailwind CSS, made to be used by coding agents. It gives any project, in any style, components that feel coherent, professional and hand-crafted, and it gives agents the rules to keep them that way.

- **Tokens, not themes.** One token layer covers colour, radius, density, typography, elevation, focus and motion. Every value can be overridden per project, per subtree, per component or per instance.
- **Presets for any style.** A preset is one complete set of token values for light and dark. Three ship today, and the showcase builds new ones live.
- **Own components on Base UI.** Base UI supplies behaviour and accessibility. Hokusai supplies the look and the feel, entirely through tokens.
- **Patterns to start from.** Pages and sections composed from the components (an app shell, sign-in, an edit form with a save bar, a data table, a dashboard, settings, a pricing section, empty and error states) install as blocks, so agents start from proven layouts instead of inventing new ones.
- **Motion as part of the system.** Named durations and curves, shared enter, exit and press patterns, interruptible transitions, and reduced motion built in.
- **One command to install.** `npx hokusai-ui init` installs the system into a project, and `npx hokusai-ui add button` adds a component. The code lands in your repo, so it is yours to change. Under the hood it is a shadcn-compatible registry.
- **An agent skill.** `skills/hokusai/SKILL.md` teaches coding agents how to install Hokusai, pick or make a preset, and compose UI that stays coherent.

## Install

You need a React project with Tailwind CSS v4 and an `@/*` import alias, as in the shadcn/ui [Vite](https://ui.shadcn.com/docs/installation/vite) or [Next.js](https://ui.shadcn.com/docs/installation/next) App Router setup. Then:

```sh
npx hokusai-ui init
npx hokusai-ui add button dialog card
```

`init` adds the token layer, the motion utilities, the base styles, `cn()` and the default preset to your stylesheet, installs the fonts and the project defaults module (`src/lib/hokusai-defaults.ts`, below), and records the Hokusai release it installed in `components.json`. Start from another preset with `npx hokusai-ui init --preset ember` (or `ledger`).

It also writes `hokusai.json`, the project's design system in one file, and asks how to set it up: see [Project configuration](#project-configuration).

`add` installs components, patterns, presets and the agent skill by name, with everything they use, from the release `components.json` records, so a project stays on one release however often you add to it. Every name is a Hokusai item: an unknown name stops the command with a suggestion and never falls back to shadcn/ui or another registry. To add every component:

```sh
npx hokusai-ui add button input textarea checkbox radio-group switch select combobox field dialog alert-dialog sheet popover tooltip menu tabs toast card badge avatar accordion slider toggle-group table progress skeleton separator kbd spinner aspect-ratio scroll-area collapsible breadcrumb pagination hover-card context-menu menubar navigation-menu one-time-code-input drawer empty-state calendar date-picker command-palette sidebar resizable carousel marquee border-beam shimmer-button rainbow-button aurora-text retro-grid animated-grid-pattern interactive-hover-button text-animate number-ticker streaming-text magic-card tool-chips bento-grid loading-state thinking-state task-rows approval-card prompt-bar alert input-group stepper chip file-drop-zone sortable-list composer chart
```

The package is `hokusai-ui` (the `hokusai` name on npm belongs to another project); installed in a project with `npm install -D hokusai-ui`, its command is `hokusai`. `npx hokusai-ui` runs the latest release, and `npx hokusai-ui@0.2.0 init` installs this one. The CLI runs the exact shadcn CLI the install tests run, bundled with it, so there is nothing else to set up.

### In an existing project

- **A shadcn/ui project.** `init` asks before it changes anything. It points `components.json` at Hokusai's style and adds the `@hokusai` registry, keeping your other registries; replaces `cn()` with Hokusai's; and replaces the theme variables in your stylesheet with Hokusai's tokens. Your components stay as they are. Where it cannot ask, as when an agent or CI runs it, it changes nothing and exits with an error; pass `--force` to go ahead.
- **Files you changed.** When `add` would overwrite a file that differs from Hokusai's, such as a component you edited or a shadcn/ui component of the same name, it asks file by file. Where it cannot ask, it changes nothing, lists those files and exits with an error; pass `--overwrite` to replace them.
- **Hokusai already set up.** Running `init` again changes nothing unless you confirm, or pass `--force`, which writes the stylesheet's tokens and the defaults module again from `hokusai.json` and resets `cn()`, and leaves your components alone. It never changes `hokusai.json`, so `--preset`, `--config` and `--open` are refused there. It never moves a project to another release. Running `add` again leaves identical files as they are, and never rewrites the defaults module: it creates the module if it is missing and warns if it no longer matches `hokusai.json`.
- **Set up before `hokusai.json`.** `refresh` adopts the project as it is: it reads the stylesheet's tokens and the defaults module back into a `hokusai.json` on the nearest preset, with the values of its own as overrides, so nothing visible changes. `init --force` instead sets the project up as a new one: it asks, or takes the recommended setup, resets the stylesheet's tokens to the chosen preset, writes the chosen defaults to `src/lib/hokusai-defaults.ts` and writes `hokusai.json`. Until either, `add` works as before, and `check` says there is no `hokusai.json` to check against.

In a Next.js App Router app, the interactive components and blocks carry `"use client"`, so a Server Component page can render them. That makes most of their variant helpers client-only too, such as `fieldVariants()`: call those from a Client Component. A few components whose variant helper has no component state of its own (`badgeVariants`, `avatarVariants`, `cardVariants`, `chipVariants`, `sheetVariants`, `toggleGroupVariants`, `toggleGroupItemVariants`) ship that helper from a separate server-safe module instead. Server code must import it from that module, `@/components/ui/<name>-variants`, such as `import { badgeVariants } from "@/components/ui/badge-variants"` for the usual shadcn `Link` pattern. The component file still re-exports it, but only for Client Components and existing imports: through the component it stays client-only.

To install with the shadcn CLI directly instead, see [docs/shadcn.md](docs/shadcn.md).

## Project configuration

`hokusai.json`, at the project root beside `components.json`, is the project's design system in one file: the preset, the token values that differ from it, and every default prop the components take, such as the button size or the tab style. The stylesheet's `:root` and `.dark` token blocks and `src/lib/hokusai-defaults.ts`, which the components read their default props from, are generated from it. Commit the three together, and change them only through the CLI. A component you add later reads the same defaults, so `<Button>` is the project's button wherever it appears; pass a prop only where one instance needs another value.

`init` writes it. At a terminal, `init` first asks how to set the project up: in the visual setup, which it opens in your browser (the showcase's guided setup, served by the CLI on your machine, with every choice previewed live on real components), by answering a few questions there (the preset, the control size, the style of tabs and accordions, and the first day of the week), or by taking the preset's recommended setup. `--open` goes straight to the visual setup, and works without a terminal too: the CLI prints the address and waits for you to finish. `--yes` takes the recommended setup without asking, as a run without a terminal does, and `--config ./hokusai.json` sets the project up from a file you bring. In a project that has a `hokusai.json` but no Hokusai setup yet, as a planning tool leaves it, `init` sets the project up from it without asking for a preset; in one already set up, such as a fresh clone, it changes nothing, and `init --force` writes the generated files again from `hokusai.json`.

`npx hokusai-ui check` tells you whether the project still matches `hokusai.json`. It fails when the stylesheet's tokens or the defaults module differ from what `hokusai.json` generates, or when `hokusai.json` is invalid or names another release. It warns, without failing, where your code restates a project default (`<Button size="default">`), overrides one, or restyles a Hokusai component's corners, shadow or height through `className`; `--strict` fails on those too, and `--json` prints the report for a script or an agent. Files in `components/ui` and `components/blocks` are Hokusai's and not scanned. `npx hokusai-ui config --json` prints the project's design system: the release, `hokusai.json`, every token value it resolves to and every default.

The file format, every configurable default, what the CLI never overwrites, and how agents use it are in [docs/configuration.md](docs/configuration.md).

## Refreshing your design system

`npx hokusai-ui refresh` is how the design system changes. Propose a change with `--set button.size=sm` (a default) or `--set light.primary="oklch(0.55 0.2 260)"` (a token), repeated as often as you like, a preset with `--preset ember` or `--preset ./preset-studio.json`, or a whole or partial `hokusai.json` with `--config proposal.json`. `refresh` lists every token and default that changes, before and after, and where each lands: how many call sites leave a prop out and follow the new default, which pass their own value and stay, and which `className` overrides replace a changed token. At a terminal it then asks before it writes `hokusai.json`, the stylesheet's tokens and the defaults module together; without one it writes nothing unless you pass `--yes`, and `--json` prints the plan for a script or an agent. It never edits your screens. A change of preset keeps your defaults and says which ones the new preset recommends.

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

To make your own preset, open the showcase's preset builder, change any token while the whole showcase restyles live, and export it. To try a preset in another colour, pick a colour theme (or any colour) under the preset: it recolours the brand roles (primary, ring, accent and their foregrounds) in light and dark, keeps text and controls at WCAG AA, and the export carries the result. The export is a registry item you install with `npx hokusai-ui refresh --preset ./preset-<name>.json`, a `hokusai.json` to set a new project up with `npx hokusai-ui init --config ./hokusai.json`, or plain CSS for the `:root` and `.dark` blocks of your stylesheet, plus the font packages to install and their `@import` lines, which go at the top of the stylesheet right after `@import "tailwindcss"`.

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

| Path                         | What it holds                                                                                                                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens/`                    | The token contract (`schema.ts`), the presets and the serialisers. The source of truth for every value.                                                                                                                                                             |
| `registry/hokusai/`          | What gets installed: the token layer (`styles/hokusai.css`), `cn()`, the components with their component tokens, the pattern blocks (`blocks/`) and their hook (`hooks/`).                                                                                          |
| `registry/items.ts`          | Registry metadata for the components, utilities and skill; `registry/blocks.ts` holds the blocks'.                                                                                                                                                                  |
| `registry/defaults.ts`       | The project defaults catalogue: the style and behaviour props a project sets once in `hokusai.json`, with their values and stock values.                                                                                                                            |
| `registry.json`, `public/r/` | The published registry, generated by `npm run generate`. Do not edit by hand.                                                                                                                                                                                       |
| `public/config/`             | The release's configuration catalogue and `hokusai.json` schema, generated by `npm run generate`. Do not edit by hand.                                                                                                                                              |
| `apps/showcase/`             | The showcase and preset builder.                                                                                                                                                                                                                                    |
| `skills/hokusai/`            | The agent skill. `references/tokens.md`, `references/patterns.md` and `references/defaults.md` are generated; `references/components.md`, `setup.md` and `customising.md` hold the component catalogue and the install and customising detail `SKILL.md` points to. |
| `packages/cli/`              | The Hokusai CLI, published to npm as `hokusai-ui`, which bundles the shadcn CLI it runs. `lib/config.js` is the `hokusai.json` contract the CLI and showcase share; `setup/`, built when it is packed, is the visual setup it serves.                               |
| `docs/`                      | Advanced docs: project configuration (`configuration.md`) and installing with the shadcn CLI.                                                                                                                                                                       |
| `scripts/`                   | The registry generator and the end-to-end install tests.                                                                                                                                                                                                            |
| `tests/`                     | Unit and component tests, preset contrast checks and component rules.                                                                                                                                                                                               |
| `e2e/`                       | Browser checks against a build of the showcase: animations, transitions and rendered pixels.                                                                                                                                                                        |

## Development

Open pull requests against `dev`; `main` holds only releases (see [Releasing](#releasing)).

```sh
npm run check        # lint, format check, typecheck, tests, generated files up to date, browser tests
npm run test:browser # browser tests only
npm run generate     # rebuild registry.json, public/r, public/config and the token and pattern references
npm run build        # generate, then build the showcase
npm run registry:e2e      # install with the shadcn CLI in a fresh Vite app
npm run registry:e2e:next # install with the shadcn CLI in a fresh Next.js app
npm run cli:e2e           # install with the packed Hokusai CLI in fresh, existing and Next.js apps
```

`npm run registry:e2e` does what a user does: it scaffolds a fresh Vite app, serves the release build of the registry, runs `shadcn init` and `shadcn add` for every component and block, checks the installed files are Hokusai's, builds the app (which type-checks every block), and checks that switching preset matches a fresh install of that preset. It serves the files at the release's own path on a local origin, so only the host differs from the release, and fails if the CLI asks that origin for any file outside the release; the unit tests check no generated file links another version or branch. It needs network access to npm. `npm run registry:e2e -- --release` runs the same test against the published release at its git tag instead.

`npm run registry:e2e:next` scaffolds a fresh Next.js App Router app instead: it installs every component and block, renders a selection of them from a Server Component page that also calls the server-safe variant helpers, and runs a production build, which catches a missing `"use client"` in what that page imports or a helper that is not callable from the server. It also needs network access to npm.

`npm run cli:e2e` is the release check for the Hokusai CLI. It packs the CLI into the tarball npm would publish, installs it in a fresh Vite app, runs `hokusai init` and `hokusai add button dialog card`, checks every new file is Hokusai's and that every item and npm dependency came from the release, and runs a production build. It repeats that in an app with a shadcn/ui setup, another registry and a changed button, and checks the documented behaviour: `init` and `add` change nothing without consent, a "no" at the prompt keeps the changed button while the rest installs, `--overwrite` replaces it, running `init` or `add` again changes nothing, and an unknown name fails. It holds `init`, `add` and `check` to the rules for `hokusai.json`: a fresh `init` writes the recommended `hokusai.json` that `check` passes, `init --config` applies a file, `--preset` and preset items are refused where `hokusai.json` exists, `check` fails on a hand-edited token or defaults module and warns on an overridden default (failing with `--strict`), `init --force` repairs both, `add` recreates a deleted defaults module, and a project without `hokusai.json` keeps today's behaviour. It sets a fresh app up with `init --open` and changes the system with `refresh --open`, with Playwright playing the person in the browser: the page shows the CLI's own count of call sites, applying writes `hokusai.json` and the module alone, and cancelling writes nothing. It changes the system with `refresh`: a default change shows the call sites that follow and the one that pins its own value, writes nothing without `--yes`, and with it writes `hokusai.json` and the module alone; a preset change writes every token a fresh install of that preset has; a repeated refresh changes nothing; and a project without `hokusai.json` is adopted, writing `hokusai.json` alone, with its preset, its own token value and its defaults read back. Last, it sets Hokusai up in a fresh Next.js App Router app from a `hokusai.json` written beforehand, adds every component and block, builds the Server Component page `registry:e2e:next` builds, and checks the stylesheet carries that file's token override and the prerendered page its defaults. Like `registry:e2e` it serves the release build at the release's own path on a local origin, which the CLI reads from `HOKUSAI_REGISTRY_ORIGIN`; `npm run cli:e2e -- --release` uses the published release instead. It needs network access to npm, util-linux `script` to answer a prompt as a person would, and Playwright's Chromium (`npx playwright install chromium`).

`npm run test:browser` builds the showcase, serves it on port 4329 and runs the Playwright checks in `e2e/` in Chromium: that each effect paints, really moves, holds still under reduced motion, and shows no visible defect such as a gradient seam, read off computed styles and rendered pixels, which jsdom cannot run, and that the guided setup and refresh (`?setup`, `?refresh`) work end to end. Install the browser once with `npx playwright install chromium`.

The tests check, among other things, that every preset reaches WCAG AA contrast for each text pair in light and dark, that components and blocks contain no hard-coded colours, durations, easings, shadows, radii or `dark:` variants, that every pattern renders in each of its states, and that the generated registry matches the shadcn schema.

### Releasing

`main` holds only releases, and every push to it runs the release workflow. Work happens on `dev`: open feature and fix pull requests against `dev`, never `main`.

A release is a git tag, `v<version>`, the registry files committed at it, and the CLI published to npm from it. Every registry URL is built from the `version` in `package.json` (`registry/release.ts`), so the files at a tag link only to that tag.

1. On `dev`, bump `version` in `package.json` and `packages/cli/package.json`, run `npm install --package-lock-only` in `packages/cli` and `npm run generate`, and change the version in the install URLs and commands of this README, `docs/shadcn.md` and `skills/hokusai/SKILL.md` (the tests fail until they match).
2. Open a pull request from `dev` into `main` and squash-merge it once CI passes.
3. The merge releases the new version (`.github/workflows/release.yml`). `scripts/release-plan.ts` finds no `v<version>` tag, so the workflow runs every CI check, tags the merge commit, installs the release from its tag in a fresh Vite app, runs the packed CLI against it, publishes the CLI with `npm publish ./packages/cli`, and creates the GitHub release with generated notes. Packing reinstalls the CLI's locked dependencies first, so the bundled shadcn CLI is the tested one, and builds the visual setup into the package (`npm run cli:setup`), so it is the release's own. A push to `main` whose version is already released does nothing.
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
