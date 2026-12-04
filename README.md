# Hokusai

Hokusai is a design system for React and Tailwind CSS, made to be used by coding agents. It gives any project, in any style, components that feel coherent, professional and hand-crafted, and it gives agents the rules to keep them that way.

- **Tokens, not themes.** One token layer covers colour, radius, density, typography, elevation, focus and motion. Every value can be overridden per project, per subtree, per component or per instance.
- **Presets for any style.** A preset is one complete set of token values for light and dark. Three ship today, and the showcase builds new ones live.
- **Own components on Base UI.** Base UI supplies behaviour and accessibility. Hokusai supplies the look and the feel, entirely through tokens.
- **Patterns to start from.** Pages and sections composed from the components (an app shell, sign-in, an edit form with a save bar, a data table, a dashboard, settings, a pricing section, empty and error states) install as blocks, so agents start from proven layouts instead of inventing new ones.
- **Motion as part of the system.** Named durations and curves, shared enter, exit and press patterns, interruptible transitions, and reduced motion built in.
- **A shadcn-compatible registry.** One `npx shadcn` command installs the system into a project. The code lands in your repo, so it is yours to change.
- **An agent skill.** `skills/hokusai/SKILL.md` teaches coding agents how to install Hokusai, pick or make a preset, and compose UI that stays coherent.

## Install

