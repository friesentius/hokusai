import { createEvent, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  FileDropZone,
  FileDropZoneArea,
  FileDropZoneDescription,
  FileDropZoneErrors,
  FileDropZoneIcon,
  FileDropZoneTitle,
  formatBytes,
  type FileDropZoneProps,
} from "@/components/ui/file-drop-zone"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/file-drop-zone.tsx"]

const pdf = (name = "proof-4.pdf", size = 1_000) =>
  new File([new Uint8Array(size)], name, { type: "application/pdf" })
const zip = () => new File(["x"], "fonts.zip", { type: "application/zip" })

function Artwork(props: Partial<FileDropZoneProps>) {
  return (
    <FileDropZone accept="application/pdf,image/*" maxSize={50_000} {...props}>
      <FileDropZoneArea>
        <FileDropZoneIcon />
        <FileDropZoneTitle>Drop artwork here, or click to browse</FileDropZoneTitle>
        <FileDropZoneDescription>PDF or images, up to 50 kB</FileDropZoneDescription>
      </FileDropZoneArea>
      <FileDropZoneErrors />
    </FileDropZone>
  )
}

/** A drag event carrying files, as a browser fires it over the zone. */
function drag(
  type: "dragEnter" | "dragOver" | "dragLeave" | "drop",
  target: Element,
  files: File[],
) {
  const items = files.map((file) => ({ kind: "file", type: file.type, getAsFile: () => file }))
  const event = createEvent[type](target, {
    dataTransfer: { files, items, types: ["Files"], dropEffect: "none" },
  })
  fireEvent(target, event)
  return event
}

const area = () => screen.getByRole("button", { name: /Drop artwork here/ })
const input = () => document.querySelector<HTMLInputElement>("input[type=file]")!

