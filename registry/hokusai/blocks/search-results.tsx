"use client"

import * as React from "react"
import { FileTextIcon, PrinterIcon, SearchIcon, UsersIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { AppShell } from "@/components/blocks/app-shell"

export function Highlight({ text, query }: { text: string; query: string }) {
  const term = query.trim()
  if (!term) return <>{text}</>
  const parts = text.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"))
  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === term.toLowerCase() ? (
          <mark key={index} className="rounded-sm bg-primary/15 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        ),
      )}
    </>
  )
}

type Kind = "run" | "client" | "file"
const results: Array<{ kind: Kind; title: string; path: string; excerpt: string; meta: string }> = [
  {
    kind: "run",
    title: "Autumn catalogue",
    path: "Print runs › RUN-1042",
    excerpt:
      "96 pages, perfect bound, for Kamakura Bindery's autumn list. Cover in the spot orange from last season.",
    meta: "On press · due Dec 9",
  },
  {
    kind: "file",
    title: "autumn-catalogue-cover-v3.pdf",
    path: "Files › Autumn catalogue › Proofs",
    excerpt: "Cover and spine, 4 pages, CMYK plus one spot. Signed off by Hana Ishikawa on Dec 3.",
    meta: "PDF · 18.4 MB",
  },
  {
    kind: "client",
    title: "Kamakura Bindery",
    path: "Clients",
    excerpt:
      "Hana Ishikawa, production director. 14 runs since 2019, including every autumn catalogue.",
    meta: "Active · Kamakura",
  },
  {
    kind: "run",
    title: "Autumn postcards",
    path: "Print runs › RUN-0987",
    excerpt: "Set of 8 postcards to go with the autumn catalogue, on Colorplan 350gsm.",
    meta: "Shipped · Oct 30",
  },
  {
    kind: "file",
    title: "autumn-catalogue-imposition.pdf",
    path: "Files › Autumn catalogue › Prepress",
    excerpt: "Imposition for 16-page signatures, 6 signatures, with crop and fold marks.",
    meta: "PDF · 42.1 MB",
  },
]

const kindIcon: Record<
  Kind,
  React.ComponentType<{ "aria-hidden"?: boolean; className?: string }>
> = {
  run: PrinterIcon,
  client: UsersIcon,
  file: FileTextIcon,
}

/**
 * Search across an app: the query in a large field, result counts by type as tabs, a sort, and
 * results that say where they live and show the match in context. The empty state suggests
 * what to try next.
 */
export function SearchResultsPage({ state = "results" }: { state?: "results" | "empty" }) {
  const [query, setQuery] = React.useState(state === "empty" ? "harbour lanterns" : "autumn")
  const [submitted, setSubmitted] = React.useState(query)
  const search = (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitted(query)
  }
  const [tab, setTab] = React.useState("all")
  const shown =
    state === "empty" ? [] : results.filter((result) => tab === "all" || result.kind === tab)
  return (
    <AppShell active="runs" trail={["Search"]}>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- <search> is still unknown to some browsers; the role makes the landmark in all of them. */}
        <form role="search" onSubmit={search} className="flex gap-2">
          <InputGroup className="h-11 flex-1">
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search Tidewater"
              className="md:text-base"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </InputGroup>
          <Button type="submit" size="lg">
            Search
          </Button>
        </form>
        {state === "empty" ? (
          <EmptyState className="py-14">
            <EmptyStateHeader>
              <EmptyStateMedia>
                <SearchIcon aria-hidden />
              </EmptyStateMedia>
              <EmptyStateTitle>Nothing found for “{submitted}”</EmptyStateTitle>
              <EmptyStateDescription>
                Try fewer words, a client's name or a run number such as RUN-1042. Search looks at
                runs, clients, files and notes.
              </EmptyStateDescription>
            </EmptyStateHeader>
            <EmptyStateContent>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("harbour")
                  setSubmitted("harbour")
                }}
              >
                Search “harbour”
              </Button>
              <Button variant="ghost">
                Open command menu <Kbd>⌘K</Kbd>
              </Button>
            </EmptyStateContent>
          </EmptyState>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tabs value={tab} onValueChange={(value) => setTab(String(value))}>
                <TabsList aria-label="Result types">
                  <TabsTrigger value="all">All 5</TabsTrigger>
                  <TabsTrigger value="run">Runs 2</TabsTrigger>
                  <TabsTrigger value="client">Clients 1</TabsTrigger>
                  <TabsTrigger value="file">Files 2</TabsTrigger>
                </TabsList>
              </Tabs>
              <Select
                items={[
                  { value: "relevance", label: "Most relevant" },
                  { value: "recent", label: "Most recent" },
                ]}
                defaultValue="relevance"
              >
                <SelectTrigger aria-label="Sort results" size="sm" className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="relevance">Most relevant</SelectItem>
                  <SelectItem value="recent">Most recent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="-mt-2 text-[0.8125rem] text-muted-foreground" aria-live="polite">
              {shown.length} {shown.length === 1 ? "result" : "results"} for “{submitted}” in 0.12
              seconds
            </p>
            <ol className="flex flex-col gap-1">
              {shown.map((result) => {
                const Icon = kindIcon[result.kind]
                return (
                  <li key={result.title}>
                    <a
                      href={`/${result.kind}s/${result.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                      className="flex gap-4 rounded-xl p-4 focus-ring transition-colors duration-fast ease-standard outline-none hover:bg-accent/60"
                    >
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border bg-card text-muted-foreground">
                        <Icon aria-hidden className="size-4" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-xs text-muted-foreground">
                          {result.path}
                        </span>
                        <span className="text-[0.9375rem] font-medium">
                          <Highlight text={result.title} query={submitted} />
                        </span>
                        <span className="line-clamp-2 text-sm text-pretty text-muted-foreground">
                          <Highlight text={result.excerpt} query={submitted} />
                        </span>
                        <span className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="outline" className="capitalize">
                            {result.kind}
                          </Badge>
                          {result.meta}
                        </span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="#" />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#" isActive>
                    1
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#">2</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href="#" />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </>
        )}
      </div>
    </AppShell>
  )
}