You need a React project with Tailwind CSS v4 and an `@/*` import alias, as in the shadcn/ui [Vite](https://ui.shadcn.com/docs/installation/vite) or [Next.js](https://ui.shadcn.com/docs/installation/next) setup. Then:

```sh
npx shadcn@4.23.1 init https://raw.githubusercontent.com/friesentius/hokusai/refs/tags/v0.1.0/public/r/hokusai.json
```

That one command adds the token layer, the motion utilities, the base styles, `cn()` and the default preset to your stylesheet, installs the fonts, and registers the `@hokusai` namespace in `components.json`. Then add components:

```sh
npx shadcn@4.23.1 add @hokusai/button @hokusai/input @hokusai/textarea @hokusai/checkbox @hokusai/radio-group @hokusai/switch @hokusai/select @hokusai/combobox @hokusai/field @hokusai/dialog @hokusai/alert-dialog @hokusai/sheet @hokusai/popover @hokusai/tooltip @hokusai/menu @hokusai/tabs @hokusai/toast @hokusai/card @hokusai/badge @hokusai/avatar @hokusai/accordion @hokusai/slider @hokusai/toggle-group @hokusai/table @hokusai/progress @hokusai/skeleton @hokusai/separator @hokusai/kbd @hokusai/spinner @hokusai/aspect-ratio @hokusai/scroll-area @hokusai/collapsible @hokusai/breadcrumb @hokusai/pagination @hokusai/hover-card @hokusai/context-menu @hokusai/menubar @hokusai/navigation-menu @hokusai/one-time-code-input @hokusai/drawer @hokusai/empty-state @hokusai/calendar @hokusai/date-picker @hokusai/command-palette @hokusai/sidebar @hokusai/resizable @hokusai/carousel @hokusai/marquee @hokusai/border-beam @hokusai/shimmer-button @hokusai/rainbow-button @hokusai/aurora-text @hokusai/retro-grid @hokusai/animated-grid-pattern @hokusai/interactive-hover-button @hokusai/text-animate @hokusai/number-ticker @hokusai/streaming-text @hokusai/magic-card @hokusai/tool-chips @hokusai/bento-grid @hokusai/loading-state @hokusai/thinking-state @hokusai/task-rows @hokusai/approval-card @hokusai/prompt-bar @hokusai/alert @hokusai/input-group @hokusai/stepper @hokusai/chip @hokusai/file-drop-zone @hokusai/sortable-list @hokusai/composer @hokusai/chart
```

Use the `@hokusai/` prefix: a bare `npx shadcn add button` installs shadcn/ui's button instead.

The URL installs one release from its git tag. Every item it pulls in comes from that release, and `components.json` records the release's URL for the `@hokusai` namespace, so every later `add @hokusai/...` installs from the same release. To move a project to a later release, change the version in that URL. The shadcn CLI version in these commands is the one the install test runs; `shadcn@latest` usually works too, but the pinned version is the tested one.

## Patterns

Patterns are pages and sections built from the components, published as blocks. Each installs into `src/components/blocks/` with every component and block it uses, carrying sample content to replace with your own:

```sh
npx shadcn@4.23.1 add @hokusai/app-shell @hokusai/sign-in @hokusai/sectioned-form @hokusai/empty-states
```

They cover shells and navigation, authentication, forms and flows, data and lists, dashboards and activity, messaging and comments, files and media, account, team and billing, marketing sections, and states and system pages. The full list, with what each block exports, is in [skills/hokusai/references/patterns.md](skills/hokusai/references/patterns.md); the showcase shows every one live at phone, tablet and desktop widths (`#/patterns`).

## Presets

| Preset           | Character                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `sumi` (default) | Untinted neutral ink. Quiet and precise, closest to shadcn/ui. Geist, 0.5rem radius, crisp expo-out motion.      |
| `ember`          | Warm paper and terracotta. Fraunces headings, pill buttons, comfortable density, soft springy motion.            |
| `ledger`         | Newsprint and hard rules. Square corners, hard offset shadows, compact density, brisk motion, an acid highlight. |

Start a project on another preset by initialising with `hokusai-ember.json` or `hokusai-ledger.json`. Switch an existing project with:

```sh
npx shadcn@4.23.1 add @hokusai/preset-ember
```

Switching replaces every token value, component tokens included, so no value from the old preset lingers. Font packages and imports the new preset does not use stay installed; remove them if you like.

To make your own preset, open the showcase's preset builder, change any token while the whole showcase restyles live, and export it. To try a preset in another colour, pick a colour theme (or any colour) under the preset: it recolours the brand roles (primary, ring, accent and their foregrounds) in light and dark, keeps text and controls at WCAG AA, and the export carries the result. The export is a registry item you install with `npx shadcn@4.23.1 add ./preset-<name>.json`, or plain CSS for the `:root` and `.dark` blocks of your stylesheet, plus the font packages to install and their `@import` lines, which go at the top of the stylesheet right after `@import "tailwindcss"`.

## Customising

| Scope              | How                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Whole project      | Edit the values in the `:root` and `.dark` blocks of your stylesheet.                                                                                                                                                                                                                                                                                                                                                                  |
| One subtree        | Set custom properties on a wrapper element. Pass it as `container` to every part that portals (`DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent`, `ComboboxContent`, `PopoverContent`, `TooltipContent`, `HoverCardContent`, `MenuContent` and `MenuSubContent`, `ContextMenuContent`, `NavigationMenuPopup`, `DrawerContent`, `DatePicker`, `CommandPaletteContent`, `Sidebar`, `Toaster`) so the popups follow. |
| One component type | Set a component token, such as `--button-radius: 9999px` or `--input-background: var(--muted)`.                                                                                                                                                                                                                                                                                                                                        |
| One instance       | Pass `className`. `cn()` knows Hokusai's utilities, so `rounded-none` replaces `rounded-button`.                                                                                                                                                                                                                                                                                                                                       |

The full list of tokens, the utilities that read them and the component token fallbacks is in [skills/hokusai/references/tokens.md](skills/hokusai/references/tokens.md).

## The agent skill

Install the skill into a project for Claude Code:

```sh
npx shadcn@4.23.1 add @hokusai/skill
```

It lands in `.claude/skills/hokusai`. For other agents, copy [`skills/hokusai`](skills/hokusai) to wherever they read skills. The skill covers installing Hokusai, choosing and creating presets, the token and motion rules, starting from a pattern, and the composition rules that keep agent-made screens coherent.

## Showcase

The showcase is the preset builder: a panel of every token next to real screens built from Hokusai components. It needs Node.js 24 or newer.

```sh
npm install
npm run dev        # http://localhost:4320
```

Its pages are an overview of real screens, a page per component (`#/components/slider`), the patterns (`#/patterns`, with a page per pattern such as `#/patterns/sign-in`), the components new in the latest batch (`#/new`) and the foundations (`#/foundations`); the panel stays beside every one. A pattern also opens on its own at `?pattern=sign-in&state=error&preset=ember&mode=dark`, at whatever size the window is. Open `?preset=ember&mode=dark` to start from a given preset and mode, and add `&motion=reduced` or `&motion=full` to override the reduced-motion setting of your system. Both survive a reload: `?preset=ledger&mode=dark#/new`.

## Repository layout

| Path                         | What it holds                                                                                                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens/`                    | The token contract (`schema.ts`), the presets and the serialisers. The source of truth for every value.                                                                    |
| `registry/hokusai/`          | What gets installed: the token layer (`styles/hokusai.css`), `cn()`, the components with their component tokens, the pattern blocks (`blocks/`) and their hook (`hooks/`). |
| `registry/items.ts`          | Registry metadata for the components, utilities and skill; `registry/blocks.ts` holds the blocks'.                                                                         |
| `registry.json`, `public/r/` | The published registry, generated by `npm run generate`. Do not edit by hand.                                                                                              |
| `apps/showcase/`             | The showcase and preset builder.                                                                                                                                           |
| `skills/hokusai/`            | The agent skill. `references/tokens.md` and `references/patterns.md` are generated.                                                                                        |
| `scripts/`                   | The registry generator and the end-to-end install tests.                                                                                                                   |
| `tests/`                     | Unit and component tests, preset contrast checks and component rules.                                                                                                      |
| `e2e/`                       | Browser checks against a build of the showcase: animations, transitions and rendered pixels.                                                                               |

## Development

```sh
npm run check        # lint, format check, typecheck, tests, generated files up to date, browser tests
npm run test:browser # browser tests only
npm run generate     # rebuild registry.json, public/r and the token and pattern references
npm run build        # generate, then build the showcase
npm run registry:e2e
npm run registry:e2e:next
```

`npm run registry:e2e` does what a user does: it scaffolds a fresh Vite app, serves the release build of the registry, runs `shadcn init` and `shadcn add` for every component and block, checks the installed files are Hokusai's, builds the app (which type-checks every block), and checks that switching preset matches a fresh install of that preset. It serves the files at the release's own path on a local origin, so only the host differs from the release, and fails if the CLI asks that origin for any file outside the release; the unit tests check no generated file links another version or branch. It needs network access to npm. `npm run registry:e2e -- --release` runs the same test against the published release at its git tag instead.

`npm run registry:e2e:next` scaffolds a fresh Next.js App Router app instead: it installs every component and block, renders a selection of them from a Server Component page and runs a production build, which catches a missing `"use client"` in what that page imports. It also needs network access to npm.

`npm run test:browser` builds the showcase, serves it on port 4329 and runs the Playwright checks in `e2e/` in Chromium: that each effect paints, really moves, holds still under reduced motion, and shows no visible defect such as a gradient seam, read off computed styles and rendered pixels, which jsdom cannot run. Install the browser once with `npx playwright install chromium`.

The tests check, among other things, that every preset reaches WCAG AA contrast for each text pair in light and dark, that components and blocks contain no hard-coded colours, durations, easings, shadows, radii or `dark:` variants, that every pattern renders in each of its states, and that the generated registry matches the shadcn schema.

### Releasing

A release is a git tag, `v<version>`, and the registry files committed at it. Every registry URL is built from the `version` in `package.json` (`registry/release.ts`), so the files at a tag link only to that tag.

1. Bump `version` in `package.json`, run `npm run generate`, and change the version in the install URLs of this README and `skills/hokusai/SKILL.md` (the tests fail until they match). Merge.
2. Tag the merge commit `v<version>` and push the tag. The release workflow checks the tag matches the version and installs the release from its tag in a fresh Vite app.

A raw GitHub URL is only as immutable as its tag: never move or delete a release tag, and protect `v*` tags with a repository ruleset.

## Credits

Component anatomy and class conventions take [shadcn/ui](https://github.com/shadcn-ui/ui) (MIT) as a reference. Behaviour comes from [Base UI](https://base-ui.com) (MIT). Charts draw with [Recharts](https://recharts.github.io) (MIT). Typefaces are from [Fontsource](https://fontsource.org) under their own open licences.

## License

[MIT](LICENSE)
