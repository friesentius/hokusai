"use client"

import * as React from "react"
import { CheckIcon, FileImageIcon, FileTextIcon, RotateCwIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  FileDropZone,
  FileDropZoneArea,
  FileDropZoneDescription,
  FileDropZoneErrors,
  FileDropZoneIcon,
  FileDropZoneTitle,
  formatBytes,
} from "@/components/ui/file-drop-zone"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface Upload {
  id: string
  name: string
  size: string
  progress: number
  status: "uploading" | "done" | "error"
  error?: string
}

const startingUploads: Upload[] = [
  { id: "u1", name: "autumn-catalogue-text.pdf", size: "64.2 MB", progress: 100, status: "done" },
  {
    id: "u2",
    name: "autumn-catalogue-cover-v4.pdf",
    size: "18.9 MB",
    progress: 46,
    status: "uploading",
  },
  {
    id: "u3",
    name: "page-12-orange.tif",
    size: "48.3 MB",
    progress: 0,
    status: "error",
    error: "The connection dropped partway through. Try again.",
  },
]

/**
 * A drop zone for the print files, which is also the button for the file picker, and the files on
 * their way below it: progress while uploading, a tick when done, and the reason with a retry when
 * one fails. Files the zone turns away (wrong type, too large) are listed under it.
 */
export function FileUpload() {
  const [uploads, setUploads] = React.useState(startingUploads)

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setUploads((list) =>
        list.map((upload) =>
          upload.status !== "uploading"
            ? upload
            : upload.progress >= 100
              ? { ...upload, status: "done" }
              : { ...upload, progress: Math.min(100, upload.progress + 7) },
        ),
      )
    }, 400)
    return () => window.clearInterval(timer)
  }, [])

  const add = (files: File[]) =>
    setUploads((list) => [
      ...files.map((file, index) => ({
        id: `${Date.now()}-${index}`,
        name: file.name,
        size: formatBytes(file.size),
        progress: 0,
        status: "uploading" as const,
      })),
      ...list,
    ])

  return (
    <Card>
      <CardHeader>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
        <CardTitle render={<h2 />}>Print files</CardTitle>
        <CardDescription>
          PDF/X-4 or TIFF, up to 150 MB each. Files go to prepress for a check.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <FileDropZone
          accept="application/pdf,image/tiff"
          maxSize={150_000_000}
          multiple
          onFilesAccepted={add}
        >
          <FileDropZoneArea>
            <FileDropZoneIcon />
            <FileDropZoneTitle>Drop print files here, or click to browse</FileDropZoneTitle>
            <FileDropZoneDescription>PDF or TIFF, up to 150 MB each</FileDropZoneDescription>
          </FileDropZoneArea>
          <FileDropZoneErrors />
        </FileDropZone>
        <ul className="flex flex-col gap-2" aria-label="Uploads">
          {uploads.map((upload) => (
            <li
              key={upload.id}
              className={cn(
                "flex items-center gap-3 rounded-lg border px-3 py-2.5",
                upload.status === "error" && "border-destructive/60",
              )}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                {upload.name.endsWith(".pdf") ? (
                  <FileTextIcon aria-hidden className="size-4" />
                ) : (
                  <FileImageIcon aria-hidden className="size-4" />
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm font-medium">{upload.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {upload.status === "uploading"
                      ? `${upload.progress}% of ${upload.size}`
                      : upload.size}
                  </span>
                </div>
                {upload.status === "uploading" ? (
                  <Progress value={upload.progress} aria-label={`Uploading ${upload.name}`} />
                ) : null}
                {upload.status === "error" ? (
                  <p className="text-[0.8125rem] text-destructive">{upload.error}</p>
                ) : null}
                {upload.status === "done" ? (
                  <p className="text-[0.8125rem] text-muted-foreground">
                    Uploaded · waiting for preflight
                  </p>
                ) : null}
              </div>
              {upload.status === "done" ? (
                <span className="flex size-6 items-center justify-center rounded-pill bg-success text-success-foreground">
                  <CheckIcon aria-hidden className="size-3.5 stroke-3" />
                  <span className="sr-only">Uploaded</span>
                </span>
              ) : upload.status === "error" ? (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Retry ${upload.name}`}
                  onClick={() =>
                    setUploads((list) =>
                      list.map((each) =>
                        each.id === upload.id
                          ? { ...each, status: "uploading", progress: 0, error: undefined }
                          : each,
                      ),
                    )
                  }
                >
                  <RotateCwIcon aria-hidden />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Cancel ${upload.name}`}
                  onClick={() => setUploads((list) => list.filter((each) => each.id !== upload.id))}
                >
                  <XIcon aria-hidden />
                </Button>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

/** The upload card in a page's column. */
export function FileUploadExample() {
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <FileUpload />
    </div>
  )
}
