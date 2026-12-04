"use client"

import * as React from "react"
import { UploadIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type FileRejectionCode = "file-invalid-type" | "file-too-large" | "too-many-files"

interface FileRejection {
  file: File
  errors: Array<{ code: FileRejectionCode; message: string }>
}

type Messages = {
  /** "Proof-4.psd is not a file this takes." */
  invalidType: (file: File) => string
  /** "Scan.tiff is larger than 20 MB." */
  tooLarge: (file: File, maxSize: string) => string
  /** "Choose up to 5 files." */
  tooMany: (maxFiles: number) => string
}

const defaultMessages: Messages = {
  invalidType: (file) => `${file.name} is not a file this takes.`,
  tooLarge: (file, maxSize) => `${file.name} is larger than ${maxSize}.`,
  tooMany: (maxFiles) =>
    maxFiles === 1 ? "Choose one file at a time." : `Choose up to ${maxFiles} files.`,
}

/** A size in bytes in words, as "20 MB" or "512 kB", in the reader's locale. */
function formatBytes(bytes: number, locale?: string): string {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte"] as const
  let value = bytes
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit += 1
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: units[unit],
    unitDisplay: unit === 0 ? "long" : "short",
    maximumFractionDigits: value < 10 && unit > 0 ? 1 : 0,
  }).format(value)
}

/** The comma-separated `accept` of a file input, as lowercase tokens. */
function acceptTokens(accept: string | undefined): string[] {
  return (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
}

/** Whether a file's name and type match an `accept` list, as a file input's picker does. */
function matchesAccept(file: { name?: string; type: string }, tokens: string[]): boolean {
  if (tokens.length === 0) return true
  const name = (file.name ?? "").toLowerCase()
  const type = file.type.toLowerCase()
  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token)
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1))
    return type === token
  })
}

/**
 * Whether a drag can be told to hold files this zone refuses. While dragging,
 * a browser shows each file's type but not its name, so a list that takes
 * extensions cannot be checked until the drop.
 */
function dragRefused(items: DataTransferItemList, tokens: string[], max: number): boolean {
  const files = [...items].filter((item) => item.kind === "file")
  if (files.length > max) return true
  if (tokens.length === 0 || tokens.some((token) => token.startsWith("."))) return false
  return files.some((item) => item.type !== "" && !matchesAccept({ type: item.type }, tokens))
}

type FileDropZoneContextValue = {
  disabled: boolean
  invalid: boolean
  dragging: "none" | "accept" | "reject"
  rejections: FileRejection[]
  descriptionId: string
  errorsId: string
  setDescribed: (described: boolean) => void
  described: boolean
  open: () => void
  handleDrag: (event: React.DragEvent<HTMLElement>) => void
}

const FileDropZoneContext = React.createContext<FileDropZoneContextValue | null>(null)

function useFileDropZone(part: string): FileDropZoneContextValue {
  const context = React.useContext(FileDropZoneContext)
  if (!context) throw new Error(`${part} must be inside a FileDropZone.`)
  return context
}

type FileDropZoneProps = Omit<React.ComponentProps<"div">, "className" | "onDrop"> & {
  className?: string
  /** What it takes, as a file input's `accept`: "image/*,.pdf". */
  accept?: string
  /** The largest file it takes, in bytes. */
  maxSize?: number
  /** How many files one drop or pick may hold. Unset, any number with `multiple`, else one. */
  maxFiles?: number
  multiple?: boolean
  disabled?: boolean
  /** Shows the zone as invalid, as a form error from your app would. Refused files do too. */
  invalid?: boolean
  /** Names the hidden file input, so a plain form submits the accepted files. */
  name?: string
  /** The files that passed `accept`, `maxSize` and `maxFiles`, from one drop or pick. */
  onFilesAccepted?: (files: File[]) => void
  /** The files that did not, each with why. FileDropZoneErrors shows them too. */
  onFilesRejected?: (rejections: FileRejection[]) => void
  /** Words for the refusals FileDropZoneErrors shows, for another language or tone. */
  messages?: Partial<Messages>
  /** Formats sizes in messages. */
  locale?: string
}

/**
 * A place to drop files, or click (or press Enter or Space) to browse for
 * them. It checks each drop or pick against `accept`, `maxSize` and
 * `maxFiles`, hands the files that pass to `onFilesAccepted` and the rest,
 * with why, to `onFilesRejected` and to `FileDropZoneErrors`. Put the drop
 * target, `FileDropZoneArea`, inside it, and `FileDropZoneErrors` after.
 */
