import { useEffect, useState, type ReactNode } from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { FileTextIcon, ImageIcon, LayoutGridIcon, PrinterIcon, TruckIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid"
import { BorderBeam } from "@/components/ui/border-beam"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Chart } from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Composer,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
} from "@/components/ui/composer"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Field, FieldItem, FieldLabel, Fieldset, FieldsetLegend } from "@/components/ui/field"
import {
  FileDropZone,
  FileDropZoneArea,
  FileDropZoneDescription,
  FileDropZoneIcon,
  FileDropZoneTitle,
} from "@/components/ui/file-drop-zone"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { LoadingState } from "@/components/ui/loading-state"
import { MagicCard } from "@/components/ui/magic-card"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton, SkeletonAvatar, SkeletonText } from "@/components/ui/skeleton"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"
import { SortableHandle, SortableItem, SortableList } from "@/components/ui/sortable-list"
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/toast"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

import type { DefaultsComponent, ProjectDefaults } from "../../../../registry/defaults.ts"
import { useProjectDefaults } from "../defaults-store.ts"
import { usePortalContainer } from "../preview/portal.ts"
import { useSorted } from "../preview/sort.ts"
import { formatDefault, valueOf } from "./state.ts"

/** A heading for a part of the preview. */
export function PreviewHeading({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <div className="flex max-w-2xl flex-col gap-1.5">
      <h2 id={id} className="type-heading text-2xl leading-tight">
        {title}
      </h2>
      <p className="text-[0.9375rem] text-pretty text-muted-foreground">{children}</p>
    </div>
  )
}

/** The settings a tile shows, by the names the setup gives them. */
function Shows({ children }: { children: ReactNode }) {
  return <p className="text-xs text-muted-foreground">{children}</p>
}

function Tile({
  title,
  shows,
  preview,
  wide,
  children,
}: {
  title: string
  shows: ReactNode
  /** The slugs of the components the tile shows, which the Components step goes to. */
  preview: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      data-preview={preview}
      className={`@container flex min-w-0 flex-col gap-4 rounded-card border bg-card p-5 text-card-foreground ${wide ? "@3xl:col-span-2" : ""}`}
    >
      <div className="flex flex-col gap-0.5">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Shows>{shows}</Shows>
      </div>
      {children}
    </section>
  )
}

/*
 * A stage holds one floating surface, open, as a picture: its transform makes it the containing
 * block of the surface's fixed positioning, so a sheet or a toast sits at the stage's edge rather
 * than the window's, and inert keeps it out of the way of focus and the pointer.
 */
function Stage({
  title,
  shows,
  preview,
  children,
}: {
  title: string
  shows: ReactNode
  /** The slug of the component the stage shows, which the Components step goes to. */
  preview: string
  /** `seen` turns true once the whole stage has been on screen, and stays true. */
  children: (container: HTMLDivElement, seen: boolean) => ReactNode
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!container || seen) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setSeen(true)
      },
      { threshold: 1 },
    )
    observer.observe(container)
    return () => observer.disconnect()
  }, [container, seen])
  return (
    <figure data-preview={preview} className="flex min-w-0 flex-col gap-2 rounded-card">
      <div
        ref={setContainer}
        inert
        className="relative h-72 [transform:translateZ(0)] overflow-hidden rounded-card border bg-background"
      >
        <div aria-hidden className="flex flex-col gap-2.5 p-5">
          <span className="h-3 w-2/5 rounded-full bg-muted" />
          <span className="h-2.5 w-4/5 rounded-full bg-muted" />
          <span className="h-2.5 w-3/5 rounded-full bg-muted" />
          <span className="h-2.5 w-2/3 rounded-full bg-muted" />
        </div>
        {container ? children(container, seen) : null}
      </div>
      <figcaption className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        <Shows>{shows}</Shows>
      </figcaption>
    </figure>
  )
}

const sampleToasts = [
  { title: "Courier booked for Friday", type: undefined },
  { title: "Munken Pure is running low", type: "warning" },
  { title: "Plates are being made", type: undefined },
  { title: "Proof 3 approved", type: "success" },
] as const

