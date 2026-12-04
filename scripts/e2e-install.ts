/**
 * End-to-end install test: what a user does, in a brand-new Vite app.
 *
 * 1. Serve the release build of this registry over HTTP, at the release's own path on a local
 *    origin, so only the host differs from the release. Check every item it links resolves there.
 * 2. Scaffold a fresh Vite + React + TypeScript app and add Tailwind CSS v4.
 * 3. `shadcn init <registry>/hokusai.json`, then add the components, the blocks and the agent skill.
 * 4. Check the installed files are Hokusai's, render them in the app and run its production build,
 *    which type-checks every installed block.
 * 5. Check that switching preset (init sumi, add preset-ember) equals a fresh init of hokusai-ember.
 * 6. Install a preset exported from the builder from a local file.
 * 7. Check the CLI fetched every registry file from the release, and nothing outside it.
 *
 *   node scripts/e2e-install.ts [--keep] [--dir <path>] [--release | --registry <url>]
 *
 * Needs network access to the npm registry. --keep leaves the app on disk and prints its path.
 * --release installs from the published release at its git tag instead of a local build;
 * --registry <url> installs from a copy of the registry served at <url>. Both first check that
 * the files served there are this checkout's release build, byte for byte.
 */
import { spawn } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"

import { parse } from "postcss"

import { sourceItems } from "../registry/items.ts"
import { typefaces } from "../tokens/fonts.ts"
import { definePreset } from "../tokens/preset.ts"
import { sumi } from "../tokens/presets/index.ts"
import { presetThemeItem } from "../tokens/serialize.ts"
import { RELEASE_BASE_URL, releaseBaseUrl, SHADCN_VERSION, VERSION } from "../registry/release.ts"
import { buildAll, type Outputs } from "./lib/build.ts"

/** The stack of a catalogue typeface by its label. */
const typeface = (label: string) => {
  const found = typefaces.find((entry) => entry.label === label)
  if (!found) throw new Error(`No typeface ${label}`)
  return found.stack
}

const repo = path.resolve(import.meta.dirname, "..")
const shadcn = path.join(repo, "node_modules/.bin/shadcn")
const { values } = parseArgs({
  options: {
    keep: { type: "boolean", default: false },
    dir: { type: "string" },
    release: { type: "boolean", default: false },
    registry: { type: "string" },
  },
})
if (values.release && values.registry) throw new Error("Pass --release or --registry, not both")
const remote = values.release ? RELEASE_BASE_URL : values.registry?.replace(/\/$/, "")

const work = values.dir
  ? path.resolve(values.dir)
  : mkdtempSync(path.join(tmpdir(), "hokusai-e2e-"))
const step = (message: string) => console.log(`\n> ${message}`)

/** Runs a command without blocking the event loop, so the registry server keeps answering. */
function run(command: string, args: string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: ["ignore", "inherit", "inherit"],
      env: {
        ...process.env,
        CI: "1",
        npm_config_yes: "true",
        npm_config_fund: "false",
        npm_config_audit: "false",
      },
    })
    child.on("error", reject)
    child.on("exit", (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${command} ${args.join(" ")} exited with ${code}`)),
    )
  })
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Assertion failed: ${message}`)
}

/** A registry request the local server answered: its URL path and status. */
interface Served {
  path: string
  status: number
}

