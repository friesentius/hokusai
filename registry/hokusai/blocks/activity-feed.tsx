import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import { initials } from "@/components/blocks/sample-data"

export const activity = [
  {
    id: "a1",
    who: "Ren Okada",
    what: "approved proof 3 of",
    target: "Coastal atlas",
    when: "12 min ago",
    day: "Today",
  },
  {
    id: "a2",
    who: "Sol Bianchi",
    what: "started printing",
    target: "Tea packaging sleeves",
    when: "1 hr ago",
    day: "Today",
  },
  {
    id: "a3",
    who: "Hana Ishikawa",
    what: "left a comment on",
    target: "Autumn catalogue",
    when: "2 hr ago",
    day: "Today",
    quote: "The orange on page 12 reads a touch warm. Can we pull it back 5%?",
  },
  {
    id: "a4",
    who: "Ana Ferreira",
    what: "uploaded 4 files to",
    target: "Annual report 2026",
    when: "Yesterday, 17:20",
    day: "Yesterday",
  },
  {
    id: "a5",
    who: "Jun Mori",
    what: "sent the quote for",
    target: "Spring lookbook",
    when: "Yesterday, 11:05",
    day: "Yesterday",
  },
]

/** Who did what, latest first, grouped by day. Quotes from comments show under their line. */
export function ActivityFeed({ limit }: { limit?: number }) {
  const items = limit ? activity.slice(0, limit) : activity
  const groups = [...new Set(items.map((item) => item.day))]
  return (
    <div className="flex flex-col gap-5">
      {groups.map((day) => (
        <section key={day} aria-label={day} className="flex flex-col gap-4">
          <h3 className="text-xs font-medium text-muted-foreground">{day}</h3>
          <ul className="flex flex-col gap-4">
            {items
              .filter((item) => item.day === day)
              .map((item) => (
                <li key={item.id} className="flex gap-3">
                  <Avatar size="sm">
                    <AvatarFallback>{initials(item.who)}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-sm text-pretty">
                      <span className="font-medium">{item.who}</span>{" "}
                      <span className="text-muted-foreground">{item.what}</span>{" "}
                      <a
                        href={`#${item.id}`}
                        className="rounded-sm font-medium focus-ring outline-none hover:underline"
                      >
                        {item.target}
                      </a>
                    </p>
                    {item.quote ? (
                      <p className="rounded-lg border bg-muted/50 px-3 py-2 text-[0.8125rem] text-pretty text-muted-foreground">
                        {item.quote}
                      </p>
                    ) : null}
                    <time className="text-xs text-muted-foreground">{item.when}</time>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function ActivityFeedCard({ className, limit }: { className?: string; limit?: number }) {
  return (
    <Card className={className}>
      <CardHeader>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
        <CardTitle render={<h2 />}>Recent activity</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm">
            View all
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ActivityFeed limit={limit} />
      </CardContent>
    </Card>
  )
}

/** The feed in its card, as it sits beside a dashboard's chart. */
export function ActivityFeedExample() {
  return (
    <div className="mx-auto max-w-xl p-4 sm:p-8">
      <ActivityFeedCard />
    </div>
  )
}
