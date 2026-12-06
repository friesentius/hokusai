import { useState } from "react"
import { CalendarClockIcon, SendIcon, SlidersHorizontalIcon } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Chip, ChipGroup } from "@/components/ui/chip"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import type { ProjectDefaults } from "../../../../registry/defaults.ts"
import { useProjectDefaults } from "../defaults-store.ts"
import {
  PreviewSelectContent,
  PreviewSheetContent,
  PreviewTooltipContent,
} from "../preview/kit.tsx"
import { FloatingSurfaces, PreviewHeading, TokenGallery } from "./SetupGallery.tsx"

/*
 * A screen built from every component with a project default. None of them sets a prop the
 * setup sets: each reads the project's defaults module, as in a project, so a change lands here
 * at once. `pinned` passes every default instead, for the Before side of a refresh, which shows
 * the defaults the project has now beside the module's new ones.
 */

const papers = [
  { value: "munken", label: "Munken Pure 120 gsm" },
  { value: "arctic", label: "Arctic Volume White 115 gsm" },
  { value: "fedrigoni", label: "Fedrigoni Arena Natural 140 gsm" },
]

const team = [
  { name: "Ren Okada", initials: "RO" },
  { name: "Mika Sato", initials: "MS" },
  { name: "Jun Ito", initials: "JI" },
]