async function serve(dir: string, served: Served[]): Promise<{ server: Server; url: string }> {
  const server = createServer((request, response) => {
    const requested = decodeURIComponent(new URL(request.url ?? "/", "http://x").pathname)
    const file = path.join(dir, requested)
    if (!file.startsWith(dir) || !existsSync(file)) {
      served.push({ path: requested, status: 404 })
      response.writeHead(404).end()
      return
    }
    served.push({ path: requested, status: 200 })
    // raw.githubusercontent.com, where the README points, serves JSON as text/plain.
    response.writeHead(200, { "content-type": "text/plain; charset=utf-8" }).end(readFileSync(file))
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const { port } = server.address() as AddressInfo
  return { server, url: `http://127.0.0.1:${port}` }
}

/** Scaffolds a fresh Vite React app with Tailwind v4 and the @ alias, as the shadcn Vite guide does. */
async function scaffold(name: string): Promise<string> {
  const app = path.join(work, name)
  await run(
    "npm",
    ["create", "vite@latest", name, "--", "--template", "react-ts", "--no-interactive"],
    work,
  )
  await run("npm", ["install"], app)
  await run("npm", ["install", "tailwindcss", "@tailwindcss/vite"], app)
  writeFileSync(
    path.join(app, "vite.config.ts"),
    `import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
})
`,
  )
  writeFileSync(path.join(app, "src/index.css"), '@import "tailwindcss";\n')
  const paths = '"paths": { "@/*": ["./src/*"] }'
  const rootConfig = readFileSync(path.join(app, "tsconfig.json"), "utf8")
  writeFileSync(
    path.join(app, "tsconfig.json"),
    rootConfig.replace(/\n}\s*$/, `,\n  "compilerOptions": { ${paths} }\n}\n`),
  )
  const appConfig = readFileSync(path.join(app, "tsconfig.app.json"), "utf8")
  writeFileSync(
    path.join(app, "tsconfig.app.json"),
    appConfig.replace('"compilerOptions": {', `"compilerOptions": {\n    ${paths},`),
  )
  return app
}

/** The custom properties a stylesheet sets on :root and .dark, for comparing installs. */
function tokenValues(css: string): Record<string, string> {
  const found: Record<string, string> = {}
  parse(css).walkRules((rule) => {
    if (rule.parent?.type !== "root" || (rule.selector !== ":root" && rule.selector !== ".dark"))
      return
    rule.walkDecls((decl) => {
      if (decl.prop.startsWith("--")) found[`${rule.selector} ${decl.prop}`] = decl.value
    })
  })
  return found
}

/** Every component, added in one command as a user would. */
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
]