function FileDropZone({
  className,
  accept,
  maxSize,
  maxFiles,
  multiple = false,
  disabled = false,
  invalid = false,
  name,
  onFilesAccepted,
  onFilesRejected,
  messages: messageOverrides,
  locale,
  children,
  ...props
}: FileDropZoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const depth = React.useRef(0)
  const [dragging, setDragging] = React.useState<"none" | "accept" | "reject">("none")
  const [rejections, setRejections] = React.useState<FileRejection[]>([])
  const [described, setDescribed] = React.useState(false)
  const descriptionId = React.useId()
  const errorsId = React.useId()
  const tokens = React.useMemo(() => acceptTokens(accept), [accept])
  const limit = maxFiles ?? (multiple ? Number.POSITIVE_INFINITY : 1)

  const take = (list: FileList | File[]) => {
    const messages = { ...defaultMessages, ...messageOverrides }
    const files = [...list]
    const accepted: File[] = []
    const refused: FileRejection[] = []
    for (const file of files) {
      const errors: FileRejection["errors"] = []
      if (!matchesAccept(file, tokens))
        errors.push({ code: "file-invalid-type", message: messages.invalidType(file) })
      if (maxSize !== undefined && file.size > maxSize)
        errors.push({
          code: "file-too-large",
          message: messages.tooLarge(file, formatBytes(maxSize, locale)),
        })
      if (errors.length > 0) refused.push({ file, errors })
      else accepted.push(file)
    }
    // Too many in one go: refuse the lot rather than guess which to keep.
    if (accepted.length > limit) {
      const message = messages.tooMany(limit)
      refused.push(
        ...accepted.map((file) => ({
          file,
          errors: [{ code: "too-many-files" as const, message }],
        })),
      )
      accepted.length = 0
    }
    setRejections(refused)
    const input = inputRef.current
    if (input) {
      if (name && typeof DataTransfer !== "undefined") {
        const transfer = new DataTransfer()
        for (const file of accepted) transfer.items.add(file)
        input.files = transfer.files
      } else {
        // Without a form to submit them, clear the input so the same file can be picked again.
        input.value = ""
      }
    }
    if (accepted.length > 0) onFilesAccepted?.(accepted)
    if (refused.length > 0) onFilesRejected?.(refused)
  }

  const open = () => {
    if (!disabled) inputRef.current?.click()
  }

  const handleDrag = (event: React.DragEvent<HTMLElement>) => {
    if (![...event.dataTransfer.types].includes("Files")) return
    event.preventDefault()
    if (disabled) {
      event.dataTransfer.dropEffect = "none"
      return
    }
    switch (event.type) {
      case "dragenter":
        depth.current += 1
        setDragging(dragRefused(event.dataTransfer.items, tokens, limit) ? "reject" : "accept")
        break
      case "dragover":
        event.dataTransfer.dropEffect = "copy"
        break
      case "dragleave":
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setDragging("none")
        break
      case "drop":
        depth.current = 0
        setDragging("none")
        take(event.dataTransfer.files)
        break
    }
  }

  const context: FileDropZoneContextValue = {
    disabled,
    invalid: invalid || rejections.length > 0,
    dragging,
    rejections,
    descriptionId,
    errorsId,
    described,
    setDescribed,
    open,
    handleDrag,
  }

  return (
    <FileDropZoneContext value={context}>
      <div
        data-slot="file-drop-zone"
        data-disabled={disabled ? "" : undefined}
        className={cn("flex w-full min-w-0 flex-col gap-2", className)}
        {...props}
      >
        {children}
        <input
          ref={inputRef}
          type="file"
          tabIndex={-1}
          hidden
          accept={accept}
          multiple={multiple}
          name={name}
          disabled={disabled}
          onChange={(event) => {
            if (event.currentTarget.files) take(event.currentTarget.files)
          }}
        />
      </div>
    </FileDropZoneContext>
  )
}

type FileDropZoneAreaProps = Omit<React.ComponentProps<"button">, "className" | "disabled"> & {
  className?: string
}

/**
 * The drop target: a dashed box that is one button, so a click, Enter or
 * Space browses. Its border turns solid primary and its icon lifts while
 * files it takes are over it; it turns destructive for files it would refuse
 * and after a refusal, whose reasons it is then described by. Unset children
 * give it an upload icon and a line of text. While disabled it stays a drop
 * target that takes nothing, so a file dropped on it never opens in the tab.
 */
