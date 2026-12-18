# hokusai-ui

The command line for [Hokusai](https://github.com/friesentius/hokusai), a token-driven design system for React and Tailwind CSS, made to be used by coding agents.

In a Vite + React or Next.js App Router project with TypeScript, Tailwind CSS v4 and an `@/*` import alias:

```sh
npx hokusai-ui init
npx hokusai-ui add button dialog card
```

`init` sets up Hokusai's tokens, motion system, base styles, `cn()` and a preset (`--preset sumi`, the default, `ember` or `ledger`), and records the Hokusai release and every file it installed in `hokusai-lock.json`: commit it with them. It writes `hokusai.json`, the project's design system (the preset, the token values that differ from it and the default props every component takes), and generates the stylesheet's tokens and `src/lib/hokusai-defaults.ts` from it: commit the three together. At a terminal it asks whether to set the project up in the visual setup, which it opens in your browser with a live preview, answer a few questions, or take the recommended setup; where a `hokusai.json` already exists, it applies it. `add` installs components, patterns, presets and the agent skill by name, from the release `hokusai-lock.json` records. `update` moves the project to this CLI's release, merging Hokusai's changes into the files you changed and keeping your changes; `remove` takes items out again, keeping files you changed. `migrate` moves a project installed through the shadcn CLI, as Hokusai 0.2.0 and earlier were, to `hokusai-lock.json`: run `npx hokusai-ui migrate` once there, then `update`. `check` tells you whether the project still matches `hokusai.json`. `refresh` changes the design system (`--set button.size=sm`, `--preset ember`, `--config proposal.json`): it shows every token and default that changes and where each lands in your code, then writes `hokusai.json`, the stylesheet's tokens and the defaults module together, after a yes at the terminal or with `--yes`. `refresh --open` reviews and changes the proposal in your browser instead, beside how the components look now, and applying it there writes the files. In a project set up before `hokusai.json`, it adopts the current setup first, changing nothing visible. `config --json` prints the project's design system. The code lands in your project, so it is yours to change.

| Option                | What it does                                                                                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `-p, --preset <name>` | `init`: the preset to start from. `refresh`: the preset, or exported preset file, to move to.                                                        |
| `-y, --yes`           | `init`: take the preset's recommended setup without asking. `refresh`, `update`: apply without asking.                                               |
| `--config <file>`     | `init`: set the project up from this `hokusai.json`. `refresh`: propose it, whole or in part.                                                        |
| `--set <a=b>`         | `refresh`: propose one value, such as `button.size=sm`. Repeat it for more.                                                                          |
| `--open`              | `init`: set the project up in your browser. `refresh`: review and change it in your browser.                                                         |
| `-f, --force`         | `init`: go ahead in a project that already has a shadcn/ui or Hokusai setup. `remove`: delete files you changed, and items your code imports.        |
| `-o, --overwrite`     | `add`: replace existing files that differ from Hokusai's, such as a component you edited. `update`: take Hokusai's text where your changes conflict. |
| `--dry-run`           | `add`, `update`, `remove`, `migrate`: show what would change, and change nothing.                                                                    |
| `--strict`            | `check`: fail on warnings too.                                                                                                                       |
| `--json`              | `check`, `refresh`, `config`, `update`: print JSON. `refresh --json` never asks.                                                                     |
| `-c, --cwd <dir>`     | The project directory. Defaults to the current directory.                                                                                            |

No command changes your work without asking. In a terminal they ask first. Where they cannot ask, as when an agent or CI runs them, they change nothing and say why: `init` in a shadcn/ui project fails until you pass `--force`, `add` fails, showing how the files it would overwrite differ, until you pass `--overwrite`, and `update` changes nothing until you pass `--yes`. Running `init` again where Hokusai is set up changes nothing unless you pass `--force`, which writes your stylesheet's tokens and the defaults module again from `hokusai.json` and resets `cn()`, and never moves a project to another release. Where `hokusai.json` exists, `init` never changes it, and `add` refuses a preset rather than replace the tokens it sets. `refresh` writes nothing without a yes at the terminal, `--yes`, or applying it in the browser with `--open`. The browser page is served from the package on `127.0.0.1` with a one-time key, and only for a project on the CLI's own release. It opens in the browser `$BROWSER` names, or the system's; `BROWSER=none` only prints the address. An unknown name fails with a suggestion and never installs another registry's component.

The package's command is `hokusai`. Each version installs the Hokusai release of the same version, reading only that release's files. It installs everything itself, with no shadcn CLI and no `components.json`, and supports Vite and Next.js App Router apps written in TypeScript.

See the [Hokusai README](https://github.com/friesentius/hokusai#install) for the full guide.
