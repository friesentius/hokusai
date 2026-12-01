import { useState, type ReactElement } from "react"
import {
  CalendarIcon,
  DownloadIcon,
  FileTextIcon,
  InfoIcon,
  MailIcon,
  MoreHorizontalIcon,
  PlusIcon,
  RotateCwIcon,
  TriangleAlertIcon,
} from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox"
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldItem,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu"
import {
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton, SkeletonAvatar, SkeletonText } from "@/components/ui/skeleton"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"

import {
  PreviewAlertDialogContent,
  PreviewComboboxContent,
  PreviewDialogContent,
  PreviewMenuContent,
  PreviewMenuSubContent,
  PreviewPopoverContent,
  PreviewSelectContent,
  PreviewSheetContent,
  PreviewTooltipContent,
  SectionHeading,
} from "./kit.tsx"
import { useLoading } from "./loading.ts"
import { useSorted } from "./sort.ts"

const team = [
  { name: "Mika Tanaka", email: "mika@tidewater.press", role: "Owner" },
  { name: "Ren Okada", email: "ren@tidewater.press", role: "Editor" },
  { name: "Ana Ferreira", email: "ana@tidewater.press", role: "Editor" },
  { name: "Sol Bianchi", email: "sol@tidewater.press", role: "Viewer" },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
}

function SignInCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Sign in to manage your print runs.</CardDescription>
      </CardHeader>
      <CardContent
        render={<form />}
        className="flex flex-col gap-4"
        onSubmit={(event) => event.preventDefault()}
      >
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" defaultValue="mika@tidewater.press" autoComplete="off" />
        </Field>
        <Field>
          <FieldLabel>Password</FieldLabel>
          <Input type="password" defaultValue="hokusai-wave" autoComplete="off" />
        </Field>
        <Button type="submit" className="mt-1 w-full">
          Sign in
        </Button>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        <p>
          New to Tidewater?{" "}
          <Button variant="link" className="text-sm">
            Create an account
          </Button>
        </p>
      </CardFooter>
    </Card>
  )
}

const studioRuns = [
  { value: "spring", label: "Spring lookbook" },
  { value: "autumn", label: "Autumn catalogue" },
  { value: "atlas", label: "Coastal atlas" },
  { value: "postcards", label: "Winter postcards" },
  { value: "annual", label: "Annual report" },
  { value: "menus", label: "Harbour café menus" },
]

