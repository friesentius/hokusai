# Install with the shadcn CLI

Hokusai is a shadcn-compatible registry, and the [Hokusai CLI](../README.md#install) runs the shadcn CLI for you. This page is for projects that run the shadcn CLI themselves, for instance to install from several registries in one command.

You need a React project with Tailwind CSS v4 and an `@/*` import alias, as in the shadcn/ui [Vite](https://ui.shadcn.com/docs/installation/vite) or [Next.js](https://ui.shadcn.com/docs/installation/next) setup. Then:

```sh
npx shadcn@4.23.1 init https://raw.githubusercontent.com/friesentius/hokusai/refs/tags/v0.1.0/public/r/hokusai.json
```

That one command adds the token layer, the motion utilities, the base styles, `cn()` and the default preset to your stylesheet, installs the fonts and `src/lib/hokusai-defaults.ts` (the default props the components read), and registers the `@hokusai` namespace in `components.json`. Start from another preset with `hokusai-ember.json` or `hokusai-ledger.json` in place of `hokusai.json`. Then add components:

```sh
npx shadcn@4.23.1 add @hokusai/button @hokusai/input @hokusai/textarea @hokusai/checkbox @hokusai/radio-group @hokusai/switch @hokusai/select @hokusai/combobox @hokusai/field @hokusai/dialog @hokusai/alert-dialog @hokusai/sheet @hokusai/popover @hokusai/tooltip @hokusai/menu @hokusai/tabs @hokusai/toast @hokusai/card @hokusai/badge @hokusai/avatar @hokusai/accordion @hokusai/slider @hokusai/toggle-group @hokusai/table @hokusai/progress @hokusai/skeleton @hokusai/separator @hokusai/kbd @hokusai/spinner @hokusai/aspect-ratio @hokusai/scroll-area @hokusai/collapsible @hokusai/breadcrumb @hokusai/pagination @hokusai/hover-card @hokusai/context-menu @hokusai/menubar @hokusai/navigation-menu @hokusai/one-time-code-input @hokusai/drawer @hokusai/empty-state @hokusai/calendar @hokusai/date-picker @hokusai/command-palette @hokusai/sidebar @hokusai/resizable @hokusai/carousel @hokusai/marquee @hokusai/border-beam @hokusai/shimmer-button @hokusai/rainbow-button @hokusai/aurora-text @hokusai/retro-grid @hokusai/animated-grid-pattern @hokusai/interactive-hover-button @hokusai/text-animate @hokusai/number-ticker @hokusai/streaming-text @hokusai/magic-card @hokusai/tool-chips @hokusai/bento-grid @hokusai/loading-state @hokusai/thinking-state @hokusai/task-rows @hokusai/approval-card @hokusai/prompt-bar @hokusai/alert @hokusai/input-group @hokusai/stepper @hokusai/chip @hokusai/file-drop-zone @hokusai/sortable-list @hokusai/composer @hokusai/chart
```

Use the `@hokusai/` prefix: a bare `npx shadcn add button` installs shadcn/ui's button instead.

The URL installs one release from its git tag. Every item it pulls in comes from that release, and `components.json` records the release's URL for the `@hokusai` namespace, so every later `add @hokusai/...` installs from the same release. To move a project to a later release, change the version in that URL. The shadcn CLI version in these commands is the one the install test runs; `shadcn@latest` usually works too, but the pinned version is the tested one.

Everything else installs the same way, with the prefix:

```sh
npx shadcn@4.23.1 add @hokusai/app-shell @hokusai/sign-in   # patterns
npx shadcn@4.23.1 add @hokusai/preset-ember                  # switch preset
npx shadcn@4.23.1 add ./preset-<name>.json                   # a preset exported from the showcase
npx shadcn@4.23.1 add @hokusai/skill                         # the agent skill
```

In a Vite app the shadcn CLI drops the `"use client"` directive from the files it installs, but shadcn 4.23.1 drops it from only some of them, depending on what else the same command installs. The directive is harmless in Vite, but a later `add` can then ask to overwrite a file you never changed. The Hokusai CLI fixes this in the shadcn CLI it runs.

A project set up this way works with the Hokusai CLI too: `npx hokusai-ui add <name>` reads the same `@hokusai` entry in `components.json`. It has no `hokusai.json` yet: its components read the stock defaults module. `npx hokusai-ui refresh` adopts it as it is, writing a `hokusai.json` that records its preset, its own token values and its defaults, so later changes come with a preview and `check` works. From then on, change the preset with `npx hokusai-ui refresh --preset <name>` rather than adding a preset item, which would replace the tokens behind `hokusai.json`'s back. See [Project configuration](configuration.md).
