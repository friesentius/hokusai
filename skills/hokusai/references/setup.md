# Setting Hokusai up

Detail for the install commands in `SKILL.md`.

- Names are Hokusai's, with no prefix. An unknown name fails with a suggestion; it never installs shadcn/ui's component of that name.
- Installed files are yours to edit: they live in `src/components/ui` and `src/lib/utils.ts`.
- `add` installs from the release `components.json` records, so the project stays on one release. A project set up with the shadcn CLI works the same way.
- When `add` stops and lists files that differ from Hokusai's, they hold the user's edits or another library's component of the same name. Leave them, or ask the user before you rerun with `--overwrite`.
- In a project that already has a shadcn/ui setup, `init` stops unless you pass `--force`. It keeps the other registries and the components, but replaces `cn()` and the stylesheet's theme variables, so ask the user first.
- Where `hokusai.json` exists, `init` sets a new project up from it without asking for a preset, changes nothing in a project already set up (`init --force` writes the generated files again from it), and `add` refuses a preset. Do not work around that: changing the design system is the user's decision.
- **Next.js App Router:** interactive components and blocks carry `"use client"`, so a default Server Component page can import and render them. That makes every other export of those files client-only, including `fieldVariants`: calling it from a Server Component throws "Attempted to call fieldVariants() from the server". Call it from a Client Component, or render the component itself. `badgeVariants`, `avatarVariants`, `cardVariants`, `chipVariants`, `sheetVariants`, `toggleGroupVariants` and `toggleGroupItemVariants` have no such limit: each lives in its own server-safe module, `@/components/ui/<name>-variants`. In a Server Component, import it from there, as in `import { badgeVariants } from "@/components/ui/badge-variants"`, and `<Link className={badgeVariants({ variant: "outline" })}>` works. The component file still re-exports it for Client Components and existing imports, but that path stays client-only.