export function InviteDialog({
  trigger = <Button variant="outline" size="sm" />,
}: {
  trigger?: ReactElement
}) {
  const [email, setEmail] = useState("")
  return (
    <Dialog onOpenChange={(open) => open || setEmail("")}>
      <DialogTrigger render={trigger}>
        <PlusIcon aria-hidden />
        Invite member
      </DialogTrigger>
      <PreviewDialogContent>
        <DialogHeader>
          <DialogTitle>Invite to Tidewater Press</DialogTitle>
          <DialogDescription>
            They will get an email with a link to join the studio as an editor.
          </DialogDescription>
        </DialogHeader>
        <form
          id="invite-form"
          className="flex flex-col gap-4"
          onSubmit={(event) => event.preventDefault()}
        >
          <Field>
            <FieldLabel>Email address</FieldLabel>
            <Input
              type="email"
              placeholder="name@studio.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="off"
            />
            <FieldDescription>Use their work address.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Runs they can open</FieldLabel>
            <Combobox items={studioRuns} multiple defaultValue={[studioRuns[1]]}>
              <ComboboxChips>
                <ComboboxValue>
                  {(chosen: Array<(typeof studioRuns)[number]>) =>
                    chosen.map((run) => <ComboboxChip key={run.value}>{run.label}</ComboboxChip>)
                  }
                </ComboboxValue>
                <ComboboxChipsInput placeholder="Add a run" />
              </ComboboxChips>
              <PreviewComboboxContent>
                <ComboboxEmpty>No run by that name.</ComboboxEmpty>
                <ComboboxList>
                  {(run: (typeof studioRuns)[number]) => (
                    <ComboboxItem key={run.value} value={run}>
                      {run.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </PreviewComboboxContent>
            </Combobox>
          </Field>
          <Field>
            <FieldLabel>Personal note</FieldLabel>
            <Input placeholder="Optional" autoComplete="off" />
          </Field>
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button type="submit" form="invite-form" />}>
            <MailIcon aria-hidden />
            Send invite
          </DialogClose>
        </DialogFooter>
      </PreviewDialogContent>
    </Dialog>
  )
}

const roles = ["Owner", "Editor", "Viewer"]

function MemberMenu({
  member,
  role,
  onRoleChange,
}: {
  member: (typeof team)[number]
  role: string
  onRoleChange: (role: string) => void
}) {
  const owner = role === "Owner"
  const [removing, setRemoving] = useState(false)
  return (
    <Menu>
      <Tooltip>
        <TooltipTrigger
          render={
            <MenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${member.name}`}
                  className="text-muted-foreground"
                />
              }
            />
          }
        >
          <MoreHorizontalIcon aria-hidden />
        </TooltipTrigger>
        <PreviewTooltipContent>Member actions</PreviewTooltipContent>
      </Tooltip>
      <PreviewMenuContent align="end">
        <MenuGroup>
          <MenuGroupLabel>{member.name}</MenuGroupLabel>
          <MenuSub>
            <MenuSubTrigger disabled={owner}>Change role</MenuSubTrigger>
            <PreviewMenuSubContent>
              <MenuRadioGroup value={role} onValueChange={(value) => onRoleChange(value as string)}>
                {roles.slice(1).map((each) => (
                  <MenuRadioItem key={each} value={each}>
                    {each}
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </PreviewMenuSubContent>
          </MenuSub>
          <MenuItem>Copy email address</MenuItem>
          <MenuItem>View activity</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem variant="destructive" disabled={owner} onClick={() => setRemoving(true)}>
          Remove from studio
        </MenuItem>
      </PreviewMenuContent>
      <AlertDialog open={removing} onOpenChange={setRemoving}>
        <PreviewAlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {member.name} from the studio?</AlertDialogTitle>
            <AlertDialogDescription>
              They lose access to every run at once. Their comments and approvals stay on the
              proofs.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep {member.name.split(" ")[0]}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() =>
                toast.add({
                  title: `${member.name} removed`,
                  description: "They no longer see the studio's runs.",
                })
              }
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </PreviewAlertDialogContent>
      </AlertDialog>
    </Menu>
  )
}

function TeamCard() {
  const [memberRoles, setMemberRoles] = useState<Record<string, string>>(() =>
    Object.fromEntries(team.map((member) => [member.email, member.role])),
  )
  return (
    <Card className="gap-4 pb-4">
      <CardHeader>
        <CardTitle>Studio team</CardTitle>
        <CardDescription>4 members and 2 pending invites</CardDescription>
      </CardHeader>
      <ul className="flex flex-col border-y">
        {team.map((member) => (
          <li
            key={member.email}
            className="flex items-center gap-3 border-b py-3 ps-6 pe-4 last:border-b-0"
          >
            <Avatar aria-hidden>
              <AvatarFallback>{initials(member.name)}</AvatarFallback>
            </Avatar>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">{member.name}</span>
              <span className="truncate text-[0.8125rem] text-muted-foreground">
                {member.email}
              </span>
            </span>
            <span className="text-[0.8125rem] text-muted-foreground">
              {memberRoles[member.email]}
            </span>
            <MemberMenu
              member={member}
              role={memberRoles[member.email] ?? member.role}
              onRoleChange={(role) =>
                setMemberRoles((current) => ({ ...current, [member.email]: role }))
              }
            />
          </li>
        ))}
      </ul>
      <CardFooter className="justify-between gap-3">
        <p className="text-[0.8125rem] text-muted-foreground">Billed yearly</p>
        <InviteDialog />
      </CardFooter>
    </Card>
  )
}

export function CancelRunDialog({
  trigger = <Button variant="ghost" className="text-destructive hover:text-destructive" />,
}: {
  trigger?: ReactElement
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={trigger}>Cancel run</AlertDialogTrigger>
      <PreviewAlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia variant="destructive">
            <TriangleAlertIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Cancel the Autumn catalogue run?</AlertDialogTitle>
          <AlertDialogDescription>
            The press slot on December 2 is released and the 2,400 copies are not printed. Proofs
            and files stay in the project.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep run</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() =>
              toast.add({
                title: "Run cancelled",
                description: "Hokuto Offset released the December 2 press slot.",
              })
            }
          >
            Cancel run
          </AlertDialogAction>
        </AlertDialogFooter>
      </PreviewAlertDialogContent>
    </AlertDialog>
  )
}

const proofDetails = [
  ["Pages", "96, in six signatures"],
  ["Paper", "Munken Pure 120 gsm"],
  ["Inks", "CMYK and Pantone 7621 C"],
  ["Binding", "Section sewn"],
] as const

const proofComments = [
  {
    name: "Ren Okada",
    when: "Nov 28, 16:02",
    text: "The cover red finally matches the swatch. Approved.",
  },
  {
    name: "Ana Ferreira",
    when: "Nov 28, 11:40",
    text: "Pages 40 to 47 look right after the re-rip.",
  },
  {
    name: "Hokuto Offset",
    when: "Nov 27, 18:15",
    text: "Proof 3 uploaded with the corrected spot colour.",
  },
]

function ProofSheet() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="secondary" />}>View proof</SheetTrigger>
      <PreviewSheetContent>
        <SheetHeader>
          <SheetTitle>Proof 3, Autumn catalogue</SheetTitle>
          <SheetDescription>Approved by Ren Okada on November 28.</SheetDescription>
        </SheetHeader>
        <SheetBody className="gap-6 pb-6">
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2.5 text-sm">
            {proofDetails.map(([term, value]) => (
              <div key={term} className="contents">
                <dt className="text-muted-foreground">{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <section aria-labelledby="proof-comments" className="flex flex-col gap-3 border-t pt-5">
            <h3 id="proof-comments" className="text-sm font-medium">
              Comments
            </h3>
            <ul className="flex flex-col gap-4">
              {proofComments.map((comment) => (
                <li key={comment.when} className="flex gap-3">
                  <Avatar size="sm" aria-hidden>
                    {comment.name === "Hokuto Offset" ? (
                      <AvatarImage src="avatars/hokuto-offset.svg" alt="" />
                    ) : null}
                    <AvatarFallback>{initials(comment.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="text-[0.8125rem]">
                      <span className="font-medium">{comment.name}</span>{" "}
                      <span className="text-muted-foreground">{comment.when}</span>
                    </p>
                    <p className="text-sm text-pretty text-muted-foreground">{comment.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Close</SheetClose>
          <Button>
            <DownloadIcon aria-hidden />
            Download PDF
          </Button>
        </SheetFooter>
      </PreviewSheetContent>
    </Sheet>
  )
}

function PrintRunCard() {
  const progress = 68
  return (
    <Card>
      <CardHeader>
        <CardTitle>Autumn catalogue</CardTitle>
        <CardDescription>Offset print, 96 pages</CardDescription>
        <CardAction>
          <Badge variant="success">On press</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <dl className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <dt className="text-[0.8125rem] text-muted-foreground">Copies</dt>
            <dd className="text-2xl leading-none font-medium tabular-nums">2,400</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-[0.8125rem] text-muted-foreground">Paper</dt>
            <dd className="text-2xl leading-none font-medium">Munken</dd>
          </div>
        </dl>
        <Progress value={progress}>
          <ProgressLabel className="text-[0.8125rem]">Sheets printed</ProgressLabel>
          <ProgressValue className="text-[0.8125rem]" />
        </Progress>
        <ul className="flex flex-col gap-2.5 text-sm">
          <li className="flex items-center gap-2.5 text-muted-foreground">
            <CalendarIcon aria-hidden className="size-4" />
            Ships December 14
          </li>
          <li className="flex items-center gap-2.5 text-muted-foreground">
            <FileTextIcon aria-hidden className="size-4" />
            Proof 3 approved by Ren Okada
          </li>
        </ul>
      </CardContent>
      <CardFooter className="border-t">
        <ProofSheet />
        <CancelRunDialog />
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Download proof 3"
                className="ms-auto text-muted-foreground"
              />
            }
          >
            <DownloadIcon aria-hidden />
          </TooltipTrigger>
          <PreviewTooltipContent>Download proof 3</PreviewTooltipContent>
        </Tooltip>
      </CardFooter>
    </Card>
  )
}

const papers = [
  { value: "munken", label: "Munken Pure" },
  { value: "arena", label: "Arena Natural" },
  { value: "gmund", label: "Gmund Bier" },
]

const runs = [
  { value: "spring", label: "Spring lookbook" },
  { value: "autumn", label: "Autumn catalogue" },
  { value: "atlas", label: "Coastal atlas" },
]

function PriceBreaks() {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={150}
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Price breaks"
            className="-my-2 size-6 text-muted-foreground"
          />
        }
      >
        <InfoIcon aria-hidden />
      </PopoverTrigger>
      <PreviewPopoverContent side="top" className="w-64">
        <PopoverHeader>
          <PopoverTitle>Price breaks</PopoverTitle>
          <PopoverDescription>
            Each copy costs less at 500, 1,000 and 2,500 copies. At 1,200 copies this run is $2.14 a
            copy.
          </PopoverDescription>
        </PopoverHeader>
      </PreviewPopoverContent>
    </Popover>
  )
}

function orderProof() {
  const id = toast.add({
    type: "success",
    title: "Proof ordered",
    description: "Ren Okada gets proof 4 of the Autumn catalogue by Thursday.",
    actionProps: {
      children: "Undo",
      onClick: () => {
        toast.close(id)
        toast.add({
          title: "Proof order cancelled",
          description: "Nothing was sent to Hokuto Offset.",
        })
      },
    },
  })
}

function ReprintCard() {
  return (
    <Card id="context-reprint" className="scroll-mt-6 lg:col-span-2">
      <CardHeader>
        <CardTitle>Order a reprint</CardTitle>
        <CardDescription>Same files, new run. Proofs go to Ren Okada for approval.</CardDescription>
      </CardHeader>
      <CardContent
        render={<form />}
        className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault()
          orderProof()
        }}
      >
        <div className="flex flex-col gap-5">
          <Field>
            <Select items={runs} defaultValue="autumn">
              <SelectLabel>Run</SelectLabel>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <PreviewSelectContent>
                {runs.map((run) => (
                  <SelectItem key={run.value} value={run.value}>
                    {run.label}
                  </SelectItem>
                ))}
              </PreviewSelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
            <Field>
              <Select items={papers} defaultValue="munken">
                <SelectLabel>Paper</SelectLabel>
                <SelectTrigger>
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
            <Field>
              <div className="flex items-center gap-1">
                <FieldLabel>Copies</FieldLabel>
                <PriceBreaks />
              </div>
              <Input defaultValue="1,200" inputMode="numeric" autoComplete="off" />
            </Field>
          </div>
          <Field>
            <FieldLabel>Note to the printer</FieldLabel>
            <Textarea defaultValue="Match the cover colour to proof 3, not the first run." />
          </Field>
        </div>
        <div className="flex flex-col gap-5">
          <Field>
            <Fieldset render={<RadioGroup defaultValue="standard" />}>
              <FieldsetLegend>Turnaround</FieldsetLegend>
              <FieldItem>
                <RadioGroupItem value="standard" />
                <FieldContent>
                  <FieldLabel>Standard</FieldLabel>
                  <FieldDescription>Ships in 10 working days.</FieldDescription>
                </FieldContent>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="rush" />
                <FieldContent>
                  <FieldLabel>Rush</FieldLabel>
                  <FieldDescription>Ships in 4 working days, 30% surcharge.</FieldDescription>
                </FieldContent>
              </FieldItem>
            </Fieldset>
          </Field>
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <FieldLabel>Keep the spot UV cover</FieldLabel>
          </Field>
          <Field orientation="horizontal" className="justify-between border-t pt-5">
            <FieldContent>
              <FieldLabel>Email me at each stage</FieldLabel>
              <FieldDescription>Proof ready, on press and shipped.</FieldDescription>
            </FieldContent>
            <Switch defaultChecked />
          </Field>
        </div>
        <div className="flex justify-end gap-2 border-t pt-5 sm:col-span-2">
          <Button type="button" variant="outline">
            Save draft
          </Button>
          <Button type="submit">Order proof</Button>
        </div>
      </CardContent>
    </Card>
  )
}

const alerts: Record<string, Array<[string, string, boolean]>> = {
  email: [
    ["Proof uploaded", "When a printer sends a new proof.", true],
    ["Comment mentions", "When someone mentions you on a proof.", true],
    ["Run delayed", "When a press slot moves.", false],
    ["Weekly digest", "Every Monday at 9:00.", false],
  ],
  app: [
    ["Proof uploaded", "A badge on the run until you open it.", true],
    ["Comment mentions", "A notice in the corner of the studio.", true],
    ["Run delayed", "A banner on the production card.", true],
  ],
}

function NotificationsCard() {
  return (
    <Card id="context-alerts" className="scroll-mt-6 gap-0 pb-0">
      <Tabs defaultValue="email" className="gap-0">
        <CardHeader>
          <CardTitle>Studio alerts</CardTitle>
          <CardDescription>They apply as soon as you switch them.</CardDescription>
        </CardHeader>
        <CardContent className="pt-4 pb-4">
          <TabsList aria-label="Where alerts go" className="w-full *:flex-1">
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="app">In the studio</TabsTrigger>
          </TabsList>
        </CardContent>
        {Object.entries(alerts).map(([channel, rows]) => (
          <TabsContent key={channel} value={channel} className="flex flex-col border-t">
            {rows.map(([label, description, on]) => (
              <Field
                key={label}
                orientation="horizontal"
                className="justify-between gap-6 border-b px-6 py-4 last:border-b-0"
              >
                <FieldContent>
                  <FieldLabel>{label}</FieldLabel>
                  <FieldDescription>{description}</FieldDescription>
                </FieldContent>
                <Switch defaultChecked={on} />
              </Field>
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </Card>
  )
}

const checks = [
  {
    value: "colour",
    label: "Colour",
    status: ["success", "Passed"],
    detail:
      "Every image is CMYK or the Pantone 7621 C spot. Total ink stays under 300% on all 96 pages.",
  },
  {
    value: "bleed",
    label: "Bleed and trim",
    status: ["warning", "2 pages"],
    detail:
      "The photographs on pages 12 and 13 stop at the trim. Extend them 3 mm into the bleed, or a white hairline may show after cutting.",
  },
  {
    value: "fonts",
    label: "Fonts",
    status: ["success", "Embedded"],
    detail: "Fraunces, Instrument Sans and JetBrains Mono are embedded in full.",
  },
  {
    value: "resolution",
    label: "Image resolution",
    status: ["warning", "1 image"],
    detail:
      "The coastline map on page 40 is 180 ppi at its printed size. Hokuto Offset prints best from 300 ppi.",
  },
] as const

function PreflightCard() {
  return (
    <Card id="context-preflight" className="scroll-mt-6">
      <CardHeader>
        <CardTitle>Preflight, proof 4</CardTitle>
        <CardDescription>96 pages checked at 9:42 this morning.</CardDescription>
        <CardAction>
          <Badge variant="warning">2 warnings</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Accordion defaultValue={["bleed"]} className="border-y">
          {checks.map((check) => (
            <AccordionItem key={check.value} value={check.value}>
              <AccordionTrigger>
                <span className="flex flex-1 items-center justify-between gap-3">
                  {check.label}
                  <Badge variant={check.status[0]}>{check.status[1]}</Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent>{check.detail}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="outline">Download report</Button>
        <Button>Re-check</Button>
      </CardFooter>
    </Card>
  )
}

const stocks = [
  { name: "Arena Natural", weight: 90, finish: "Uncoated" },
  { name: "Freelife Vellum", weight: 100, finish: "Recycled" },
  { name: "Magno Satin", weight: 115, finish: "Coated" },
  { name: "Munken Pure", weight: 120, finish: "Uncoated" },
  { name: "Gmund Bier", weight: 140, finish: "Recycled" },
  { name: "Olin Rough", weight: 150, finish: "Uncoated" },
  { name: "Magno Gloss", weight: 170, finish: "Coated" },
  { name: "Arena Rough", weight: 240, finish: "Uncoated" },
  { name: "Materica Kraft", weight: 300, finish: "Recycled" },
]

function PaperFinderCard() {
  const [weights, setWeights] = useState<readonly number[]>([90, 170])
  const [finishes, setFinishes] = useState(["Uncoated", "Recycled"])
  const [low = 0, high = 0] = weights
  const matches = stocks.filter(
    (stock) => stock.weight >= low && stock.weight <= high && finishes.includes(stock.finish),
  )
  const [sorted, sortBy] = useSorted(matches, { key: "weight", direction: "ascending" })
  return (
    <Card id="context-papers" className="scroll-mt-6 gap-4 pb-0">
      <CardHeader>
        <CardTitle>Find a paper</CardTitle>
        <CardDescription>Stocks Hokuto Offset keeps in the press room.</CardDescription>
        <CardAction>
          <Badge variant="secondary" className="tabular-nums">
            {matches.length} {matches.length === 1 ? "paper" : "papers"}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 pt-2">
        <div className="flex flex-col gap-2">
          <span id="paper-finish" className="text-sm leading-snug font-medium">
            Finish
          </span>
          <ToggleGroup
            multiple
            variant="outline"
            size="sm"
            value={finishes}
            onValueChange={setFinishes}
            aria-labelledby="paper-finish"
            className="w-full *:flex-1"
          >
            {["Uncoated", "Coated", "Recycled"].map((finish) => (
              <ToggleGroupItem key={finish} value={finish}>
                {finish}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <Slider
          value={weights}
          onValueChange={(value) => setWeights(value as number[])}
          min={60}
          max={300}
          step={10}
          largeStep={50}
          minStepsBetweenValues={1}
          thumbLabels={["Lightest", "Heaviest"]}
        >
          <SliderLabel>Weight</SliderLabel>
          <SliderValue>{(values) => `${values.join(" to ")} gsm`}</SliderValue>
        </Slider>
      </CardContent>
      <Table aria-label="Matching papers" className="border-t">
        <TableHeader>
          <TableRow>
            <TableHead {...sortBy("name")}>Stock</TableHead>
            <TableHead className="text-end" {...sortBy("weight")}>
              Weight
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((stock) => (
            <TableRow key={`${stock.name}-${stock.weight}`}>
              <TableCell className="py-1.5">
                <span className="flex flex-col">
                  <span className="font-medium">{stock.name}</span>
                  <span className="text-[0.8125rem] text-muted-foreground">{stock.finish}</span>
                </span>
              </TableCell>
              <TableCell className="text-end text-muted-foreground tabular-nums">
                {stock.weight} gsm
              </TableCell>
            </TableRow>
          ))}
          {matches.length === 0 ? (
            <TableRow>
              <TableCell colSpan={2} className="whitespace-normal text-muted-foreground">
                No stock matches. Hokuto Offset can order one in.
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>
    </Card>
  )
}

const signOff = [
  { name: "Ren Okada", role: "Editor", status: ["success", "Approved"] },
  { name: "Hokuto Offset", role: "Print shop", status: ["warning", "Changes asked"], logo: true },
  { name: "Ana Ferreira", role: "Editor", status: ["secondary", "Waiting"] },
  { name: "Mika Tanaka", role: "Owner", status: ["secondary", "Waiting"] },
] as const

function SignOffCard() {
  const [loading, reload] = useLoading()
  return (
    <Card id="context-sign-off" className="scroll-mt-6 gap-4">
      <CardHeader>
        <CardTitle>Sign-off, proof 4</CardTitle>
        <CardDescription>Everyone approves before it goes to press.</CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Refresh sign-off"
            disabled={loading}
            onClick={reload}
            className="text-muted-foreground"
          >
            <RotateCwIcon aria-hidden />
          </Button>
        </CardAction>
      </CardHeader>
      <ul aria-label="Approvers" aria-busy={loading} className="flex flex-col border-y">
        {loading
          ? signOff.map((person) => (
              <li
                key={person.name}
                className="flex items-center gap-3 border-b px-6 py-3 last:border-b-0"
              >
                <SkeletonAvatar />
                <span className="flex min-w-0 flex-1 flex-col">
                  <SkeletonText lines={1} className="w-28" />
                  <SkeletonText lines={1} className="w-16 text-[0.8125rem]" />
                </span>
                <Skeleton className="h-5.5 w-16" />
              </li>
            ))
          : signOff.map((person) => (
              <li
                key={person.name}
                className="flex items-center gap-3 border-b px-6 py-3 last:border-b-0"
              >
                <Avatar aria-hidden>
                  {"logo" in person ? <AvatarImage src="avatars/hokuto-offset.svg" alt="" /> : null}
                  <AvatarFallback>{initials(person.name)}</AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{person.name}</span>
                  <span className="truncate text-[0.8125rem] text-muted-foreground">
                    {person.role}
                  </span>
                </span>
                <Badge variant={person.status[0]}>{person.status[1]}</Badge>
              </li>
            ))}
      </ul>
      <CardFooter className="justify-between gap-3">
        <p className="text-[0.8125rem] text-muted-foreground tabular-nums">1 of 4 signed off</p>
        <Button variant="outline" size="sm">
          Send a reminder
        </Button>
      </CardFooter>
    </Card>
  )
}

export function InContextSection() {
  return (
    <section aria-labelledby="in-context">
      <SectionHeading id="in-context" eyebrow="In context" title="One system, every surface">
        A studio's screens, built only from tokens and Hokusai components. Open a member's actions,
        the proof, the price breaks or the cancel action, switch the alert tabs, read the preflight
        checks, narrow the papers, refresh the sign-off, and order a proof to see the toast.
      </SectionHeading>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <SignInCard />
        <TeamCard />
        <PrintRunCard />
        <ReprintCard />
        <NotificationsCard />
        <PreflightCard />
        <PaperFinderCard />
        <SignOffCard />
      </div>
    </section>
  )
}
