import { useState, type ReactElement } from "react"
import { Progress } from "@base-ui/react/progress"
import { CalendarIcon, FileTextIcon, MailIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

import { Field, Pill, PreviewDialogContent, SectionHeading, Surface } from "./kit.tsx"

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
        <Field label="Email" htmlFor="signin-email">
          <Input
            id="signin-email"
            type="email"
            defaultValue="mika@tidewater.press"
            autoComplete="off"
          />
        </Field>
        <Field label="Password" htmlFor="signin-password">
          <Input
            id="signin-password"
            type="password"
            defaultValue="hokusai-wave"
            autoComplete="off"
          />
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
          <Field label="Email address" htmlFor="invite-email" hint="Use their work address.">
            <Input
              id="invite-email"
              type="email"
              placeholder="name@studio.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="off"
            />
          </Field>
          <Field label="Personal note" htmlFor="invite-note">
            <Input id="invite-note" placeholder="Optional" autoComplete="off" />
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

function TeamCard() {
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
            className="flex items-center gap-3 border-b px-6 py-3 last:border-b-0"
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
            <span className="text-[0.8125rem] text-muted-foreground">{member.role}</span>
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
      </div>
    </Surface>
  )
}

export function InContextSection() {
  return (
    <section aria-labelledby="in-context">
      <SectionHeading id="in-context" eyebrow="In context" title="One system, every surface">
        A sign-in form, a team list and a production card, built only from tokens and the Hokusai
        Button, Input and Dialog. Open the invite or the cancel action to see the dialog.
      </SectionHeading>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <SignInCard />
        <TeamCard />
        <PrintRunCard />
      </div>
    </section>
  )
}
