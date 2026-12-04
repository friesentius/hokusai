"use client"

import * as React from "react"
import { CheckIcon, PaperclipIcon, SmileIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Composer,
  ComposerButton,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
} from "@/components/ui/composer"
import { cn } from "@/lib/utils"

import { initials, me } from "@/components/blocks/sample-data"

interface Comment {
  id: string
  who: string
  when: string
  body: string
  replies?: Comment[]
  resolved?: boolean
}

const comments: Comment[] = [
  {
    id: "c1",
    who: "Hana Ishikawa",
    when: "2 hours ago",
    body: "The orange on page 12 reads a touch warm next to last season's books. Can we pull it back about 5%?",
    replies: [
      {
        id: "c1r1",
        who: "Ana Ferreira",
        when: "1 hour ago",
        body: "Adjusted the spot mix. Drawdown attached to the run; it matches the 2025 cover within 1 ΔE.",
      },
      {
        id: "c1r2",
        who: "Hana Ishikawa",
        when: "48 min ago",
        body: "Perfect. Approved from our side.",
      },
    ],
  },
  {
    id: "c2",
    who: "Ren Okada",
    when: "Yesterday",
    body: "Spine width at 96 pages on Munken Pure 120 comes out at 7.4mm. The cover file has 7mm; Ana, can you widen it?",
    resolved: true,
  },
]

const written = (id: string, text: string): Comment => ({
  id,
  who: me.name,
  when: "Just now",
  body: text,
})

function CommentItem({
  comment,
  depth = 0,
  onReply,
}: {
  comment: Comment
  depth?: number
  onReply?: (text: string) => void
}) {
  const [replying, setReplying] = React.useState(false)
  const replyButton = React.useRef<HTMLButtonElement>(null)
  const sentReply = React.useRef(false)
  React.useLayoutEffect(() => {
    if (replying || !sentReply.current) return
    sentReply.current = false
    replyButton.current?.focus()
  }, [replying])
  return (
    <li className="flex gap-3">
      <Avatar size={depth ? "sm" : "default"}>
        <AvatarFallback>{initials(comment.who)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-col gap-1">
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-medium">{comment.who}</span>
            <time className="text-xs text-muted-foreground">{comment.when}</time>
            {comment.resolved ? (
              <Badge variant="success" className="self-center">
                Resolved
              </Badge>
            ) : null}
          </p>
          <p className={cn("text-sm text-pretty", comment.resolved && "text-muted-foreground")}>
            {comment.body}
          </p>
        </div>
        {depth === 0 ? (
          <div className="-ms-2 flex gap-1">
            <Button
              ref={replyButton}
              variant="ghost"
              size="sm"
              onClick={() => setReplying((value) => !value)}
              aria-expanded={replying}
            >
              Reply
            </Button>
            {!comment.resolved ? (
              <Button variant="ghost" size="sm">
                <CheckIcon aria-hidden />
                Resolve
              </Button>
            ) : null}
          </div>
        ) : null}
        {comment.replies?.length ? (
          <ol className="mt-1 flex flex-col gap-4 border-s ps-4">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
            ))}
          </ol>
        ) : null}
        {replying ? (
          <Composer
            onSubmit={(text) => {
              onReply?.(text)
              sentReply.current = true
              setReplying(false)
            }}
          >
            <ComposerInput placeholder={`Reply to ${comment.who.split(" ")[0]}`} />
            <ComposerFooter>
              <ComposerTools>
                <ComposerButton aria-label="Attach a file">
                  <PaperclipIcon aria-hidden />
                </ComposerButton>
                <ComposerButton aria-label="Add an emoji">
                  <SmileIcon aria-hidden />
                </ComposerButton>
              </ComposerTools>
              <ComposerSubmit sendLabel="Reply" />
            </ComposerFooter>
          </Composer>
        ) : null}
      </div>
    </li>
  )
}

/** A discussion on one thing: comments with one level of replies, resolve, and a box to add one. */
export function CommentThread() {
  const [thread, setThread] = React.useState(comments)
  return (
    <Card>
      <CardHeader>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
        <CardTitle render={<h2 />}>Comments</CardTitle>
        <CardDescription>On proof 3 of the Autumn catalogue.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <ol className="flex flex-col gap-6">
          {thread.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={(text) =>
                setThread((list) =>
                  list.map((each) =>
                    each.id === comment.id
                      ? {
                          ...each,
                          replies: [
                            ...(each.replies ?? []),
                            written(`${each.id}r${(each.replies?.length ?? 0) + 1}`, text),
                          ],
                        }
                      : each,
                  ),
                )
              }
            />
          ))}
        </ol>
        <Composer
          onSubmit={(text) => setThread((list) => [...list, written(`c${list.length + 1}`, text)])}
        >
          <ComposerInput placeholder="Add a comment" />
          <ComposerFooter>
            <ComposerTools>
              <ComposerButton aria-label="Attach a file">
                <PaperclipIcon aria-hidden />
              </ComposerButton>
              <ComposerButton aria-label="Add an emoji">
                <SmileIcon aria-hidden />
              </ComposerButton>
            </ComposerTools>
            <ComposerSubmit sendLabel="Comment" />
          </ComposerFooter>
        </Composer>
      </CardContent>
    </Card>
  )
}

/** The thread in a card beside a proof, as on a run's page. */
export function CommentThreadExample() {
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <CommentThread />
    </div>
  )
}