const APP_TSX = `import { useState } from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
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
import { Field, FieldDescription, FieldItem, FieldLabel, Fieldset, FieldsetLegend } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton, SkeletonAvatar, SkeletonText } from "@/components/ui/skeleton"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster, toast } from "@/components/ui/toast"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const countries = [
  { value: "jp", label: "Japan" },
  { value: "pt", label: "Portugal" },
  { value: "it", label: "Italy" },
]

const proofs = [
  { name: "Proof 1", pages: 92 },
  { name: "Proof 2", pages: 96 },
]

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
]

export default function App() {
  const [name, setName] = useState("Ada Lovelace")
  const [sort, setSort] = useState<"ascending" | "descending">("ascending")
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle render={<h1 />}>Hokusai install check</CardTitle>
          <CardDescription>Installed with the shadcn CLI from the Hokusai registry.</CardDescription>
          <CardAction>
            <AvatarGroup size="sm">
              <Avatar>
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
              <AvatarGroupCount>+2</AvatarGroupCount>
            </AvatarGroup>
            <Badge variant="success">Installed</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Field>
            <FieldLabel>Display name</FieldLabel>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
            <FieldDescription>Shown on proofs and invoices.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Bio</FieldLabel>
            <Textarea defaultValue="Mathematician and writer." />
          </Field>
          <Field>
            <Slider defaultValue={[90, 170]} min={60} max={300} step={10} thumbLabels={["Lightest", "Heaviest"]}>
              <SliderLabel>Paper weight</SliderLabel>
              <SliderValue />
            </Slider>
          </Field>
          <Progress value={68}>
            <ProgressLabel>Sheets printed</ProgressLabel>
            <ProgressValue />
          </Progress>
          <Progress value={null} aria-label="Preparing proof" />
          <div aria-busy className="flex items-center gap-3">
            <SkeletonAvatar />
            <SkeletonText lines={2} />
            <Skeleton className="h-5.5 w-16" />
          </div>
          <Table aria-label="Proofs" density="dense">
            <TableHeader>
              <TableRow>
                <TableHead sort={sort} onSort={() => setSort(sort === "ascending" ? "descending" : "ascending")}>
                  Proof
                </TableHead>
                <TableHead className="text-end">Pages</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(sort === "ascending" ? proofs : proofs.toReversed()).map((proof) => (
                <TableRow key={proof.name}>
                  <TableCell>{proof.name}</TableCell>
                  <TableCell className="text-end tabular-nums">{proof.pages}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ToggleGroup defaultValue={["list"]} aria-label="View">
            <ToggleGroupItem value="list">List</ToggleGroupItem>
            <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
          </ToggleGroup>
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
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <FieldLabel>Show my name on proofs</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <FieldLabel>Email me about new proofs</FieldLabel>
            <Switch defaultChecked />
          </Field>
          <Field>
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
          </Field>
          <Field>
            <FieldLabel>Country</FieldLabel>
            <Combobox items={countries}>
              <ComboboxInput placeholder="Search countries" />
              <ComboboxContent>
                <ComboboxEmpty>No country matches.</ComboboxEmpty>
                <ComboboxList>
                  {(country: (typeof countries)[number]) => (
                    <ComboboxItem key={country.value} value={country}>
                      {country.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </Field>
          <Field>
            <Fieldset render={<RadioGroup defaultValue="email" />}>
              <FieldsetLegend>Contact me by</FieldsetLegend>
              <FieldItem>
                <RadioGroupItem value="email" />
                <FieldLabel>Email</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="phone" />
                <FieldLabel>Phone</FieldLabel>
              </FieldItem>
            </Fieldset>
          </Field>
          <div className="flex gap-2">
            <Dialog>
              <DialogTrigger render={<Button />}>Save changes</DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Save profile?</DialogTitle>
                  <DialogDescription>Your display name will change to {name}.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                  <DialogClose render={<Button />}>Save</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Sheet>
              <SheetTrigger render={<Button variant="ghost" />}>Details</SheetTrigger>
              <SheetContent side="inline-start">
                <SheetHeader>
                  <SheetTitle>Profile details</SheetTitle>
                  <SheetDescription>Shown to everyone in the studio.</SheetDescription>
                </SheetHeader>
                <SheetBody>{name}</SheetBody>
                <SheetFooter>
                  <SheetClose render={<Button />}>Done</SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>
            <AlertDialog>
              <AlertDialogTrigger render={<Button variant="outline" />}>Discard</AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
                  <AlertDialogDescription>Your display name stays {name}.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep editing</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={() => toast.add({ title: "Changes discarded" })}
                  >
                    Discard
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Toaster />
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger render={<Button variant="ghost" aria-label="Help" />}>?</TooltipTrigger>
                <TooltipContent>Help</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <Menu>
              <MenuTrigger render={<Button variant="ghost" />}>More</MenuTrigger>
              <MenuContent>
                <MenuItem>Copy profile link</MenuItem>
                <MenuSeparator />
                <MenuItem variant="destructive">Delete profile</MenuItem>
              </MenuContent>
            </Menu>
            <Popover>
              <PopoverTrigger render={<Button variant="ghost" />}>About</PopoverTrigger>
              <PopoverContent>
                <PopoverHeader>
                  <PopoverTitle>Display name</PopoverTitle>
                  <PopoverDescription>Shown on every proof you approve.</PopoverDescription>
                </PopoverHeader>
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
`

/** The registry files of a build, by the URL they are served at. */
function published(outputs: Outputs, baseUrl: string): Map<string, string> {
  const files = new Map<string, string>()
  for (const [file, content] of outputs) {
    if (file.startsWith("public/r/")) {
      files.set(`${baseUrl}/${file.slice("public/r/".length)}`, content)
    }
  }
  return files
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url)
  assert(response.ok, `${url} answers ${response.status}`)
  return response.text()
}

