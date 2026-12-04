/**
 * End-to-end install test: what a user does, in a brand-new Next.js App Router app.
 *
 * 1. Scaffold a fresh Next.js + TypeScript app (App Router, Tailwind v4, src dir).
 * 2. Serve a build of this registry over HTTP.
 * 3. `shadcn init <registry>/hokusai.json`, then add the components, the blocks and the agent skill.
 * 4. Check the installed files are Hokusai's, render a selection of them from a Server Component
 *    page and run a production build. Next only bundles and prerenders what that page imports, so
 *    the build catches a missing "use client" in those components and blocks (and whatever they
 *    import); the rest are installed and type-checked but not rendered.
 *
 *   node scripts/e2e-install-next.ts [--keep] [--dir <path>]
 *
 * Needs network access to the npm registry. --keep leaves the app on disk and prints its path.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import type { Server } from "node:http"
import { tmpdir } from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"

import { sourceItems } from "../registry/items.ts"
import { buildAll } from "./lib/build.ts"
import { assert, run, serve } from "./lib/e2e-support.ts"

const repo = path.resolve(import.meta.dirname, "..")
const shadcn = path.join(repo, "node_modules/.bin/shadcn")
const { values } = parseArgs({
  options: { keep: { type: "boolean", default: false }, dir: { type: "string" } },
})

const work = values.dir
  ? path.resolve(values.dir)
  : mkdtempSync(path.join(tmpdir(), "hokusai-e2e-next-"))
const step = (message: string) => console.log(`\n> ${message}`)

/** Scaffolds a fresh Next.js App Router app with Tailwind v4 and the @ alias. */
async function scaffold(name: string): Promise<string> {
  await run(
    "npx",
    [
      "--yes",
      "create-next-app@latest",
      name,
      "--ts",
      "--tailwind",
      "--app",
      "--src-dir",
      "--import-alias",
      "@/*",
      "--no-eslint",
      "--use-npm",
      "--disable-git",
      "--empty",
      "--yes",
    ],
    work,
  )
  const app = path.join(work, name)
  // An ordinary default App Router app, not opted into Next 16's experimental Cache
  // Components strictness, which the create-next-app --empty template turns on and which
  // flags unrelated non-deterministic reads (e.g. `new Date()`) independent of this test.
  writeFileSync(
    path.join(app, "next.config.ts"),
    `import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
`,
  )
  return app
}

/** Every component, added in one command as a user would; the same set the Vite test installs. */
const components = [
  "button",
  "input",
  "textarea",
  "checkbox",
  "radio-group",
  "switch",
  "select",
  "combobox",
  "field",
  "dialog",
  "alert-dialog",
  "sheet",
  "popover",
  "tooltip",
  "menu",
  "tabs",
  "toast",
  "card",
  "badge",
  "avatar",
  "accordion",
  "slider",
  "toggle-group",
  "table",
  "progress",
  "skeleton",
  "date-picker",
  "calendar",
  "carousel",
  "command-palette",
  "sidebar",
]

/**
 * A default App Router page: an ordinary Server Component (no "use client"), importing the
 * installed components directly and rendering them. This is exactly what the reported bug
 * needs to catch: a component that uses hooks, browser APIs or handlers but was not marked
 * "use client" fails at prerender here, as React.useState did for the bare DatePicker.
 */
