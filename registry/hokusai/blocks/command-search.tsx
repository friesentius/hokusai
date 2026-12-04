"use client"

import * as React from "react"
import {
  FileTextIcon,
  PlusIcon,
  PrinterIcon,
  SearchIcon,
  SettingsIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CommandPalette,
  CommandPaletteCollection,
  CommandPaletteContent,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteGroupLabel,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteShortcut,
} from "@/components/ui/command-palette"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { toast } from "@/components/ui/toast"

import { BrandMark } from "@/components/blocks/brand-mark"

interface Command {
  value: string
  label: string
  icon: React.ComponentType<{ "aria-hidden"?: boolean }>
  shortcut?: string
  hint?: string
}

const groups: Array<{ value: string; items: Command[] }> = [
  {
    value: "Actions",
    items: [
      { value: "new-run", label: "New print run", icon: PlusIcon, shortcut: "N" },
      { value: "invite", label: "Invite a teammate", icon: UserPlusIcon },
      { value: "settings", label: "Open settings", icon: SettingsIcon, shortcut: "," },
    ],
  },
  {
    value: "Runs",
    items: [
      { value: "run-1042", label: "Autumn catalogue", icon: PrinterIcon, hint: "RUN-1042" },
      { value: "run-1041", label: "Coastal atlas", icon: PrinterIcon, hint: "RUN-1041" },
      { value: "run-1039", label: "Winter postcards", icon: PrinterIcon, hint: "RUN-1039" },
    ],
  },
  {
    value: "Clients and files",
    items: [
      { value: "kamakura", label: "Kamakura Bindery", icon: UsersIcon, hint: "Client" },
      {
        value: "cover-v4",
        label: "autumn-catalogue-cover-v4.pdf",
        icon: FileTextIcon,
        hint: "File",
      },
    ],
  },
]

/**
 * Search and commands for the whole app: a search button in the header that shows its
 * shortcut, opening a palette of actions and recent records grouped by kind. ⌘K or Ctrl+K opens
 * it from anywhere. Pass `children` to render your own triggers, given the function that opens it.
 */
export function CommandSearch({
  defaultOpen = false,
  children,
}: {
  defaultOpen?: boolean
  children?: (open: () => void) => React.ReactNode
}) {
  const [open, setOpen] = React.useState(defaultOpen)
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  return (
    <>
      {children ? (
        children(() => setOpen(true))
      ) : (
        <Button
          variant="outline"
          className="w-full max-w-64 justify-start text-muted-foreground"
          onClick={() => setOpen(true)}
        >
          <SearchIcon aria-hidden />
          Search or jump to
          <KbdGroup className="ms-auto">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </Button>
      )}
      <CommandPalette open={open} onOpenChange={setOpen}>
        <CommandPaletteContent<Command>
          items={groups as never}
          onValueChange={(command: Command | null) => {
            if (command) toast.add({ title: command.label, description: "Opened from search." })
          }}
        >
          <CommandPaletteInput placeholder="Search or type a command" />
          <CommandPaletteEmpty>
            Nothing matches. Try a client's name or a run number.
          </CommandPaletteEmpty>
          <CommandPaletteList>
            {(group: { value: string; items: Command[] }) => (
              <CommandPaletteGroup key={group.value} items={group.items}>
                <CommandPaletteGroupLabel>{group.value}</CommandPaletteGroupLabel>
                <CommandPaletteCollection>
                  {(command: Command) => (
                    <CommandPaletteItem key={command.value} value={command}>
                      <command.icon aria-hidden />
                      {command.label}
                      {command.hint ? (
                        <CommandPaletteShortcut className="font-mono text-xs">
                          {command.hint}
                        </CommandPaletteShortcut>
                      ) : command.shortcut ? (
                        <CommandPaletteShortcut>
                          <KbdGroup>
                            <Kbd>⌘</Kbd>
                            <Kbd>{command.shortcut}</Kbd>
                          </KbdGroup>
                        </CommandPaletteShortcut>
                      ) : null}
                    </CommandPaletteItem>
                  )}
                </CommandPaletteCollection>
              </CommandPaletteGroup>
            )}
          </CommandPaletteList>
        </CommandPaletteContent>
      </CommandPalette>
    </>
  )
}

/** The search button in an app header, with the palette open or closed. */
export function CommandSearchExample({ open = false }: { open?: boolean }) {
  return (
    <div className="flex min-h-[36rem] flex-col">
      <header className="flex h-14 items-center gap-4 border-b px-4 sm:px-6">
        <BrandMark />
        <div className="flex flex-1 justify-center">
          <CommandSearch defaultOpen={open} />
        </div>
      </header>
      <div className="flex-1 bg-muted/40" />
    </div>
  )
}