/**
 * Walks the served registry as the CLI does: every item in the manifest, every item it depends
 * on and the namespace its base item registers must resolve, under the same base URL.
 */
async function checkLinks(baseUrl: string): Promise<void> {
  const manifest = JSON.parse(await fetchText(`${baseUrl}/registry.json`))
  for (const { name } of manifest.items as { name: string }[]) {
    const item = JSON.parse(await fetchText(`${baseUrl}/${name}.json`))
    const links: string[] = [...(item.registryDependencies ?? [])]
    const namespace = item.config?.registries?.["@hokusai"]
    if (namespace) {
      assert(namespace === `${baseUrl}/{name}.json`, `${name} registers @hokusai as ${namespace}`)
      links.push(namespace.replace("{name}", name))
    }
    for (const link of links) {
      assert(link.startsWith(`${baseUrl}/`), `${name} links ${link}, outside ${baseUrl}`)
      await fetchText(link)
    }
  }
}

let server: Server | undefined
const served: Served[] = []
try {
  step(`Working in ${work}`)
  let baseUrl: string
  if (remote) {
    baseUrl = remote
    step(`The registry at ${baseUrl} is this checkout's release build`)
    for (const [url, content] of published(buildAll({ root: repo, baseUrl }), baseUrl)) {
      assert((await fetchText(url)) === content, `${url} matches the release build of v${VERSION}`)
    }
  } else {
    const registryDir = path.join(work, "registry")
    const started = await serve(registryDir, served)
    server = started.server
    // The release's own URL with only the origin swapped, so its path and links are the release's.
    baseUrl = releaseBaseUrl(VERSION, started.url)
    step(`Serve the v${VERSION} registry at ${baseUrl}`)
    for (const [url, content] of published(buildAll({ root: repo, baseUrl }), baseUrl)) {
      const target = path.join(registryDir, new URL(url).pathname)
      mkdirSync(path.dirname(target), { recursive: true })
      writeFileSync(target, content)
    }
  }
  step(`Every item links only to items under ${baseUrl}`)
  await checkLinks(baseUrl)
  served.length = 0
  step(`Install with shadcn ${SHADCN_VERSION}`)
  const version = await new Promise<string>((resolve, reject) => {
    const child = spawn(shadcn, ["--version"], { stdio: ["ignore", "pipe", "inherit"] })
    let out = ""
    child.stdout.on("data", (chunk) => (out += chunk))
    child.on("error", reject)
    child.on("exit", () => resolve(out.trim()))
  })
  assert(version === SHADCN_VERSION, `the shadcn CLI is ${version}, not ${SHADCN_VERSION}`)

  step("Scaffold a fresh Vite app")
  const app = await scaffold("app")

  step("shadcn init <registry>/hokusai.json")
  await run(shadcn, ["init", `${baseUrl}/hokusai.json`, "--yes"], app)
  const config = JSON.parse(readFileSync(path.join(app, "components.json"), "utf8"))
  assert(
    config.registries?.["@hokusai"] === `${baseUrl}/{name}.json`,
    "components.json gains the @hokusai registry",
  )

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

  const utils = readFileSync(path.join(app, "src/lib/utils.ts"), "utf8")
  assert(utils.includes("extendTailwindMerge"), "src/lib/utils.ts is Hokusai's cn()")

  const css = readFileSync(path.join(app, "src/index.css"), "utf8")
  for (const needle of [
    "--radius-button: var(--button-radius",
    "--container-dialog: var(--dialog-width",
    "--radius-popover: var(--popover-radius",
    "@utility motion-pop",
    "@media (prefers-reduced-motion: reduce)",
    "@keyframes hokusai-progress-sweep",
    "@keyframes hokusai-skeleton-shimmer",
    '@import "@fontsource-variable/geist"',
  ]) {
    assert(css.includes(needle), `src/index.css contains ${needle}`)
  }
  const selfReference = /--([\w-]+):\s*var\(--\1\)/.exec(css)
  assert(!selfReference, `no self-referencing variable in src/index.css (${selfReference?.[0]})`)

  step("shadcn add @hokusai/skill")
  await run(shadcn, ["add", "@hokusai/skill", "--yes"], app)
  for (const file of ["SKILL.md", "references/tokens.md", "references/patterns.md"]) {
    const installed = readFileSync(path.join(app, ".claude/skills/hokusai", file), "utf8")
    const source = readFileSync(path.join(repo, "skills/hokusai", file), "utf8")
    assert(installed === source, `.claude/skills/hokusai/${file} is the Hokusai skill`)
  }

  step("Build the app with the installed components")
  writeFileSync(path.join(app, "src/App.tsx"), APP_TSX)
  await run("npm", ["run", "build"], app)

  step("Switching preset equals a fresh install of that preset")
  await run(shadcn, ["add", "@hokusai/preset-ember", "--yes"], app)
  const switched = tokenValues(readFileSync(path.join(app, "src/index.css"), "utf8"))
  const fresh = await scaffold("fresh-ember")
  await run(shadcn, ["init", `${baseUrl}/hokusai-ember.json`, "--yes"], fresh)
  const direct = tokenValues(readFileSync(path.join(fresh, "src/index.css"), "utf8"))
  const differences = [...new Set([...Object.keys(switched), ...Object.keys(direct)])].filter(
    (key) => switched[key] !== direct[key],
  )
  assert(differences.length === 0, `token values differ after switching: ${differences.join(", ")}`)
  await run("npm", ["run", "build"], app)

  step("A preset exported from the builder installs from a local file")
  const custom = presetThemeItem(
    definePreset({
      ...sumi,
      name: "sumi-custom",
      label: "Sumi custom",
      shared: { ...sumi.shared, radius: "1.125rem", "typeface-mono": typeface("IBM Plex Mono") },
    }),
  )
  writeFileSync(path.join(app, "preset-sumi-custom.json"), JSON.stringify(custom, null, 2))
  await run(shadcn, ["add", "./preset-sumi-custom.json", "--yes"], app)
  const customised = tokenValues(readFileSync(path.join(app, "src/index.css"), "utf8"))
  assert(customised[":root --radius"] === "1.125rem", "the exported preset set --radius")
  assert(customised[":root --button-radius"] === "initial", "ember's pill buttons were reset")
  const plexMono = '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace'
  assert(customised[":root --typeface-mono"] === plexMono, "the exported preset set its mono face")
  assert(
    readFileSync(path.join(app, "src/index.css"), "utf8").includes(
      "@fontsource/ibm-plex-mono/400.css",
    ),
    "the exported preset imports its mono font",
  )
  assert(
    readFileSync(path.join(app, "package.json"), "utf8").includes('"@fontsource/ibm-plex-mono"'),
    "the exported preset installed its mono font package",
  )
  await run("npm", ["run", "build"], app)

  if (server) {
    step("The CLI fetched every registry file from the release, and nothing outside it")
    const basePath = new URL(baseUrl).pathname
    const missing = served.filter((request) => request.status !== 200)
    assert(missing.length === 0, `the CLI asked for ${missing.map((each) => each.path).join(", ")}`)
    const fetched = new Set(served.map((request) => request.path))
    const expected = [
      "hokusai",
      "hokusai-ember",
      "utils",
      "skill",
      "preset-ember",
      ...components,
      ...blocks.map((item) => item.name),
    ]
    for (const name of expected) {
      assert(fetched.has(`${basePath}/${name}.json`), `the CLI fetched ${name} from the release`)
    }
  }

  console.log("\nInstall test passed.")
  if (values.keep) console.log(`App kept at ${app}`)
} finally {
  server?.close()
  if (!values.keep && !values.dir) rmSync(work, { recursive: true, force: true })
}
