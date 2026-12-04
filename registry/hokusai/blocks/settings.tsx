"use client"

import * as React from "react"
import { BellIcon, CameraIcon, KeyRoundIcon, PaletteIcon, ShieldIcon, UserIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { AppShell } from "@/components/blocks/app-shell"
import { PageHeader } from "@/components/blocks/page-header"
import { SaveBar } from "@/components/blocks/save-bar"
import { initials, me } from "@/components/blocks/sample-data"

const settingsSections = [
  { id: "profile", label: "Profile", icon: UserIcon },
  { id: "appearance", label: "Appearance", icon: PaletteIcon },
  { id: "notifications", label: "Notifications", icon: BellIcon },
  { id: "security", label: "Security", icon: ShieldIcon },
]

/** One setting on a row: label and hint at the start, the control at the end. */
export function SettingRow({
  label,
  description,
  children,
}: {
  label: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <Field
      orientation="horizontal"
      className="items-center justify-between gap-6 border-b py-4 first:pt-0 last:border-b-0 last:pb-0"
    >
      <FieldContent>
        <FieldLabel>{label}</FieldLabel>
        {description ? <FieldDescription>{description}</FieldDescription> : null}
      </FieldContent>
      {children}
    </Field>
  )
}

/** Switches and the theme save the moment they change, so they confirm with a toast. */
const saved = (what: string) => toast.add({ title: `${what} saved` })

/**
 * Settings split into sections: a nav of sections beside the content from the large
 * breakpoint, a scrolling row of them above it on narrow screens. Switches and the theme save
 * at once with a toast; fields wait for the save bar.
 */
export function SettingsPage() {
  const [section, setSection] = React.useState("profile")
  const [dirty, setDirty] = React.useState(true)
  const [formKey, setFormKey] = React.useState(0)
  const [theme, setTheme] = React.useState("system")
  return (
    <AppShell active="settings" trail={["Account", "Settings"]}>
      <PageHeader
        title="Settings"
        description="Your profile, how Tidewater reaches you, and how it looks."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <nav
          aria-label="Settings sections"
          className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0"
        >
          <ul className="flex gap-1 lg:sticky lg:top-20 lg:flex-col">
            {settingsSections.map((item) => (
              <li key={item.id} className="shrink-0">
                <a
                  href={`#${item.id}`}
                  aria-current={section === item.id ? "true" : undefined}
                  onClick={() => setSection(item.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground focus-ring outline-none",
                    "transition-colors duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
                    "aria-[current=true]:bg-accent aria-[current=true]:font-medium aria-[current=true]:text-accent-foreground",
                  )}
                >
                  <item.icon aria-hidden className="size-4" />
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-col gap-6">
          <form
            key={formKey}
            className="flex flex-col gap-6"
            onChange={() => setDirty(true)}
            onSubmit={(event) => event.preventDefault()}
          >
            <Card id="profile">
              <CardHeader>
                {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
                <CardTitle render={<h2 />}>Profile</CardTitle>
                <CardDescription>
                  How you appear to your team and to clients on proofs.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <Avatar size="lg">
                    <AvatarFallback>{initials(me.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm">
                      <CameraIcon aria-hidden />
                      Change photo
                    </Button>
                    <Button type="button" variant="ghost" size="sm">
                      Remove
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field>
                    <FieldLabel>Full name</FieldLabel>
                    <Input defaultValue={me.name} />
                  </Field>
                  <Field>
                    <FieldLabel>Job title</FieldLabel>
                    <Input defaultValue="Studio lead" />
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel>Email</FieldLabel>
                    <Input type="email" defaultValue={me.email} />
                    <FieldDescription>
                      We send a link to confirm a new address before it changes.
                    </FieldDescription>
                  </Field>
                </div>
              </CardContent>
            </Card>
            <Card id="appearance">
              <CardHeader>
                {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
                <CardTitle render={<h2 />}>Appearance</CardTitle>
                <CardDescription>Only on this device.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <SettingRow label="Theme">
                  <ToggleGroup
                    value={[theme]}
                    onValueChange={(next) => {
                      if (!next[0]) return
                      setTheme(next[0])
                      saved("Theme")
                    }}
                    aria-label="Theme"
                  >
                    <ToggleGroupItem value="light">Light</ToggleGroupItem>
                    <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
                    <ToggleGroupItem value="system">System</ToggleGroupItem>
                  </ToggleGroup>
                </SettingRow>
                <Field className="max-w-xs">
                  <Select
                    items={[
                      { value: "tokyo", label: "Tokyo (GMT+9)" },
                      { value: "london", label: "London (GMT+0)" },
                      { value: "newyork", label: "New York (GMT-5)" },
                    ]}
                    defaultValue="tokyo"
                    onValueChange={() => setDirty(true)}
                  >
                    <SelectLabel>Time zone</SelectLabel>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tokyo">Tokyo (GMT+9)</SelectItem>
                      <SelectItem value="london">London (GMT+0)</SelectItem>
                      <SelectItem value="newyork">New York (GMT-5)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </CardContent>
            </Card>
          </form>
          <Card id="notifications">
            <CardHeader>
              {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
              <CardTitle render={<h2 />}>Notifications</CardTitle>
              <CardDescription>These take effect as soon as you switch them.</CardDescription>
            </CardHeader>
            <CardContent>
              <SettingRow
                label="Proof decisions"
                description="When a client approves or asks for changes."
              >
                <Switch defaultChecked onCheckedChange={() => saved("Notification setting")} />
              </SettingRow>
              <SettingRow label="Mentions" description="When someone mentions you in a comment.">
                <Switch defaultChecked onCheckedChange={() => saved("Notification setting")} />
              </SettingRow>
              <SettingRow
                label="Daily summary"
                description="One email at 8:00 with the day's runs."
              >
                <Switch onCheckedChange={() => saved("Notification setting")} />
              </SettingRow>
            </CardContent>
          </Card>
          <Card id="security">
            <CardHeader>
              {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
              <CardTitle render={<h2 />}>Security</CardTitle>
            </CardHeader>
            <CardContent>
              <SettingRow
                label="Two-step verification"
                description="A code from your authenticator app at sign in."
              >
                <Badge variant="success">On</Badge>
              </SettingRow>
              <SettingRow label="Password" description="Last changed 4 months ago.">
                <Button type="button" variant="outline" size="sm">
                  <KeyRoundIcon aria-hidden />
                  Change
                </Button>
              </SettingRow>
            </CardContent>
          </Card>
          <SaveBar
            open={dirty}
            onDiscard={() => {
              setDirty(false)
              setFormKey((key) => key + 1)
            }}
            onSave={() => {
              setDirty(false)
              saved("Settings")
            }}
          />
        </div>
      </div>
    </AppShell>
  )
}