export function SetupPreview({ pinned }: { pinned?: ProjectDefaults }) {
  const [chips, setChips] = useState(["A5 portrait", "Section sewn", "Matte laminate"])
  const live = useProjectDefaults()
  const s = pinned ?? live
  const d = pinned

  return (
    <TooltipProvider delay={d?.tooltip.delay}>
      <div className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-xl flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={d?.badge.variant}>Catalogue</Badge>
              <Badge variant="success">On schedule</Badge>
            </div>
            <h2 className="type-heading text-3xl leading-tight">Autumn catalogue, proof 3</h2>
            <p className="text-[0.9375rem] text-pretty text-muted-foreground">
              96 pages for Kamakura Bindery. The print run starts once every spread is approved.
            </p>
            <div data-preview="avatar" className="flex flex-wrap items-center gap-3 pt-1">
              <AvatarGroup size={d?.avatar.size}>
                {team.map((person) => (
                  <Avatar key={person.name}>
                    <AvatarFallback>{person.initials}</AvatarFallback>
                  </Avatar>
                ))}
              </AvatarGroup>
              <span className="text-sm text-muted-foreground">3 people sign off</span>
            </div>
          </div>
          <div data-preview="button" className="flex flex-wrap items-center gap-2 rounded-button">
            <Sheet>
              <SheetTrigger render={<Button variant="outline" size={d?.button.size} />}>
                <SlidersHorizontalIcon aria-hidden />
                Job details
              </SheetTrigger>
              <PreviewSheetContent side={d?.sheet.side}>
                <SheetHeader>
                  <SheetTitle>Job ticket</SheetTitle>
                  <SheetDescription>Hokuto Offset prints from this ticket.</SheetDescription>
                </SheetHeader>
                <SheetBody className="gap-4">
                  <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2.5 text-sm">
                    {[
                      ["Run", "2,400 copies"],
                      ["Trim", "148 x 210 mm"],
                      ["Press", "Heidelberg Speedmaster"],
                    ].map(([term, value]) => (
                      <div key={term} className="contents">
                        <dt className="text-muted-foreground">{term}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </SheetBody>
                <SheetFooter>
                  <Button size={d?.button.size}>Save ticket</Button>
                </SheetFooter>
              </PreviewSheetContent>
            </Sheet>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    size={d?.button.size}
                    onClick={() =>
                      toast.add({
                        title: "Proof 3 sent to the press room",
                        description: "Hokuto Offset confirms within the hour.",
                        type: "success",
                      })
                    }
                  />
                }
              >
                <SendIcon aria-hidden />
                Send to press
              </TooltipTrigger>
              <PreviewTooltipContent side={d?.tooltip.side}>
                Hokuto Offset starts within a day
              </PreviewTooltipContent>
            </Tooltip>
          </div>
        </div>

        <Tabs defaultValue="ticket" data-preview="tabs">
          <TabsList variant={d?.tabs.variant}>
            <TabsTrigger value="ticket">Print run</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
          </TabsList>
          <TabsContent value="ticket" className="pt-5">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <Card size={d?.card.size} data-preview="card">
                <CardHeader>
                  <CardTitle>Print run</CardTitle>
                  <CardDescription>What the press room needs before it starts.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-5">
                  <Field data-preview="input">
                    <FieldLabel>Job name</FieldLabel>
                    <Input defaultValue="Autumn catalogue 2026" size={d?.input.size} />
                  </Field>
                  <Field>
                    <Select items={papers} defaultValue="munken">
                      <SelectLabel>Paper</SelectLabel>
                      <SelectTrigger size={d?.select.size}>
                        <SelectValue />
                      </SelectTrigger>
                      <PreviewSelectContent>
                        {papers.map((paper) => (
                          <SelectItem key={paper.value} value={paper.value}>
                            {paper.label}
                          </SelectItem>
                        ))}
                      </PreviewSelectContent>
                    </Select>
                  </Field>
                  <div data-preview="toggle-group" className="flex flex-col gap-2">
                    <span className="text-sm font-medium">Finish</span>
                    <ToggleGroup
                      aria-label="Finish"
                      defaultValue={["matte"]}
                      variant={d?.["toggle-group"].variant}
                      size={d?.["toggle-group"].size}
                    >
                      <ToggleGroupItem value="matte">Matte</ToggleGroupItem>
                      <ToggleGroupItem value="gloss">Gloss</ToggleGroupItem>
                      <ToggleGroupItem value="uncoated">Uncoated</ToggleGroupItem>
                    </ToggleGroup>
                  </div>
                  <Field orientation="horizontal" data-preview="switch">
                    <Switch defaultChecked size={d?.switch.size} />
                    <FieldLabel>Notify the press room</FieldLabel>
                  </Field>
                  <ChipGroup
                    aria-label="Specification"
                    data-preview="chip"
                    className="flex flex-wrap gap-1.5"
                  >
                    {chips.map((chip) => (
                      <Chip
                        key={chip}
                        variant={d?.chip.variant}
                        size={d?.chip.size}
                        removeLabel={`Remove ${chip}`}
                        onRemove={() => setChips((all) => all.filter((each) => each !== chip))}
                      >
                        {chip}
                      </Chip>
                    ))}
                  </ChipGroup>
                  <div data-preview="badge" className="flex flex-col gap-2">
                    <span className="text-sm font-medium">Labels</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["Catalogue", "Autumn 2026", "Reprint", "Kamakura Bindery"].map((label) => (
                        <Badge key={label} variant={d?.badge.variant}>
                          {label}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="justify-end gap-2">
                  <Button variant="outline" size={d?.button.size}>
                    Discard
                  </Button>
                  <Button size={d?.button.size}>Save run</Button>
                </CardFooter>
              </Card>

              <Card size={d?.card.size} data-preview="calendar">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarClockIcon aria-hidden className="size-4 text-muted-foreground" />
                    Press date
                  </CardTitle>
                  <CardDescription>
                    Weeks start on {s.calendar.weekStartsOn === 1 ? "Monday" : "Sunday"}.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Calendar
                    defaultMonth={new Date(2026, 9, 1)}
                    defaultValue={new Date(2026, 9, 14)}
                    weekStartsOn={d?.calendar.weekStartsOn}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value="team" className="pt-5">
            <Card size={d?.card.size}>
              <CardHeader>
                <CardTitle>Who signs off</CardTitle>
                <CardDescription>Every spread needs one approval from the studio.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <AvatarGroup size={d?.avatar.size}>
                  {team.map((person) => (
                    <Avatar key={person.name}>
                      <AvatarFallback>{person.initials}</AvatarFallback>
                    </Avatar>
                  ))}
                  <AvatarGroupCount>+4</AvatarGroupCount>
                </AvatarGroup>
                <ul className="flex flex-col gap-3">
                  {team.map((person) => (
                    <li key={person.name} className="flex items-center gap-3">
                      <Avatar size={d?.avatar.size}>
                        {person.name === "Ren Okada" ? (
                          <AvatarImage src="avatars/hokuto-offset.svg" alt="" />
                        ) : null}
                        <AvatarFallback>{person.initials}</AvatarFallback>
                      </Avatar>
                      <span className="flex-1 text-sm font-medium">{person.name}</span>
                      <Badge variant={d?.badge.variant}>Studio</Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <section
          aria-labelledby="setup-questions"
          data-preview="accordion"
          className="flex flex-col gap-3"
        >
          <h3 id="setup-questions" className="type-heading text-xl">
            Before the press starts
          </h3>
          <QuestionList variant={d?.accordion.variant} />
          <p className="text-sm text-muted-foreground">
            Hover Send to press for a tooltip, and press it for a toast: both follow the defaults.
          </p>
        </section>

        <section aria-labelledby="setup-floating" className="flex flex-col gap-5 border-t pt-8">
          <PreviewHeading id="setup-floating" title="Floating surfaces">
            Sheets, dialogs, drawers, popovers, select menus, tooltips and toasts, held open so a
            change to their settings shows without opening them.
          </PreviewHeading>
          <FloatingSurfaces pinned={pinned} />
        </section>

        <section aria-labelledby="setup-gallery" className="flex flex-col gap-5 border-t pt-8">
          <PreviewHeading id="setup-gallery" title="Every other component with a setting">
            Each tile names what it shows, so a change under Components always has somewhere to
            land.
          </PreviewHeading>
          <TokenGallery pinned={pinned} />
        </section>
      </div>
    </TooltipProvider>
  )
}

function QuestionList({ variant }: { variant?: ProjectDefaults["accordion"]["variant"] }) {
  return (
    <Accordion variant={variant} defaultValue={["colour"]}>
      <AccordionItem value="colour">
        <AccordionTrigger>Who approves colour on press?</AccordionTrigger>
        <AccordionContent>
          Ren Okada stands at the press for the first sheet and signs it off against proof 3.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="changes">
        <AccordionTrigger>Can we still change a spread?</AccordionTrigger>
        <AccordionContent>
          Until the plates are made, on Thursday. After that a change means new plates.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="delivery">
        <AccordionTrigger>When do the copies arrive?</AccordionTrigger>
        <AccordionContent>
          Kamakura Bindery delivers ten working days after the press date.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
