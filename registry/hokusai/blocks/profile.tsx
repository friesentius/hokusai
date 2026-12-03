import { MailIcon, MapPinIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { ActivityFeed } from "@/components/blocks/activity-feed"
import { AppShell } from "@/components/blocks/app-shell"
import { Artwork } from "@/components/blocks/artwork"
import { DescriptionList } from "@/components/blocks/description-list"
import { initials, people } from "@/components/blocks/sample-data"

/** A person's page: a banner, the avatar overlapping it, facts, actions and tabs. */
export function ProfilePage() {
  const person = people[1]!
  return (
    <AppShell active="settings" trail={["Settings", "Team", person.name]}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <Card className="gap-0 overflow-hidden pt-0">
          <div className="h-28 sm:h-36">
            <Artwork seed={2} />
          </div>
          <CardContent className="flex flex-col gap-4 pt-0 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
              <Avatar
                size="lg"
                className="-mt-10 size-20 border-4 border-card text-xl sm:-mt-12 sm:size-24"
              >
                <AvatarFallback>{initials(person.name)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-1 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="type-heading text-2xl">{person.name}</h1>
                  <Badge variant="outline">{person.role}</Badge>
                </div>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span>{person.title}</span>
                  <span className="flex items-center gap-1.5">
                    <MapPinIcon aria-hidden className="size-3.5" />
                    Yokohama
                  </span>
                  <span>{person.lastActive}</span>
                </p>
              </div>
            </div>
            <div className="flex gap-2 pb-1">
              <Button variant="outline">
                <MailIcon aria-hidden />
                Message
              </Button>
              <Button>Assign run</Button>
            </div>
          </CardContent>
          <div className="mt-6 grid grid-cols-3 border-t">
            {[
              ["Runs this year", "48"],
              ["On time", "96%"],
              ["Proofs approved", "131"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col gap-0.5 border-e px-4 py-4 last:border-e-0 sm:px-6"
              >
                <span className="type-heading text-xl tabular-nums">{value}</span>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </Card>
        <Tabs defaultValue="about">
          <TabsList variant="line" aria-label={`${person.name} sections`}>
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
          <TabsContent value="about" className="pt-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <Card>
                <CardHeader>
                  {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
                  <CardTitle render={<h2 />}>About</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 text-[0.9375rem] text-pretty">
                  <p>
                    Ren runs production at Tidewater: scheduling the presses, ordering paper and
                    getting every run out on its date. Before Tidewater he ran the night shift at
                    Hokuto Offset for six years.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
                  <CardTitle render={<h2 />}>Contact</CardTitle>
                </CardHeader>
                <CardContent>
                  <DescriptionList
                    columns={2}
                    items={[
                      { term: "Email", value: person.email, wide: true },
                      { term: "Phone", value: "+81 45 201 7783", wide: true },
                      { term: "Shift", value: "07:00 to 16:00" },
                      { term: "Joined", value: "March 2021" },
                    ]}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value="activity" className="pt-6">
            <ActivityFeed />
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  )
}