function FileDropZoneArea({ className, children, onClick, ...props }: FileDropZoneAreaProps) {
  const zone = useFileDropZone("FileDropZoneArea")
  const describedBy =
    [zone.described ? zone.descriptionId : null, zone.rejections.length > 0 ? zone.errorsId : null]
      .filter(Boolean)
      .join(" ") || undefined
  return (
    <button
      type="button"
      tabIndex={zone.disabled ? -1 : undefined}
      aria-disabled={zone.disabled || undefined}
      aria-describedby={describedBy}
      data-slot="file-drop-zone-area"
      data-dragging={zone.dragging === "none" ? undefined : zone.dragging}
      data-invalid={zone.invalid ? "" : undefined}
      data-disabled={zone.disabled ? "" : undefined}
      className={cn(
        "group/drop-zone flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-file-drop-zone border border-dashed border-input bg-muted/40 px-6 py-8 text-center outline-none",
        "transition-[color,background-color,border-color,scale,translate] duration-fast ease-standard",
        "motion-press focus-ring hover:border-control hover:bg-muted/70",
        "data-[dragging=accept]:border-solid data-[dragging=accept]:border-primary data-[dragging=accept]:bg-accent",
        "data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
        "data-[dragging=reject]:border-destructive data-[dragging=reject]:bg-destructive/5",
        "data-disabled:cursor-not-allowed data-disabled:opacity-60 data-disabled:hover:border-input data-disabled:hover:bg-muted/40",
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) zone.open()
      }}
      onDragEnter={zone.handleDrag}
      onDragOver={zone.handleDrag}
      onDragLeave={zone.handleDrag}
      onDrop={zone.handleDrag}
      {...props}
    >
      {children ?? (
        <>
          <FileDropZoneIcon />
          <FileDropZoneTitle>Drop files here, or click to browse</FileDropZoneTitle>
        </>
      )}
    </button>
  )
}

/**
 * An icon tile at the top of the area; an upload arrow unless you pass your
 * own. It rises by the motion distance while files it takes are over the
 * zone; reduced motion keeps it still.
 */
function FileDropZoneIcon({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="file-drop-zone-icon"
      className={cn(
        "flex size-10 items-center justify-center rounded-file-drop-zone-icon border bg-card text-muted-foreground shadow-control [&_svg:not([class*='size-'])]:size-5",
        "transition-[color,border-color,translate] duration-base ease-enter",
        "group-data-[dragging=accept]/drop-zone:-translate-y-(--motion-distance) group-data-[dragging=accept]/drop-zone:border-primary group-data-[dragging=accept]/drop-zone:text-foreground",
        "group-data-[dragging=reject]/drop-zone:border-destructive group-data-[dragging=reject]/drop-zone:text-destructive",
        className,
      )}
      {...props}
    >
      {children ?? <UploadIcon />}
    </span>
  )
}

/** What to do, in a line: "Drop artwork here, or click to browse". It names the area. */
function FileDropZoneTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="file-drop-zone-title"
      className={cn("block text-sm font-medium text-pretty text-foreground", className)}
      {...props}
    />
  )
}

/**
 * What it takes: "PDF or TIFF, up to 50 MB each". It describes the area to
 * assistive technology rather than adding to its name.
 */
function FileDropZoneDescription({ className, ...props }: React.ComponentProps<"span">) {
  const zone = useFileDropZone("FileDropZoneDescription")
  const { setDescribed } = zone
  React.useEffect(() => {
    setDescribed(true)
    return () => setDescribed(false)
  }, [setDescribed])
  return (
    <span
      id={zone.descriptionId}
      // Out of the button's name, which its text would otherwise join; aria-describedby still reads it.
      aria-hidden
      data-slot="file-drop-zone-description"
      className={cn("-mt-1.5 block text-[0.8125rem] text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

/**
 * Why the last drop or pick refused files, one line each, announced as an
 * alert. It renders nothing while nothing was refused.
 */
function FileDropZoneErrors({ className, ...props }: React.ComponentProps<"ul">) {
  const zone = useFileDropZone("FileDropZoneErrors")
  const lines = [
    ...new Set(zone.rejections.flatMap((each) => each.errors.map((error) => error.message))),
  ]
  return (
    <div role="alert" id={zone.errorsId} data-slot="file-drop-zone-errors">
      {lines.length > 0 ? (
        <ul
          // A fresh refusal rises in again, on the rise pattern's distance and enter curve.
          key={lines.join("\n")}
          className={cn(
            "flex flex-col gap-1 text-[0.8125rem] text-destructive",
            "transition-[opacity,translate] duration-base ease-enter starting:translate-y-(--motion-distance) starting:opacity-0",
            className,
          )}
          {...props}
        >
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export {
  FileDropZone,
  FileDropZoneArea,
  FileDropZoneDescription,
  FileDropZoneErrors,
  FileDropZoneIcon,
  FileDropZoneTitle,
  formatBytes,
  type FileDropZoneProps,
  type FileRejection,
  type FileRejectionCode,
}