/** Toasts that stay, in their own stage, so the stack limit shows at once. */
function ToastStage({ container, limit }: { container: HTMLElement; limit?: number }) {
  const [manager] = useState(() => ToastPrimitive.createToastManager())
  useEffect(() => {
    const ids = sampleToasts.map((each) =>
      manager.add({ title: each.title, ...(each.type ? { type: each.type } : {}) }),
    )
    return () => ids.forEach((id) => manager.close(id))
  }, [manager])
  return (
    <Toaster
      toastManager={manager}
      container={container}
      limit={limit}
      timeout={0}
      className="end-4 bottom-4 w-[calc(100%-2rem)] sm:end-4 sm:bottom-4 sm:w-[calc(100%-2rem)]"
    />
  )
}

const papers = [
  { value: "munken", label: "Munken Pure 120 gsm" },
  { value: "arctic", label: "Arctic Volume White 115 gsm" },
  { value: "fedrigoni", label: "Fedrigoni Arena Natural 140 gsm" },
]

/** A default's value as the setup's controls name it. */
function shown(defaults: ProjectDefaults, component: DefaultsComponent, prop: string): string {
  const key = { component, prop }
  return formatDefault(key, valueOf(defaults, key)).toLowerCase()
}

/** Every floating surface open at once, each in its own stage. */
/**
 * The floating surfaces, held open. Without `pinned` every component leaves its defaults out
 * and reads the project's defaults module, as in a project; with it, each is passed the pinned
 * value, as the Before side of a refresh shows the defaults a project has now.
 */
