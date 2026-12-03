import * as React from "react"
import {
  ArrowLeftIcon,
  CheckIcon,
  FileImageIcon,
  FileTextIcon,
  MessagesSquareIcon,
  MoreHorizontalIcon,
  PaperclipIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  SmileIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Composer,
  ComposerButton,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
} from "@/components/ui/composer"
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

import { AppShell } from "@/components/blocks/app-shell"
import { initials } from "@/components/blocks/sample-data"
import { useMediaQuery } from "@/hooks/use-media-query"

interface Message {
  id: string
  mine: boolean
  text?: string
  file?: { name: string; size: string }
  time: string
}

interface Conversation {
  id: string
  name: string
  preview: string
  when: string
  unread: number
  online?: boolean
  /** The thread so far, oldest first. The last message matches the preview. */
  messages: Message[]
}

const conversations: Conversation[] = [
  {
    id: "hana",
    name: "Hana Ishikawa",
    preview: "Go ahead and print.",
    when: "10:42",
    unread: 2,
    online: true,
    messages: [
      {
        id: "m1",
        mine: false,
        text: "Morning! We looked at proof 3 of the catalogue last night.",
        time: "09:58",
      },
      {
        id: "m2",
        mine: false,
        text: "The cover orange reads a touch warm next to last season's books. Could you pull it back about 5%?",
        time: "09:59",
      },
      {
        id: "m3",
        mine: true,
        text: "Morning Hana. Yes, Ana can adjust the spot mix and run a drawdown this morning.",
        time: "10:04",
      },
      {
        id: "m4",
        mine: true,
        file: { name: "cover-orange-drawdown.pdf", size: "2.1 MB" },
        time: "10:31",
      },
      { id: "m5", mine: false, text: "Perfect, the orange looks right now.", time: "10:42" },
      { id: "m6", mine: false, text: "Go ahead and print.", time: "10:42" },
    ],
  },
  {
    id: "daichi",
    name: "Daichi Mori",
    preview: "Pallets go out Thursday at 8.",
    when: "09:15",
    unread: 0,
    messages: [
      {
        id: "m1",
        mine: true,
        text: "Morning Daichi. The postcards finish trimming on Wednesday. Can you collect Thursday?",
        time: "08:52",
      },
      {
        id: "m2",
        mine: false,
        text: "Thursday works. How many pallets should I plan for?",
        time: "09:06",
      },
      { id: "m3", mine: true, text: "Two, shrink-wrapped and labelled.", time: "09:11" },
      { id: "m4", mine: false, text: "Pallets go out Thursday at 8.", time: "09:15" },
    ],
  },
  {
    id: "yui",
    name: "Yui Sato",
    preview: "You: Sending the revised quote today.",
    when: "Yesterday",
    unread: 0,
    online: true,
    messages: [
      {
        id: "m1",
        mine: false,
        text: "Could we move the atlas up to 1,000 copies?",
        time: "14:20",
      },
      {
        id: "m2",
        mine: false,
        text: "Same stock, and the maps still need to lie flat.",
        time: "14:21",
      },
      {
        id: "m3",
        mine: true,
        text: "Yes. Lay-flat binding holds at that run, the paper cost goes up a little.",
        time: "15:02",
      },
      { id: "m4", mine: true, text: "Sending the revised quote today.", time: "15:03" },
    ],
  },
  {
    id: "kenji",
    name: "Kenji Aoki",
    preview: "Can we push the report a week?",
    when: "Mon",
    unread: 1,
    messages: [
      {
        id: "m1",
        mine: true,
        text: "Hi Kenji. The annual report is waiting on the final figures from your finance team.",
        time: "11:30",
      },
      {
        id: "m2",
        mine: false,
        text: "Sorry, the audit is running late on our side.",
        time: "16:05",
      },
      { id: "m3", mine: false, text: "Can we push the report a week?", time: "16:06" },
    ],
  },
  {
    id: "emi",
    name: "Emi Nakamura",
    preview: "The sleeves look beautiful.",
    when: "Dec 1",
    unread: 0,
    messages: [
      {
        id: "m1",
        mine: true,
        text: "The record sleeves came off the foil press this morning.",
        time: "10:12",
      },
      {
        id: "m2",
        mine: true,
        file: { name: "sleeve-samples.jpg", size: "4.8 MB" },
        time: "10:14",
      },
      { id: "m3", mine: false, text: "The sleeves look beautiful.", time: "10:40" },
    ],
  },
]

