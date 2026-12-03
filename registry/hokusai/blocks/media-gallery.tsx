import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon } from "lucide-react"

import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { Artwork } from "@/components/blocks/artwork"

const photos = [
  { id: "p1", name: "Cover, press check", detail: "Dec 4 · Ren Okada" },
  { id: "p2", name: "Spot orange drawdown", detail: "Dec 3 · Ana Ferreira" },
  { id: "p3", name: "Signature 3, sheet 1", detail: "Dec 4 · Sol Bianchi" },
  { id: "p4", name: "Spread, pages 12 and 13", detail: "Dec 2 · Ana Ferreira" },
  { id: "p5", name: "Binding test", detail: "Dec 1 · Lena Park" },
  { id: "p6", name: "Foil sample", detail: "Nov 29 · Lena Park" },
  { id: "p7", name: "Pallet, advance copies", detail: "Dec 6 · Sol Bianchi" },
  { id: "p8", name: "Endpaper colour", detail: "Nov 27 · Mika Tanaka" },
]

/**
 * A grid of images that open in a lightbox with previous and next, each selectable for a bulk
 * download. Two columns on phones, up to four on wide screens.
 */
export function MediaGallery() {
  const [open, setOpen] = React.useState<number | null>(null)
  const [selected, setSelected] = React.useState<string[]>([])
  const [size, setSize] = React.useState("large")
  const current = open === null ? null : photos[open]!
  return (
    <Card>
      <CardHeader>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
        <CardTitle render={<h2 />}>Press photos</CardTitle>
        <CardDescription>
          {selected.length
            ? `${selected.length} selected`
            : `${photos.length} photos from the Autumn catalogue run`}
        </CardDescription>
        <CardAction className="flex gap-2">
          {selected.length ? (
            <Button size="sm" variant="outline">
              <DownloadIcon aria-hidden />
              Download
            </Button>
          ) : (
            <ToggleGroup
              value={[size]}
              onValueChange={(value) => value[0] && setSize(value[0])}
              aria-label="Thumbnail size"
              size="sm"
            >
              <ToggleGroupItem value="large">Large</ToggleGroupItem>
              <ToggleGroupItem value="small">Small</ToggleGroupItem>
            </ToggleGroup>
          )}
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul
          className={cn(
            "grid gap-3",
            size === "large"
              ? "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6",
          )}
        >
          {photos.map((photo, index) => {
            const isSelected = selected.includes(photo.id)
            return (
              <li key={photo.id} className="group/photo relative flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => setOpen(index)}
                  className={cn(
                    "overflow-hidden rounded-lg border focus-ring transition-[box-shadow,border-color] duration-fast ease-standard outline-none hover:shadow-raised",
                    isSelected && "border-ring ring-2 ring-ring",
                  )}
                  aria-label={`Open ${photo.name}`}
                >
                  <AspectRatio ratio={4 / 3}>
                    <Artwork
                      seed={index}
                      className="transition-[scale] duration-base ease-standard group-hover/photo:scale-[1.03] motion-reduce:group-hover/photo:scale-100"
                    />
                  </AspectRatio>
                </button>
                <Checkbox
                  aria-label={`Select ${photo.name}`}
                  checked={isSelected}
                  onCheckedChange={(checked) =>
                    setSelected((list) =>
                      checked ? [...list, photo.id] : list.filter((id) => id !== photo.id),
                    )
                  }
                  className={cn(
                    "absolute start-2 top-2 bg-card shadow-control transition-opacity duration-fast ease-standard",
                    !isSelected &&
                      selected.length === 0 &&
                      "opacity-0 group-hover/photo:opacity-100 focus-visible:opacity-100",
                  )}
                />
                {size === "large" ? (
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{photo.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{photo.detail}</span>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      </CardContent>
      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent className="max-w-[min(56rem,calc(100vw-2rem))] gap-4">
          {current && open !== null ? (
            <>
              <div className="overflow-hidden rounded-lg border">
                <AspectRatio ratio={4 / 3}>
                  <Artwork seed={open} />
                </AspectRatio>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <DialogHeader className="gap-0.5">
                  <DialogTitle>{current.name}</DialogTitle>
                  <DialogDescription>
                    {current.detail} · {open + 1} of {photos.length}
                  </DialogDescription>
                </DialogHeader>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Previous photo"
                    onClick={() => setOpen((open + photos.length - 1) % photos.length)}
                  >
                    <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Next photo"
                    onClick={() => setOpen((open + 1) % photos.length)}
                  >
                    <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
                  </Button>
                  <Button>
                    <DownloadIcon aria-hidden />
                    Download
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Card>
  )
}

/** The gallery with room around it, as on a run's files tab. */
export function MediaGalleryExample() {
  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-8">
      <MediaGallery />
    </div>
  )
}
