# hokusai-cli

The command line for [Hokusai](https://github.com/friesentius/hokusai), a token-driven design system for React and Tailwind CSS, made to be used by coding agents.

In a React project with Tailwind CSS v4 and an `@/*` import alias (the shadcn/ui [Vite](https://ui.shadcn.com/docs/installation/vite) or [Next.js](https://ui.shadcn.com/docs/installation/next) App Router setup):

```sh
npx hokusai-cli init
npx hokusai-cli add button dialog card
```

`init` sets up Hokusai's tokens, motion system, base styles, `cn()` and a preset (`--preset sumi`, the default, `ember` or `ledger`), and records the Hokusai release it installed in `components.json`. `add` installs components, patterns, presets and the agent skill by name, from the release `components.json` records. The code lands in your project, so it is yours to change.

| Option                | What it does                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `-p, --preset <name>` | `init`: the preset to start from.                                                         |
| `-f, --force`         | `init`: go ahead in a project that already has a shadcn/ui or Hokusai setup.              |
| `-o, --overwrite`     | `add`: replace existing files that differ from Hokusai's, such as a component you edited. |
| `-c, --cwd <dir>`     | The project directory. Defaults to the current directory.                                 |

Neither command changes your work without asking. In a terminal they ask first. Where they cannot ask, as when an agent or CI runs them, they change nothing and say why: `init` in a shadcn/ui project fails until you pass `--force`, and `add` fails, listing the files it would overwrite, until you pass `--overwrite`. Running `init` again where Hokusai is set up changes nothing unless you pass `--force`, which resets your stylesheet's tokens to the default preset (or the one `--preset` names) and `cn()`, and never moves a project to another release. An unknown name fails with a suggestion and never installs another registry's component.

The package's command is `hokusai`. Each version installs the Hokusai release of the same version and bundles the exact shadcn CLI that release is tested with, which it runs to install.

See the [Hokusai README](https://github.com/friesentius/hokusai#install) for the full guide.