export function FloatingSurfaces({ pinned }: { pinned?: ProjectDefaults }) {
  const live = useProjectDefaults()
  const s = pinned ?? live
  const d = pinned
  return (
    <div className="@container flex flex-col gap-5">
      <div className="grid gap-5">
        <Stage
          title="Sheet"
          preview="sheet"
          shows={`Default side: ${shown(s, "sheet", "side")}. Width, corners and edge.`}
        >
          {(container) => (
            <Sheet open modal={false}>
              <SheetContent container={container} side={d?.sheet.side} initialFocus={false}>
                <SheetHeader>
                  <SheetTitle>Job ticket</SheetTitle>
                  <SheetDescription>Hokuto Offset prints from it.</SheetDescription>
                </SheetHeader>
                <SheetBody className="text-sm">2,400 copies, A5, section sewn.</SheetBody>
              </SheetContent>
            </Sheet>
          )}
        </Stage>
        <Stage title="Dialog" preview="dialog" shows="Corners, shadow and width.">
          {(container) => (
            <Dialog open modal={false}>
              <DialogContent container={container} initialFocus={false}>
                <DialogHeader>
                  <DialogTitle>Approve proof 3?</DialogTitle>
                  <DialogDescription>The print run starts tomorrow.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" size={d?.button.size}>
                    Not yet
                  </Button>
                  <Button size={d?.button.size}>Approve</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </Stage>
        <Stage title="Drawer" preview="drawer" shows="Corners. Its width follows Dialog.">
          {(container) => (
            <Drawer open modal={false}>
              <DrawerContent container={container} initialFocus={false}>
                <DrawerHeader>
                  <DrawerTitle>Shipment HK-2291</DrawerTitle>
                  <DrawerDescription>Left the dock on Tuesday.</DrawerDescription>
                </DrawerHeader>
              </DrawerContent>
            </Drawer>
          )}
        </Stage>
      </div>
      <div className="grid gap-5 @xl:grid-cols-2">
        <Stage
          title="Popover"
          preview="popover"
          shows="Corners and shadow, which menus, tooltips and toasts share."
        >
          {(container) => (
            <div className="absolute inset-x-0 bottom-24 flex justify-center">
              <Popover open modal={false}>
                <PopoverTrigger render={<Button variant="outline" size={d?.button.size} />}>
                  Delivery
                </PopoverTrigger>
                <PopoverContent container={container} side="top" initialFocus={false}>
                  <PopoverHeader>
                    <PopoverTitle>Friday, by courier</PopoverTitle>
                    <PopoverDescription>Kamakura Bindery signs for it.</PopoverDescription>
                  </PopoverHeader>
                </PopoverContent>
              </Popover>
            </div>
          )}
        </Stage>
        <Stage
          title="Select"
          preview="select"
          shows={`Default size: ${shown(s, "select", "size")}. The list's corners and shadow.`}
        >
          {(container, seen) => (
            <div className="absolute inset-x-0 top-14 flex justify-center px-5">
              {/* Opening scrolls the chosen item into view, which would scroll the page to an
                  off-screen stage, so the list opens once the whole stage is on screen. */}
              <Select items={papers} defaultValue="munken" open={seen} modal={false}>
                <SelectTrigger size={d?.select.size} className="w-60" aria-label="Paper">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={container} alignItemWithTrigger={false}>
                  {papers.map((paper) => (
                    <SelectItem key={paper.value} value={paper.value}>
                      {paper.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </Stage>
        <Stage
          title="Tooltip"
          preview="tooltip"
          shows={`Default side: ${shown(s, "tooltip", "side")}. ${s.tooltip.delay === 0 ? "Opens at once" : `Opens after ${shown(s, "tooltip", "delay")}`} on hover.`}
        >
          {(container) => (
            <div className="absolute inset-0 flex items-center justify-center pt-10">
              <Tooltip open>
                <TooltipTrigger render={<Button size={d?.button.size} />}>
                  <PrinterIcon aria-hidden />
                  Send to press
                </TooltipTrigger>
                <TooltipContent container={container} side={d?.tooltip.side}>
                  Hokuto Offset starts within a day
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </Stage>
        <Stage
          title="Toasts"
          preview="toast"
          shows={`Up to ${s.toast.limit} at once; each stays ${shown(s, "toast", "timeout")}. Four are sent here.`}
        >
          {(container) => <ToastStage container={container} limit={d?.toast.limit} />}
        </Stage>
      </div>
    </div>
  )
}

const runs = [
  { id: "autumn", name: "Autumn catalogue", client: "Kamakura Bindery", pages: 96 },
  { id: "atlas", name: "Harbour atlas", client: "Kanagawa Freight", pages: 64 },
  { id: "menu", name: "Winter menu", client: "Hokuto Offset", pages: 12 },
  { id: "annual", name: "Annual report", client: "Kanagawa Freight", pages: 48 },
]

function RunsTable() {
  const [sorted, sortBy] = useSorted(runs, { key: "pages", direction: "descending" })
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead {...sortBy("name")}>Run</TableHead>
          <TableHead className="hidden @sm:table-cell">Client</TableHead>
          <TableHead className="text-end" {...sortBy("pages")}>
            Pages
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((run) => (
          <TableRow key={run.id}>
            <TableCell className="font-medium">{run.name}</TableCell>
            <TableCell className="hidden @sm:table-cell">{run.client}</TableCell>
            <TableCell className="text-end tabular-nums">{run.pages}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const sheets = [
  { month: "Jul", offset: 198, digital: 102 },
  { month: "Aug", offset: 205, digital: 97 },
  { month: "Sep", offset: 213, digital: 109 },
  { month: "Oct", offset: 246, digital: 118 },
  { month: "Nov", offset: 262, digital: 126 },
  { month: "Dec", offset: 231, digital: 113 },
]

const queue = ["Autumn catalogue", "Harbour atlas", "Winter menu"]

const spreads = ["Cover", "Spread 2-3", "Spread 4-5", "Spread 6-7"]

/** Every other component a setting reaches, each wearing its tokens. */
/** Every other component with a setting; `pinned` as for FloatingSurfaces. */
export function TokenGallery({ pinned }: { pinned?: ProjectDefaults }) {
  useProjectDefaults()
  const d = pinned
  const portal = usePortalContainer()
  const [order, setOrder] = useState(queue)
  const [step, setStep] = useState(1)
  return (
    <div className="@container">
      <div className="grid gap-5 @3xl:grid-cols-2">
        <Tile
          title="Form controls"
          preview="checkbox radio-group slider progress"
          shows="The corners of Checkbox, Radio group, Slider and Progress."
        >
          <div className="grid gap-6 @md:grid-cols-2">
            <Field>
              <Fieldset>
                <FieldsetLegend>Finishing</FieldsetLegend>
                <FieldItem>
                  <Checkbox defaultChecked />
                  <FieldLabel>Spot UV</FieldLabel>
                </FieldItem>
                <FieldItem>
                  <Checkbox />
                  <FieldLabel>Foil</FieldLabel>
                </FieldItem>
              </Fieldset>
            </Field>
            <Field>
              <Fieldset render={<RadioGroup defaultValue="courier" />}>
                <FieldsetLegend>Delivery</FieldsetLegend>
                <FieldItem>
                  <RadioGroupItem value="courier" />
                  <FieldLabel>Courier</FieldLabel>
                </FieldItem>
                <FieldItem>
                  <RadioGroupItem value="pickup" />
                  <FieldLabel>Pick up</FieldLabel>
                </FieldItem>
              </Fieldset>
            </Field>
            <Slider defaultValue={70} format={{ style: "unit", unit: "percent" }}>
              <SliderLabel>Ink density</SliderLabel>
              <SliderValue />
            </Slider>
            <Progress value={64}>
              <ProgressLabel>Plates made</ProgressLabel>
              <ProgressValue />
            </Progress>
          </div>
        </Tile>

        <Tile title="Table" preview="table" shows="Rows and sorting. Press a heading to sort.">
          <RunsTable />
        </Tile>

        <Tile title="Alert" preview="alert" shows="Corners.">
          <Alert variant="warning">
            <AlertTitle>Munken Pure 120 gsm is running low</AlertTitle>
            <AlertDescription>420 sheets left, enough for this run.</AlertDescription>
          </Alert>
        </Tile>

        <Tile title="Stepper" preview="stepper" shows="The corners of each step.">
          <Stepper value={step} onValueChange={setStep} aria-label="Proof">
            {["Upload", "Proof", "Press"].map((title, index, all) => (
              <StepperItem key={title} step={index}>
                <StepperTrigger>
                  <StepperIndicator />
                  <StepperTitle>{title}</StepperTitle>
                </StepperTrigger>
                {index < all.length - 1 ? <StepperSeparator /> : null}
              </StepperItem>
            ))}
          </Stepper>
        </Tile>

        <Tile
          title="Loading"
          preview="skeleton loading-state"
          shows="Skeleton corners and sweep, and the corners of Loading state's dots."
        >
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <SkeletonAvatar />
              <SkeletonText lines={2} />
            </div>
            <Skeleton className="h-16 w-full" />
            <LoadingState label="Preparing the print file" />
          </div>
        </Tile>

        <Tile
          title="Keys and scrolling"
          preview="kbd scroll-area"
          shows="The corners of Kbd and of the Scroll area thumb."
        >
          <div className="flex flex-col gap-4">
            <span className="flex flex-wrap items-center gap-2 text-sm">
              Search with
              <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            </span>
            <ScrollArea className="h-32 rounded-md border">
              <ScrollAreaViewport>
                <ul className="flex flex-col p-3 text-sm">
                  {[...runs, ...runs].map((run, index) => (
                    <li key={`${run.id}-${index}`} className="py-1.5">
                      {run.name}
                    </li>
                  ))}
                </ul>
              </ScrollAreaViewport>
              <ScrollAreaScrollbar keepMounted className="opacity-100">
                <ScrollAreaThumb />
              </ScrollAreaScrollbar>
            </ScrollArea>
          </div>
        </Tile>

        <Tile title="File drop zone" preview="file-drop-zone" shows="Corners.">
          <FileDropZone accept="application/pdf" multiple>
            <FileDropZoneArea>
              <FileDropZoneIcon />
              <FileDropZoneTitle>Drop artwork here</FileDropZoneTitle>
              <FileDropZoneDescription>PDF, up to 50 MB.</FileDropZoneDescription>
            </FileDropZoneArea>
          </FileDropZone>
        </Tile>

        <Tile
          title="Sortable list"
          preview="sortable-list"
          shows="The corners of each row. Drag a handle to reorder."
        >
          <SortableList value={order} onValueChange={setOrder} aria-label="Print queue">
            {order.map((name) => (
              <SortableItem key={name} value={name} label={name}>
                <SortableHandle />
                <span className="flex-1 text-sm font-medium">{name}</span>
              </SortableItem>
            ))}
          </SortableList>
        </Tile>

        <Tile title="Composer" preview="composer" shows="Corners.">
          <Composer onSubmit={() => {}}>
            <ComposerInput placeholder="Ask about the print run" aria-label="Message" />
            <ComposerFooter>
              <ComposerTools />
              <ComposerSubmit />
            </ComposerFooter>
          </Composer>
        </Tile>

        <Tile
          title="Carousel"
          preview="carousel"
          shows="How Previous and Next move on hover and press."
        >
          <Carousel aria-label="Proof pages" className="mx-auto w-full max-w-sm px-12">
            <CarouselContent>
              {spreads.map((spread) => (
                <CarouselItem
                  key={spread}
                  className="flex h-28 items-center justify-center rounded-md border bg-muted text-sm text-muted-foreground"
                >
                  {spread}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </Tile>

        <Tile
          title="Effects"
          preview="border-beam magic-card"
          shows="Border beam corners, and the glow size of Magic card on hover."
        >
          <div className="grid gap-4 @md:grid-cols-2">
            <Card className="relative overflow-hidden" size={d?.card.size}>
              <BorderBeam />
              <CardHeader>
                <CardTitle>Proof 3</CardTitle>
                <CardDescription>Ready for review</CardDescription>
              </CardHeader>
            </Card>
            <MagicCard size={d?.card.size}>
              <CardHeader>
                <CardTitle>Spring catalogue</CardTitle>
                <CardDescription>Hover for the glow</CardDescription>
              </CardHeader>
            </MagicCard>
          </div>
        </Tile>

        <Tile title="Chart" preview="chart" shows="Bar corners and bar shadow." wide>
          <Chart
            type="bar"
            aria-label="Thousands of sheets printed a month, by press"
            data={sheets}
            index="month"
            indexLabel="Month"
            series={[
              { key: "offset", label: "Offset" },
              { key: "digital", label: "Digital" },
            ]}
          />
        </Tile>

        <Tile title="Bento grid" preview="bento-grid" shows="Row height." wide>
          <BentoGrid className="grid-cols-1 @lg:grid-cols-3">
            <BentoCard
              className="col-span-1 @lg:col-span-2"
              icon={<LayoutGridIcon />}
              title="Layouts"
              description="Every spread of the catalogue, at a glance."
            />
            <BentoCard
              className="col-span-1"
              icon={<ImageIcon />}
              title="Images"
              description="All 312, checked at 300 dpi."
            />
          </BentoGrid>
        </Tile>

        <Tile
          title="Sidebar"
          preview="sidebar"
          shows="Width. On a phone it is a sheet: press the trigger to open it."
          wide
        >
          <SidebarProvider className="h-72 min-h-0 w-full overflow-hidden rounded-card border">
            <Sidebar collapsible="icon" className="h-full" container={portal}>
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>Studio</SidebarGroupLabel>
                  <SidebarMenu>
                    {[
                      [PrinterIcon, "Print runs"],
                      [FileTextIcon, "Proofs"],
                      [TruckIcon, "Deliveries"],
                    ].map(([Icon, label]) => {
                      const ItemIcon = Icon as typeof PrinterIcon
                      return (
                        <SidebarMenuItem key={label as string}>
                          <SidebarMenuButton isActive={label === "Print runs"}>
                            <ItemIcon aria-hidden />
                            <span>{label as string}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
            <SidebarInset className="min-h-0">
              <div className="flex items-center gap-2 border-b p-3">
                <SidebarTrigger />
                <span className="truncate text-sm font-medium">Print runs</span>
              </div>
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
                Page content
              </div>
            </SidebarInset>
          </SidebarProvider>
        </Tile>
      </div>
    </div>
  )
}
