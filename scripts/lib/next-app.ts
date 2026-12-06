/**
 * A fresh Next.js App Router app, and the Server Component page the Next.js install tests build:
 * shared by the shadcn install test and the Hokusai CLI test.
 */
import { writeFileSync } from "node:fs"
import path from "node:path"

import { run } from "./e2e-support.ts"

/** Scaffolds a fresh Next.js App Router app with Tailwind v4 and the @ alias. */
export async function scaffoldNext(work: string, name: string): Promise<string> {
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
export const nextComponents = [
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
  "chip",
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
export const NEXT_PAGE_TSX = `import Link from "next/link"

import { DatePicker } from "@/components/ui/date-picker"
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
import { avatarVariants } from "@/components/ui/avatar-variants"
import { badgeVariants } from "@/components/ui/badge-variants"
import { cardVariants } from "@/components/ui/card-variants"
import { chipVariants } from "@/components/ui/chip-variants"
import { sheetVariants } from "@/components/ui/sheet-variants"
import { toggleGroupItemVariants, toggleGroupVariants } from "@/components/ui/toggle-group-variants"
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
        {/* The usual shadcn Link pattern: a Server Component calling a variant helper directly,
            with no "use client" of its own. These helpers moved out of their "use client"
            component files into server-safe modules so this keeps working. */}
        <nav className="flex flex-wrap items-center gap-2" aria-label="Variant helpers">
          <Link href="/proofs" className={badgeVariants({ variant: "outline" })}>
            Proofs
          </Link>
          <span className={avatarVariants({ size: "sm" })}>JD</span>
          <div className={cardVariants({ variant: "interactive" })}>Server-rendered card</div>
          <span className={chipVariants({ variant: "outline" })}>Server-rendered chip</span>
          <div className={sheetVariants({ side: "bottom" })} aria-hidden />
          <div className={toggleGroupVariants({ variant: "outline" })}>
            <span className={toggleGroupItemVariants({ variant: "outline", size: "sm" })}>
              List
            </span>
          </div>
        </nav>
        {/* The project's defaults, read by a component and by the server-safe helpers called
            with no arguments: the install test writes a defaults module with Button size sm
            and Badge secondary, and checks the prerendered HTML wears them. */}
        <nav className="flex flex-wrap items-center gap-2" aria-label="Project defaults">
          <Link href="/drafts" data-check="badge-default" className={badgeVariants()}>
            Drafts
          </Link>
          <Button data-check="button-default">Approve proof</Button>
          <span className={avatarVariants()}>MS</span>
          <div className={cardVariants()}>Card with the project's padding</div>
          <span className={chipVariants()}>Chip with the project's style</span>
          <div className={sheetVariants()} aria-hidden />
          <div className={toggleGroupVariants()}>
            <span className={toggleGroupItemVariants()}>Grid</span>
          </div>
        </nav>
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