const PAGE_TSX = `import { DatePicker } from "@/components/ui/date-picker"
import { Calendar } from "@/components/ui/calendar"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Sidebar, SidebarContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from "@/components/ui/sidebar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { AppShellExample } from "@/components/blocks/app-shell"
import { ChatPage } from "@/components/blocks/chat"
import { CheckoutPage } from "@/components/blocks/checkout"
import { DataTablePage } from "@/components/blocks/data-table"
import { FiltersPanel } from "@/components/blocks/filters-panel"
import { FormSectionExample } from "@/components/blocks/form-section"
import { KanbanBoard } from "@/components/blocks/kanban"
import { SectionedFormPage } from "@/components/blocks/sectioned-form"
import { SettingsPage } from "@/components/blocks/settings"
import { SignInPage } from "@/components/blocks/sign-in"
import { StepperWizardPage } from "@/components/blocks/stepper-wizard"
import { VerifyCodePage } from "@/components/blocks/verify-code"

const countries = [
  { value: "jp", label: "Japan" },
  { value: "pt", label: "Portugal" },
  { value: "it", label: "Italy" },
]

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
]

const runs = [
  { id: "run-1", name: "Proof 1", pages: 92 },
  { id: "run-2", name: "Proof 2", pages: 96 },
]

/**
 * An ordinary Server Component. No "use client" here: a fresh Next.js consumer renders these
 * installed components directly from a default App Router page, exactly as the registry's
 * README shows, and a production build must prerender every one this page renders without error.
 */
export default function Home() {
  return (
    <TooltipProvider>
      <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
        <h1>Hokusai Next.js install check</h1>
        <DatePicker name="proof-date" />
        <Calendar />
        <Accordion>
          <AccordionItem value="privacy">
            <AccordionTrigger>Who sees my name?</AccordionTrigger>
            <AccordionContent>Everyone on the proofs you approve.</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Tabs defaultValue="profile">
          <TabsList aria-label="Account">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>
          <TabsContent value="profile">Your public profile.</TabsContent>
          <TabsContent value="billing">Paid yearly.</TabsContent>
        </Tabs>
        <Dialog>
          <DialogTrigger render={<Button />}>Save changes</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save profile?</DialogTitle>
              <DialogDescription>Your display name will change.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <DialogClose render={<Button />}>Save</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Popover>
          <PopoverTrigger render={<Button variant="ghost" />}>About</PopoverTrigger>
          <PopoverContent>Shown on every proof you approve.</PopoverContent>
        </Popover>
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" aria-label="Help" />}>?</TooltipTrigger>
          <TooltipContent>Help</TooltipContent>
        </Tooltip>
        <Select items={languages} defaultValue="en">
          <SelectLabel>Language</SelectLabel>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((language) => (
              <SelectItem key={language.value} value={language.value}>
                {language.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Combobox items={countries}>
          <ComboboxInput placeholder="Search countries" />
          <ComboboxContent>
            <ComboboxEmpty>No country matches.</ComboboxEmpty>
            {/* ComboboxList's filtering needs a function child, which a Server Component
                cannot pass to a Client Component; that is a Base UI API constraint, not a
                missing "use client" boundary, so this page renders static items instead. */}
            <ComboboxList>
              {countries.map((country) => (
                <ComboboxItem key={country.value} value={country}>
                  {country.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Carousel>
          <CarouselContent>
            <CarouselItem>Proof 1</CarouselItem>
            <CarouselItem>Proof 2</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
        <SidebarProvider>
          <Sidebar>
            <SidebarContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>Proofs</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
        <Field invalid>
          <FieldLabel>Display name</FieldLabel>
          <Input name="display-name" />
          <FieldDescription>Shown on every proof you approve.</FieldDescription>
          <FieldError>Enter a display name.</FieldError>
        </Field>
        <Field>
          <FieldLabel>Notes</FieldLabel>
          <Textarea name="notes" />
        </Field>
        <Checkbox aria-label="Approve" />
        <Switch aria-label="Notify me" />
        <Slider thumbLabels={["Volume"]} defaultValue={40} />
        <Progress aria-label="Upload" value={60} />
        <Skeleton className="h-4 w-32" />
        <Table aria-label="Proofs">
          <TableHeader>
            <TableRow>
              <TableHead>Proof</TableHead>
              <TableHead className="text-end">Pages</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {runs.map((run) => (
              <TableRow key={run.id}>
                <TableCell>{run.name}</TableCell>
                <TableCell className="text-end">{run.pages}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <AppShellExample />
        <ChatPage />
        <CheckoutPage />
        <DataTablePage />
        <FiltersPanel />
        <FormSectionExample />
        <KanbanBoard />
        <SectionedFormPage />
        <SettingsPage />
        <SignInPage />
        <StepperWizardPage />
        <VerifyCodePage />
        <Toaster />
      </main>
    </TooltipProvider>
  )
}
`

let server: Server | undefined
try {
  step(`Working in ${work}`)
  const registryDir = path.join(work, "registry")
  const started = await serve(registryDir, [])
  server = started.server
  const baseUrl = `${started.url}/r`
  for (const [file, content] of buildAll({ root: repo, baseUrl })) {
    if (!file.startsWith("public/r/")) continue
    const target = path.join(registryDir, "r", file.slice("public/r/".length))
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, content)
  }

  step("Scaffold a fresh Next.js app")
  const app = await scaffold("app")

  step("shadcn init <registry>/hokusai.json")
  await run(shadcn, ["init", `${baseUrl}/hokusai.json`, "--yes"], app)
  const config = JSON.parse(readFileSync(path.join(app, "components.json"), "utf8"))
  assert(
    config.registries?.["@hokusai"] === `${baseUrl}/{name}.json`,
    "components.json gains the @hokusai registry",
  )
  assert(config.rsc === true, "components.json detects Next.js as an RSC framework")

  step(`shadcn add ${components.map((name) => `@hokusai/${name}`).join(" ")}`)
  await run(shadcn, ["add", ...components.map((name) => `@hokusai/${name}`), "--yes"], app)

  for (const name of components) {
    const installed = readFileSync(path.join(app, `src/components/ui/${name}.tsx`), "utf8")
    const source = readFileSync(path.join(repo, `registry/hokusai/ui/${name}.tsx`), "utf8")
    assert(installed === source, `src/components/ui/${name}.tsx is Hokusai's ${name}, unchanged`)
  }

  step("shadcn add every block and hook")
  const blocks = sourceItems.filter(
    (item) => item.type === "registry:block" || item.type === "registry:hook",
  )
  await run(shadcn, ["add", ...blocks.map((item) => `@hokusai/${item.name}`), "--yes"], app)
  for (const item of blocks) {
    for (const file of item.files) {
      const target = file.target
        ? file.target.replace(/^@components\//, "src/components/")
        : `src/hooks/${path.basename(file.path)}`
      const installed = readFileSync(path.join(app, target), "utf8")
      const source = readFileSync(path.join(repo, file.path), "utf8")
      assert(installed === source, `${target} is Hokusai's ${item.name} block, unchanged`)
    }
  }

  step("shadcn add @hokusai/skill")
  await run(shadcn, ["add", "@hokusai/skill", "--yes"], app)
  for (const file of ["SKILL.md", "references/tokens.md", "references/patterns.md"]) {
    const installed = readFileSync(path.join(app, ".claude/skills/hokusai", file), "utf8")
    const source = readFileSync(path.join(repo, "skills/hokusai", file), "utf8")
    assert(installed === source, `.claude/skills/hokusai/${file} is the Hokusai skill`)
  }

  step("Build an ordinary Server Component page with the installed components")
  writeFileSync(path.join(app, "src/app/page.tsx"), PAGE_TSX)

  step("Build the app with the installed components (prerenders every page)")
  await run("npm", ["run", "build"], app)

  console.log("\nNext.js install test passed.")
  if (values.keep) console.log(`App kept at ${app}`)
} finally {
  server?.close()
  if (!values.keep && !values.dir) rmSync(work, { recursive: true, force: true })
}
