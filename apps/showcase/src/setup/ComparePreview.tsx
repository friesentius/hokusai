import { useState } from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import type { ProjectDefaults } from "../../../../registry/defaults.ts"
import type { Mode, Preset } from "../../../../tokens/preset.ts"
import { previewStyle } from "../builder.ts"
import { useProjectDefaults } from "../defaults-store.ts"
import { PreviewSelectContent } from "../preview/kit.tsx"
import { PortalContext } from "../preview/portal.ts"

const papers = [
  { value: "munken", label: "Munken Pure 120 gsm" },
  { value: "arctic", label: "Arctic Volume White 115 gsm" },
]

const team = ["RO", "MS", "JI"]

/**
 * One side of a refresh's comparison: a card of the components with a project default, in a
 * system's tokens. Without `pinned` the components leave their defaults out and read the
 * project's defaults module, which holds the proposal; with it they are passed the defaults the
 * project has now, so both sides show at once on one page.
 */
export function ComparePreview({
  label,
  tokens,
  mode,
  pinned,
}: {
  label: string
  tokens: Preset
  mode: Mode
  pinned?: ProjectDefaults
}) {
  useProjectDefaults()
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [chips, setChips] = useState(["A5 portrait", "Section sewn"])
  const d = pinned

  return (
    <figure
      aria-label={label}
      className="flex min-w-0 flex-col gap-2"
      data-compare={pinned ? "before" : "after"}
    >
      <figcaption className="text-[0.8125rem] font-medium text-muted-foreground">
        {label}
      </figcaption>
      <div
        ref={setContainer}
        className="min-w-0 rounded-lg border bg-background p-4 font-sans text-foreground sm:p-5"
        style={previewStyle(tokens, mode)}
      >
        <PortalContext value={container}>
          <Card size={d?.card.size}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={d?.badge.variant}>Catalogue</Badge>
                <AvatarGroup size={d?.avatar.size}>
                  {team.map((initials) => (
                    <Avatar key={initials}>
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                  ))}
                </AvatarGroup>
              </div>
              <CardTitle>Print run</CardTitle>
              <CardDescription>What the press room needs before it starts.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Tabs defaultValue="ticket">
                <TabsList variant={d?.tabs.variant}>
                  <TabsTrigger value="ticket">Ticket</TabsTrigger>
                  <TabsTrigger value="team">Team</TabsTrigger>
                </TabsList>
              </Tabs>
              <Field>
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
              <ToggleGroup
                aria-label="Finish"
                defaultValue={["matte"]}
                variant={d?.["toggle-group"].variant}
                size={d?.["toggle-group"].size}
              >
                <ToggleGroupItem value="matte">Matte</ToggleGroupItem>
                <ToggleGroupItem value="gloss">Gloss</ToggleGroupItem>
              </ToggleGroup>
              <Field orientation="horizontal">
                <Switch defaultChecked size={d?.switch.size} />
                <FieldLabel>Notify the press room</FieldLabel>
              </Field>
              <ChipGroup aria-label="Specification" className="flex flex-wrap gap-1.5">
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
              <Accordion variant={d?.accordion.variant} defaultValue={["colour"]}>
                <AccordionItem value="colour">
                  <AccordionTrigger>Who approves colour on press?</AccordionTrigger>
                  <AccordionContent>Ren Okada signs off the first sheet.</AccordionContent>
                </AccordionItem>
                <AccordionItem value="changes">
                  <AccordionTrigger>Can we still change a spread?</AccordionTrigger>
                  <AccordionContent>Until the plates are made, on Thursday.</AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
            <CardFooter className="flex-wrap justify-end gap-2">
              <Button variant="outline" size={d?.button.size}>
                Discard
              </Button>
              <Button size={d?.button.size}>Save run</Button>
            </CardFooter>
          </Card>
        </PortalContext>
      </div>
    </figure>
  )
}