function ConversationList({ active, onOpen }: { active: string; onOpen: (id: string) => void }) {
  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex flex-col gap-3 border-b p-4">
        <h1 className="type-heading text-lg">Messages</h1>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Search messages"
            placeholder="Search messages"
          />
        </InputGroup>
      </div>
      <ul className="flex flex-col gap-0.5 overflow-y-auto p-2">
        {conversations.map((conversation) => (
          <li key={conversation.id}>
            <button
              type="button"
              aria-current={conversation.id === active ? "true" : undefined}
              onClick={() => onOpen(conversation.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start focus-ring outline-none",
                "transition-colors duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
                "aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground",
              )}
            >
              <span className="relative">
                <Avatar>
                  <AvatarFallback>{initials(conversation.name)}</AvatarFallback>
                </Avatar>
                {conversation.online ? (
                  <span
                    aria-hidden
                    className="absolute end-0 bottom-0 size-2.5 rounded-pill bg-success ring-2 ring-card"
                  />
                ) : null}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-baseline justify-between gap-2">
                  <span
                    className={cn(
                      "truncate text-sm",
                      conversation.unread ? "font-semibold" : "font-medium",
                    )}
                  >
                    {conversation.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {conversation.when}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[0.8125rem] text-muted-foreground">
                    {conversation.preview}
                  </span>
                  {conversation.unread ? (
                    <Badge className="h-5 min-w-5 justify-center px-1.5 tabular-nums">
                      {conversation.unread}
                      <span className="sr-only"> unread</span>
                    </Badge>
                  ) : null}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The file's type for its label, from the extension: `PDF`, `JPG`. */
function fileType(name: string) {
  return name.slice(name.lastIndexOf(".") + 1).toUpperCase()
}

function Bubble({ message, name }: { message: Message; name: string }) {
  const type = message.file ? fileType(message.file.name) : ""
  const FileIcon = ["JPG", "JPEG", "PNG", "GIF", "WEBP"].includes(type)
    ? FileImageIcon
    : FileTextIcon
  return (
    <li className={cn("flex items-end gap-2", message.mine && "flex-row-reverse")}>
      {!message.mine ? (
        <Avatar size="sm" className="mb-5">
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
      ) : null}
      <div
        className={cn(
          "flex max-w-[min(32rem,80%)] flex-col gap-1",
          message.mine ? "items-end" : "items-start",
        )}
      >
        {message.text ? (
          <p
            className={cn(
              "rounded-2xl px-3.5 py-2 text-sm text-pretty",
              message.mine
                ? "rounded-ee-md bg-primary text-primary-foreground"
                : "rounded-es-md bg-muted text-foreground",
            )}
          >
            {message.text}
          </p>
        ) : null}
        {message.file ? (
          <a
            href={`/files/${message.file.name}`}
            className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-sm focus-ring outline-none hover:border-input"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <FileIcon aria-hidden className="size-4" />
            </span>
            <span className="flex flex-col">
              <span className="font-medium">{message.file.name}</span>
              <span className="text-xs text-muted-foreground">
                {type} · {message.file.size}
              </span>
            </span>
          </a>
        ) : null}
        <span className="flex items-center gap-1 text-[0.6875rem] text-muted-foreground tabular-nums">
          {message.time}
          {message.mine ? (
            <>
              <CheckIcon aria-hidden className="size-3" />
              <span className="sr-only">Read</span>
            </>
          ) : null}
        </span>
      </div>
    </li>
  )
}

function Thread({ conversation, onBack }: { conversation: Conversation; onBack?: () => void }) {
  const [messages, setMessages] = React.useState(conversation.messages)
  const scroller = React.useRef<HTMLDivElement>(null)
  // Keep the newest message in view. Scrolls only this pane, never the page or a parent frame.
  const toNewest = React.useCallback(() => {
    const node = scroller.current
    if (node) node.scrollTop = node.scrollHeight
  }, [])
  React.useEffect(toNewest, [toNewest])
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b px-4">
        {onBack ? (
          <Button variant="ghost" size="icon-sm" aria-label="Back to messages" onClick={onBack}>
            <ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" />
          </Button>
        ) : null}
        <Avatar>
          <AvatarFallback>{initials(conversation.name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate text-sm font-medium">{conversation.name}</h2>
          <p className="truncate text-xs text-muted-foreground">
            Kamakura Bindery · {conversation.online ? "Online" : "Away"}
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Call">
          <PhoneIcon aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Conversation options">
          <MoreHorizontalIcon aria-hidden />
        </Button>
      </header>
      <div ref={scroller} className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Separator className="flex-1" />
            Today
            <Separator className="flex-1" />
          </div>
          <ol className="flex flex-col gap-3">
            {messages.map((message) => (
              <Bubble key={message.id} message={message} name={conversation.name} />
            ))}
          </ol>
        </div>
      </div>
      <div className="shrink-0 border-t p-3 sm:p-4">
        <Composer
          className="mx-auto max-w-3xl"
          onSubmit={(text) => {
            setMessages((list) => [
              ...list,
              { id: String(list.length + 1), mine: true, text, time: "10:45" },
            ])
            requestAnimationFrame(toNewest)
          }}
        >
          <ComposerInput placeholder={`Message ${conversation.name.split(" ")[0]}`} />
          <ComposerFooter>
            <ComposerTools>
              <ComposerButton aria-label="Attach a file">
                <PaperclipIcon aria-hidden />
              </ComposerButton>
              <ComposerButton aria-label="Add an emoji">
                <SmileIcon aria-hidden />
              </ComposerButton>
            </ComposerTools>
            <ComposerSubmit />
          </ComposerFooter>
        </Composer>
      </div>
    </div>
  )
}

/**
 * Conversations beside the open thread from the medium breakpoint; below it the list and the
 * thread take turns, with a back button in the thread. With nothing open, wide screens hold the
 * thread's place with a prompt to pick one. The page fills the viewport, so the thread scrolls
 * and the composer stays at the foot.
 */
export function ChatPage({ state = "thread" }: { state?: "thread" | "list" }) {
  const narrow = useMediaQuery("(max-width: 767px)")
  const [active, setActive] = React.useState<string | null>(state === "thread" ? "hana" : null)
  const conversation = conversations.find((each) => each.id === active)
  const unread = conversations.filter((each) => each.unread).length
  return (
    <AppShell
      active="messages"
      trail={["Work", "Messages"]}
      contentClassName="h-[calc(100svh-3.5rem)] min-h-0 gap-0 p-0 sm:p-0 lg:p-0"
    >
      <div className="grid h-full min-h-0 grid-cols-1 md:grid-cols-[18rem_minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)]">
        {!narrow || !conversation ? (
          <aside className="flex min-h-0 flex-col border-e">
            <ConversationList active={active ?? ""} onOpen={setActive} />
          </aside>
        ) : null}
        {conversation ? (
          <section aria-label={`Conversation with ${conversation.name}`} className="min-h-0">
            <Thread
              key={conversation.id}
              conversation={conversation}
              onBack={narrow ? () => setActive(null) : undefined}
            />
          </section>
        ) : !narrow ? (
          <section
            aria-label="No conversation open"
            className="flex min-h-0 items-center justify-center p-8"
          >
            <EmptyState>
              <EmptyStateHeader>
                <EmptyStateMedia>
                  <MessagesSquareIcon aria-hidden />
                </EmptyStateMedia>
                <EmptyStateTitle>Pick a conversation</EmptyStateTitle>
                <EmptyStateDescription>
                  {unread > 0
                    ? `${unread} ${unread === 1 ? "conversation has" : "conversations have"} new messages. Choose one from the list, or start a new one with a client or teammate.`
                    : "Choose one from the list, or start a new one with a client or teammate."}
                </EmptyStateDescription>
              </EmptyStateHeader>
              <EmptyStateContent>
                <Button>
                  <PlusIcon aria-hidden />
                  New message
                </Button>
              </EmptyStateContent>
            </EmptyState>
          </section>
        ) : null}
      </div>
    </AppShell>
  )
}
