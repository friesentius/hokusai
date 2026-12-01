import { useState, type ReactElement } from "react"
import { Progress } from "@base-ui/react/progress"
import {
  CalendarIcon,
  DownloadIcon,
  FileTextIcon,
  InfoIcon,
  MailIcon,
  MoreHorizontalIcon,
  PlusIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"

import {
  Pill,
  PreviewDialogContent,
  PreviewMenuContent,
  PreviewMenuSubContent,
  PreviewPopoverContent,
  PreviewSelectContent,
  PreviewTooltipContent,
  SectionHeading,
  Surface,
} from "./kit.tsx"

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
    <Surface className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-1.5">
        <h3 className="type-heading text-xl leading-tight">Welcome back</h3>
        <p className="text-sm text-muted-foreground">Sign in to manage your print runs.</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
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
      </form>
      <p className="text-center text-sm text-muted-foreground">
        New to Tidewater?{" "}
        <Button variant="link" className="text-sm">
          Create an account
        </Button>
      </p>
    </Surface>
  )
}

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
        <MenuItem variant="destructive" disabled={owner}>
          Remove from studio
        </MenuItem>
      </PreviewMenuContent>
    </Menu>
  )
}

function TeamCard() {
  const [memberRoles, setMemberRoles] = useState<Record<string, string>>(() =>
    Object.fromEntries(team.map((member) => [member.email, member.role])),
  )
  return (
    <Surface className="flex flex-col">
      <div className="flex flex-col gap-1.5 p-6 pb-4">
        <h3 className="type-heading text-xl leading-tight">Studio team</h3>
        <p className="text-sm text-muted-foreground">4 members and 2 pending invites</p>
      </div>
      <ul className="flex flex-col border-y">
        {team.map((member) => (
          <li
            key={member.email}
            className="flex items-center gap-3 border-b py-3 ps-6 pe-4 last:border-b-0"
          >
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-secondary text-[0.8125rem] font-medium text-secondary-foreground"
            >
              {initials(member.name)}
            </span>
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
      <div className="flex items-center justify-between gap-3 px-6 py-4">
        <p className="text-[0.8125rem] text-muted-foreground">Billed yearly</p>
        <InviteDialog />
      </div>
    </Surface>
  )
}

export function CancelRunDialog({
  trigger = <Button variant="ghost" className="text-destructive hover:text-destructive" />,
}: {
  trigger?: ReactElement
}) {
  return (
    <Dialog>
      <DialogTrigger render={trigger}>Cancel run</DialogTrigger>
      <PreviewDialogContent>
        <DialogHeader>
          <DialogTitle>Cancel the Autumn catalogue run?</DialogTitle>
          <DialogDescription>
            The press slot on December 2 is released and the 2,400 copies are not printed. Proofs
            and files stay in the project.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Keep run</DialogClose>
          <DialogClose render={<Button variant="destructive" />}>Cancel run</DialogClose>
        </DialogFooter>
      </PreviewDialogContent>
    </Dialog>
  )
}

function PrintRunCard() {
  const progress = 68
  return (
    <Surface className="flex flex-col gap-6 p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <h3 className="type-heading text-xl leading-tight">Autumn catalogue</h3>
          <p className="text-sm text-muted-foreground">Offset print, 96 pages</p>
        </div>
        <Pill tone="success">On press</Pill>
      </div>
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
      <Progress.Root value={progress} className="grid grid-cols-2 gap-y-2">
        <Progress.Label className="text-[0.8125rem] font-medium">Sheets printed</Progress.Label>
        <Progress.Value className="text-right text-[0.8125rem] text-muted-foreground tabular-nums" />
        <Progress.Track className="col-span-2 h-2 overflow-hidden rounded-pill bg-muted">
          <Progress.Indicator className="rounded-pill bg-primary transition-[width] duration-slow ease-standard" />
        </Progress.Track>
      </Progress.Root>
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
      <div className="mt-auto flex gap-2 border-t pt-5">
        <Button variant="secondary">View proof</Button>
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
      </div>
    </Surface>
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
    <Surface id="context-reprint" className="flex scroll-mt-6 flex-col lg:col-span-2">
      <div className="flex flex-col gap-1.5 p-6 pb-0">
        <h3 className="type-heading text-xl leading-tight">Order a reprint</h3>
        <p className="text-sm text-muted-foreground">
          Same files, new run. Proofs go to Ren Okada for approval.
        </p>
      </div>
      <form
        className="grid grid-cols-1 gap-x-8 gap-y-5 p-6 sm:grid-cols-2"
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
      </form>
    </Surface>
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
    <Surface id="context-alerts" className="flex scroll-mt-6 flex-col">
      <Tabs defaultValue="email" className="gap-0">
        <div className="flex flex-col gap-4 p-6 pb-4">
          <div className="flex flex-col gap-1.5">
            <h3 className="type-heading text-xl leading-tight">Studio alerts</h3>
            <p className="text-sm text-muted-foreground">They apply as soon as you switch them.</p>
          </div>
          <TabsList aria-label="Where alerts go" className="w-full *:flex-1">
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="app">In the studio</TabsTrigger>
          </TabsList>
        </div>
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
    </Surface>
  )
}

export function InContextSection() {
  return (
    <section aria-labelledby="in-context">
      <SectionHeading id="in-context" eyebrow="In context" title="One system, every surface">
        A sign-in form, a team list, a production card, a reprint order and alert settings, built
        only from tokens and Hokusai components. Open a member's actions, the price breaks or the
        cancel action, switch the alert tabs, and order a proof to see the toast.
      </SectionHeading>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <SignInCard />
        <TeamCard />
        <PrintRunCard />
        <ReprintCard />
        <NotificationsCard />
      </div>
    </section>
  )
}