describe("FileDropZone", () => {
  it("is one button, named by its title and described by what it takes", () => {
    render(<Artwork />)
    expect(area().tagName).toBe("BUTTON")
    expect(area()).toHaveAccessibleName("Drop artwork here, or click to browse")
    expect(area()).toHaveAccessibleDescription("PDF or images, up to 50 kB")
  })

  it("browses on a click, Enter or Space, through a hidden file input", async () => {
    const user = userEvent.setup()
    render(<Artwork multiple />)
    const click = vi.spyOn(input(), "click")
    await user.click(area())
    area().focus()
    await user.keyboard("{Enter}")
    await user.keyboard(" ")
    expect(click).toHaveBeenCalledTimes(3)
    expect(input()).toHaveAttribute("accept", "application/pdf,image/*")
    expect(input()).toHaveAttribute("multiple")
    expect(input()).not.toBeVisible()
  })

  it("hands picked files that pass to onFilesAccepted", async () => {
    const user = userEvent.setup()
    const onFilesAccepted = vi.fn()
    render(<Artwork onFilesAccepted={onFilesAccepted} />)
    await user.upload(input(), pdf())
    expect(onFilesAccepted).toHaveBeenCalledWith([expect.objectContaining({ name: "proof-4.pdf" })])
    expect(screen.getByRole("alert")).toBeEmptyDOMElement()
  })

  it("refuses a file of another type or over the size limit, and says why", () => {
    const onFilesAccepted = vi.fn()
    const onFilesRejected = vi.fn()
    render(<Artwork multiple onFilesAccepted={onFilesAccepted} onFilesRejected={onFilesRejected} />)
    drag("drop", area(), [zip(), pdf("scan.pdf", 80_000), pdf("cover.pdf")])
    expect(onFilesAccepted).toHaveBeenCalledWith([expect.objectContaining({ name: "cover.pdf" })])
    expect(onFilesRejected).toHaveBeenCalledWith([
      expect.objectContaining({ errors: [expect.objectContaining({ code: "file-invalid-type" })] }),
      expect.objectContaining({ errors: [expect.objectContaining({ code: "file-too-large" })] }),
    ])
    expect(screen.getByRole("alert")).toHaveTextContent("fonts.zip is not a file this takes.")
    expect(screen.getByRole("alert")).toHaveTextContent("scan.pdf is larger than 50 kB.")
    expect(area()).toHaveAttribute("data-invalid")
    expect(area()).toHaveAccessibleDescription(
      "PDF or images, up to 50 kB fonts.zip is not a file this takes. scan.pdf is larger than 50 kB.",
    )
  })

  it("refuses more files than it takes at once, and one at a time unless multiple", () => {
    const onFilesRejected = vi.fn()
    const { rerender } = render(<Artwork onFilesRejected={onFilesRejected} />)
    drag("drop", area(), [pdf("a.pdf"), pdf("b.pdf")])
    expect(screen.getByRole("alert")).toHaveTextContent("Choose one file at a time.")
    rerender(<Artwork multiple maxFiles={2} onFilesRejected={onFilesRejected} />)
    drag("drop", area(), [pdf("a.pdf"), pdf("b.pdf"), pdf("c.pdf")])
    expect(screen.getByRole("alert")).toHaveTextContent("Choose up to 2 files.")
  })

  it("clears the refusal on the next drop that passes", () => {
    render(<Artwork />)
    drag("drop", area(), [zip()])
    expect(area()).toHaveAttribute("data-invalid")
    drag("drop", area(), [pdf()])
    expect(area()).not.toHaveAttribute("data-invalid")
    expect(screen.getByRole("alert")).toBeEmptyDOMElement()
  })

  it("takes its words for refusals from messages", () => {
    render(
      <FileDropZone accept=".pdf" messages={{ invalidType: (file) => `${file.name}: PDF only` }}>
        <FileDropZoneArea />
        <FileDropZoneErrors />
      </FileDropZone>,
    )
    drag("drop", screen.getByRole("button"), [zip()])
    expect(screen.getByRole("alert")).toHaveTextContent("fonts.zip: PDF only")
  })

  it("shows whether files dragged over it are ones it takes, and settles when they leave", () => {
    render(<Artwork />)
    const enter = drag("dragEnter", area(), [pdf()])
    expect(enter.defaultPrevented).toBe(true)
    expect(area()).toHaveAttribute("data-dragging", "accept")
    drag("dragLeave", area(), [pdf()])
    expect(area()).not.toHaveAttribute("data-dragging")
    drag("dragEnter", area(), [zip()])
    expect(area()).toHaveAttribute("data-dragging", "reject")
    drag("drop", area(), [zip()])
    expect(area()).not.toHaveAttribute("data-dragging")
  })

  it("does nothing while disabled", async () => {
    const user = userEvent.setup()
    const onFilesAccepted = vi.fn()
    render(<Artwork disabled onFilesAccepted={onFilesAccepted} />)
    const click = vi.spyOn(input(), "click")
    expect(area()).toHaveAttribute("aria-disabled", "true")
    expect(area()).toHaveAttribute("tabindex", "-1")
    await user.click(area())
    drag("drop", area(), [pdf()])
    expect(click).not.toHaveBeenCalled()
    expect(onFilesAccepted).not.toHaveBeenCalled()
  })

  it("gives a form the accepted files when named", () => {
    render(
      <form>
        <Artwork name="artwork" multiple />
      </form>,
    )
    drag("drop", area(), [pdf("cover.pdf"), zip()])
    expect(input()).toHaveAttribute("name", "artwork")
    if (typeof DataTransfer !== "undefined")
      expect([...input().files!].map((file) => file.name)).toEqual(["cover.pdf"])
  })

  it("lifts its icon while files it takes are over it, unless motion is reduced", async () => {
    const style = await styleFor(sources)
    render(<Artwork />)
    drag("dragEnter", area(), [pdf()])
    const icon = area().querySelector("[data-slot=file-drop-zone-icon]")!
    expect(style(icon).translate).toBe("var(--tw-translate-x) var(--tw-translate-y)")
    expect(style(icon)["--tw-translate-y"]).toBe("calc(var(--motion-distance) * -1)")
  })

  it("draws its area from --file-drop-zone-radius, following the card", async () => {
    const style = await styleFor(sources)
    render(<Artwork />)
    expect(style(area())["border-radius"]).toBe(
      "var(--file-drop-zone-radius, var(--card-radius, calc(var(--radius) * 1.4)))",
    )
  })

  it("formats sizes in words", () => {
    expect(formatBytes(50_000_000, "en")).toBe("50 MB")
    expect(formatBytes(2_500_000, "en")).toBe("2.5 MB")
    expect(formatBytes(512, "en")).toBe("512 bytes")
  })

  it("gives the area an upload icon and a line of text by default", () => {
    render(
      <FileDropZone>
        <FileDropZoneArea />
      </FileDropZone>,
    )
    expect(screen.getByRole("button")).toHaveTextContent("Drop files here, or click to browse")
    expect(screen.getByRole("button").querySelector("svg")).not.toBeNull()
  })
})
