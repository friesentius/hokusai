import * as React from "react"
import { MailIcon, MoreHorizontalIcon, UserPlusIcon, UsersIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

import { initials, me, people, type Person } from "@/components/blocks/sample-data"

const roles = [
  { value: "Admin", label: "Admin" },
  { value: "Editor", label: "Editor" },
  { value: "Viewer", label: "Viewer" },
]

const pending = [
  { email: "kaito@tidewater.press", role: "Editor", sent: "Sent 2 days ago" },
  { email: "noa.fujita@gmail.com", role: "Viewer", sent: "Expired yesterday" },
]

function InviteDialog() {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <UserPlusIcon aria-hidden />
        Invite
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite people to Tidewater Press</DialogTitle>
          <DialogDescription>
            They get an email with a link that works for 7 days.
          </DialogDescription>
        </DialogHeader>
        <form
          id="invite"
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            setOpen(false)
            toast.add({ type: "success", title: "2 invites sent" })
          }}
        >
          <Field>
            <FieldLabel>Email addresses</FieldLabel>
            <Textarea defaultValue={"kaito@tidewater.press\nnoa.fujita@gmail.com"} />
            <FieldDescription>One per line, or separated by commas.</FieldDescription>
          </Field>
          <Field>
            <Select items={roles} defaultValue="Editor">
              <SelectLabel>Role</SelectLabel>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="submit" form="invite">
            Send invites
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function MemberRow({ person }: { person: Person }) {
  const owner = person.role === "Owner"
  return (
    <li className="flex flex-wrap items-center gap-3 border-b px-6 py-3.5 last:border-b-0 sm:flex-nowrap sm:gap-4">
      <Avatar>
        <AvatarFallback>{initials(person.name)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-sm font-medium">
          {person.name}
          {person.id === me.id ? (
            <span className="font-normal text-muted-foreground"> (you)</span>
          ) : null}
        </p>
        <p className="truncate text-[0.8125rem] text-muted-foreground">{person.email}</p>
      </div>
      {owner ? (
        <span className="w-24 px-3 text-sm text-muted-foreground sm:w-32">Owner</span>
      ) : (
        <Select items={roles} defaultValue={person.role}>
          <SelectTrigger size="sm" className="w-24 sm:w-32" aria-label={`Role for ${person.name}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {roles.map((role) => (
              <SelectItem key={role.value} value={role.value}>
                {role.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <Menu>
        <MenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${person.name}`}
              disabled={owner}
            />
          }
        >
          <MoreHorizontalIcon aria-hidden />
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem>View profile</MenuItem>
          <MenuItem>Transfer ownership</MenuItem>
          <MenuSeparator />
          <MenuItem variant="destructive">Remove from studio</MenuItem>
        </MenuContent>
      </Menu>
    </li>
  )
}

/** Members with their roles, pending invites with resend and revoke, seats used, and invite. */
export function TeamMembers() {
  return (
    <Card>
      <CardHeader>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
        <CardTitle render={<h2 />}>Team</CardTitle>
        <CardDescription>People who can see and work on Tidewater Press runs.</CardDescription>
        <CardAction>
          <InviteDialog />
        </CardAction>
      </CardHeader>
      <CardContent>
        <Progress value={people.length + pending.length} max={10}>
          <ProgressLabel className="text-[0.8125rem] font-normal text-muted-foreground">
            Seats on the Studio plan
          </ProgressLabel>
          <ProgressValue>{(_, value) => `${value} of 10 used`}</ProgressValue>
        </Progress>
      </CardContent>
      <Tabs defaultValue="members" className="gap-0">
        <TabsList variant="line" aria-label="Team" className="px-6">
          <TabsTrigger value="members">
            <UsersIcon aria-hidden />
            Members {people.length}
          </TabsTrigger>
          <TabsTrigger value="pending">Pending {pending.length}</TabsTrigger>
        </TabsList>
        <TabsContent value="members">
          <ul className="-mb-6">
            {people.map((person) => (
              <MemberRow key={person.id} person={person} />
            ))}
          </ul>
        </TabsContent>
        <TabsContent value="pending">
          <ul className="-mb-6">
            {pending.map((invite) => (
              <li
                key={invite.email}
                className="flex flex-wrap items-center gap-3 border-b px-6 py-3.5 last:border-b-0"
              >
                <span className="flex size-9 items-center justify-center rounded-avatar border border-dashed border-control text-muted-foreground">
                  <MailIcon aria-hidden className="size-4" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate text-sm font-medium">{invite.email}</p>
                  <p
                    className={cn(
                      "text-[0.8125rem]",
                      invite.sent.startsWith("Expired")
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {invite.role} · {invite.sent}
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Resend
                </Button>
                <Button variant="ghost" size="sm">
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>
    </Card>
  )
}

/** The members card in a settings page's column. */
export function TeamMembersExample() {
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8">
      <TeamMembers />
    </div>
  )
}
