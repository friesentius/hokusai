import { useEffect, useRef, useState, type ReactNode } from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import {
  ArchiveIcon,
  ArrowRightIcon,
  BoldIcon,
  CalendarDaysIcon,
  CheckIcon,
  ClockIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  LinkIcon,
  PaperclipIcon,
  SendIcon,
  SlidersHorizontalIcon,
  InfoIcon,
  ItalicIcon,
  LayoutDashboardIcon,
  LayoutGridIcon,
  ListIcon,
  ListFilterIcon,
  LogOutIcon,
  Maximize2Icon,
  PlusIcon,
  RotateCcwIcon,
  RotateCwIcon,
  SearchIcon,
  SettingsIcon,
  Share2Icon,
  TextAlignCenterIcon,
  TextAlignEndIcon,
  TextAlignStartIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UnderlineIcon,
  UsersIcon,
  XIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { BorderBeam } from "@/components/ui/border-beam"
import { Button, buttonVariants } from "@/components/ui/button"
import { ShimmerButton } from "@/components/ui/shimmer-button"
import { RainbowButton } from "@/components/ui/rainbow-button"
import { AuroraText } from "@/components/ui/aurora-text"
import { RetroGrid } from "@/components/ui/retro-grid"
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern"
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button"
import { NumberTicker } from "@/components/ui/number-ticker"
import { StreamingText } from "@/components/ui/streaming-text"
import { MagicCard } from "@/components/ui/magic-card"
import { ToolChips } from "@/components/ui/tool-chips"
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid"
import { LoadingState } from "@/components/ui/loading-state"
import { ThinkingState } from "@/components/ui/thinking-state"
import { TaskRow, TaskRows } from "@/components/ui/task-rows"
import { ApprovalCard } from "@/components/ui/approval-card"
import { PromptBar } from "@/components/ui/prompt-bar"
import { Alert, AlertAction, AlertClose, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"
import { Chip, ChipGroup } from "@/components/ui/chip"
import { Chart, type ChartRow } from "@/components/ui/chart"
import {
  FileDropZone,
  FileDropZoneArea,
  FileDropZoneDescription,
  FileDropZoneErrors,
  FileDropZoneIcon,
  FileDropZoneTitle,
  formatBytes,
} from "@/components/ui/file-drop-zone"
import { SortableHandle, SortableItem, SortableList } from "@/components/ui/sortable-list"
import {
  Composer,
  ComposerAttachments,
  ComposerButton,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
} from "@/components/ui/composer"
import { TextAnimate } from "@/components/ui/text-animate"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { HoverCard, HoverCardTrigger } from "@/components/ui/hover-card"
import { ContextMenu, ContextMenuTrigger } from "@/components/ui/context-menu"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { PaginationBar } from "@/components/ui/pagination-bar"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldItem,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu"
import { Menubar, MenubarTrigger } from "@/components/ui/menubar"
import {
  OneTimeCodeInput,
  OneTimeCodeInputSeparator,
  OneTimeCodeInputSlot,
} from "@/components/ui/one-time-code-input"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkTrigger,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import {
  Popover,
  PopoverClose,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import {
  Select,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton, SkeletonAvatar, SkeletonText } from "@/components/ui/skeleton"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableSortMotion,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { Textarea } from "@/components/ui/textarea"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Marquee } from "@/components/ui/marquee"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Calendar } from "@/components/ui/calendar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteShortcut,
} from "@/components/ui/command-palette"
import { DatePicker } from "@/components/ui/date-picker"
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipTrigger, type TooltipContentProps } from "@/components/ui/tooltip"

import { CancelRunDialog, InviteDialog } from "./InContextSection.tsx"
import {
  PreviewAlertDialogContent,
  PreviewComboboxContent,
  PreviewCommandPaletteContent,
  PreviewContextMenuContent,
  PreviewDrawerContent,
  PreviewHoverCardContent,
  PreviewMenuContent,
  PreviewMenuSubContent,
  PreviewNavigationMenuPopup,
  PreviewPopoverContent,
  PreviewSelectContent,
  PreviewSheetContent,
  PreviewSidebar,
  PreviewTooltipContent,
} from "./kit.tsx"
import { useBlockTitles } from "./page.ts"
import { PortalContext, usePortalContainer } from "./portal.ts"
import { useSorted } from "./sort.ts"

const variants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "success",
  "warning",
  "link",
] as const
const variantLabels: Record<(typeof variants)[number], string> = {
  default: "Continue",
  secondary: "Continue",
  outline: "Continue",
  ghost: "Continue",
  destructive: "Delete",
  success: "Approve",
  warning: "Submit anyway",
  link: "Learn more",
}
const sizes = ["sm", "default", "lg"] as const

/**
 * One component's examples in a card. On the component's own page, the page
 * heading names it, so the card keeps only the note on how to try it.
 */
function Block({
  id,
  title,
  note,
  children,
}: {
  id: string
  title: string
  note: string
  children: ReactNode
}) {
  const titled = useBlockTitles()
  return (
    <Card id={id} className="scroll-mt-6 gap-0 py-0">
      <CardHeader className="gap-1 border-b py-4">
        {titled ? <CardTitle className="text-base">{title}</CardTitle> : null}
        <CardDescription className="text-[0.8125rem]">{note}</CardDescription>
      </CardHeader>
      <CardContent className="py-6">{children}</CardContent>
    </Card>
  )
}

function Example({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

export function ButtonsBlock() {
  return (
    <Block
      id="component-button"
      title="Button"
      note="Eight variants in three sizes, with icons, icon-only, disabled and loading. Press one to feel the preset; press Save to see it load at the same width."
    >
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[auto_minmax(0,1fr)]">
        <div className="-mx-6 overflow-x-auto px-6 lg:mx-0 lg:overflow-visible lg:px-0">
          <div className="grid w-max grid-cols-[6rem_repeat(3,auto)] items-center gap-x-4 gap-y-4">
            <span />
            {sizes.map((size) => (
              <span key={size} className="text-xs text-muted-foreground">
                {size}
              </span>
            ))}
            {variants.map((variant) => (
              <div key={variant} className="contents">
                <span className="text-[0.8125rem] text-muted-foreground">{variant}</span>
                {sizes.map((size) => (
                  <div key={size}>
                    <Button variant={variant} size={size}>
                      {variantLabels[variant]}
                    </Button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-7 lg:border-l lg:pl-12">
          <Example label="With icons">
            <Button>
              <DownloadIcon aria-hidden />
              Export
            </Button>
            <Button variant="outline">
              Next step
              <ArrowRightIcon aria-hidden />
            </Button>
          </Example>
          <Example label="Icon only">
            <Button variant="secondary" size="icon" aria-label="Add">
              <PlusIcon aria-hidden />
            </Button>
            <Button variant="outline" size="icon" aria-label="Search">
              <SearchIcon aria-hidden />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Delete">
              <Trash2Icon aria-hidden />
            </Button>
            <Button size="icon-sm" variant="outline" aria-label="Add small">
              <PlusIcon aria-hidden />
            </Button>
          </Example>
          <Example label="Disabled">
            <Button disabled>Publish</Button>
            <Button variant="outline" disabled>
              Archive
            </Button>
          </Example>
          <Example label="Loading">
            <LoadingButton />
            <Button variant="outline" loading>
              <DownloadIcon aria-hidden />
              Export
            </Button>
          </Example>
          <Example label="Link styled as a button: still a link">
            <a
              href="#scorecards-new"
              onClick={(event) => event.preventDefault()}
              className={buttonVariants({ variant: "outline" })}
            >
              New scorecard
            </a>
            <a
              href="#docs"
              onClick={(event) => event.preventDefault()}
              className={buttonVariants({ variant: "link" })}
            >
              Docs
            </a>
          </Example>
        </div>
      </div>
    </Block>
  )
}

/** Loads for a moment when pressed, keeping its width, as a save would. */
function LoadingButton() {
  const [saving, setSaving] = useState(false)
  return (
    <Button
      loading={saving}
      onClick={() => {
        setSaving(true)
        window.setTimeout(() => setSaving(false), 1500)
      }}
    >
      Save changes
    </Button>
  )
}

export function InputsBlock() {
  return (
    <Block
      id="component-input"
      title="Input"
      note="Rest, filled, disabled and invalid in three sizes, each at the height of the Button beside it. Tab through to see the focus ring."
    >
      <div className="flex flex-col gap-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel>Project name</FieldLabel>
            <Input placeholder="Spring lookbook" autoComplete="off" />
            <FieldDescription>Shown on proofs and invoices.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Client</FieldLabel>
            <Input defaultValue="Kanagawa Editions" autoComplete="off" />
          </Field>
          <Field disabled>
            <FieldLabel>Print shop</FieldLabel>
            <Input defaultValue="Hokuto Offset" />
            <FieldDescription>Set by your studio owner.</FieldDescription>
          </Field>
          <Field invalid>
            <FieldLabel>Copies</FieldLabel>
            <Input defaultValue="120" inputMode="numeric" autoComplete="off" />
            <FieldError>Enter at least 250 copies for offset.</FieldError>
          </Field>
        </div>
        <div className="flex flex-col gap-3 border-t pt-6">
          <span className="text-xs text-muted-foreground">Sizes</span>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3">
            {sizes.map((size) => (
              <div key={size} className="contents">
                <span className="pe-3 text-[0.8125rem] text-muted-foreground">{size}</span>
                <Input
                  size={size}
                  aria-label={`Job name, ${size}`}
                  placeholder="Job name"
                  autoComplete="off"
                />
                <Button size={size} variant="outline">
                  Save
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Block>
  )
}

export function FieldBlock() {
  return (
    <Block
      id="component-field"
      title="Field"
      note="Label, description and error, wired by Base UI. Type a partial address and tab away to see validation."
    >
      <div className="flex flex-col gap-6">
        <Field validationMode="onBlur">
          <FieldLabel>Proof recipient</FieldLabel>
          <Input type="email" required placeholder="ren@tidewater.press" autoComplete="off" />
          <FieldDescription>We send every proof here for sign-off.</FieldDescription>
          <FieldError match="valueMissing">Enter an email address for proofs.</FieldError>
          <FieldError match="typeMismatch">
            Enter a full address, like ren@tidewater.press.
          </FieldError>
        </Field>
        <Fieldset className="border-t pt-5">
          <FieldsetLegend>Billing contact</FieldsetLegend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>First name</FieldLabel>
              <Input defaultValue="Mika" autoComplete="off" />
            </Field>
            <Field>
              <FieldLabel>Last name</FieldLabel>
              <Input defaultValue="Tanaka" autoComplete="off" />
            </Field>
          </div>
        </Fieldset>
      </div>
    </Block>
  )
}

export function TextareaBlock() {
  return (
    <Block
      id="component-textarea"
      title="Textarea"
      note="Grows with its text and shares the Input's tokens. Type into the first one to watch it grow."
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel>Note to the printer</FieldLabel>
          <Textarea placeholder="Anything the press team should know" />
          <FieldDescription>Printed on the job ticket.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Colophon</FieldLabel>
          <Textarea defaultValue="Printed by Hokuto Offset on Munken Pure 120 gsm. First edition of 2,400 copies, numbered by hand." />
        </Field>
        <Field disabled>
          <FieldLabel>Approval note</FieldLabel>
          <Textarea defaultValue="Approved by Ren Okada on proof 3." />
        </Field>
        <Field invalid>
          <FieldLabel>Back cover blurb</FieldLabel>
          <Textarea defaultValue="Forty years of woodblock prints, gathered from the archive of a small Kanagawa press, reproduced at full size with notes from the printers who cut them." />
          <FieldError>Keep the blurb under 120 characters.</FieldError>
        </Field>
      </div>
    </Block>
  )
}

const finishes = [
  { value: "spot-uv", label: "Spot UV on the cover" },
  { value: "foil", label: "Foil-stamped title" },
  { value: "shrink-wrap", label: "Shrink-wrap each copy" },
]

export function CheckboxBlock() {
  const [chosen, setChosen] = useState(["spot-uv"])
  return (
    <Block
      id="component-checkbox"
      title="Checkbox"
      note="Ticked, mixed, disabled and invalid. The parent box ticks or clears the whole group."
    >
      <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
        <Field>
          <Fieldset
            render={
              <CheckboxGroup
                value={chosen}
                onValueChange={setChosen}
                allValues={finishes.map((finish) => finish.value)}
              />
            }
          >
            <FieldsetLegend>Finishing</FieldsetLegend>
            <FieldItem>
              <Checkbox parent />
              <FieldLabel>All finishes</FieldLabel>
            </FieldItem>
            {finishes.map((finish) => (
              <FieldItem key={finish.value} className="ps-7">
                <Checkbox value={finish.value} />
                <FieldLabel>{finish.label}</FieldLabel>
              </FieldItem>
            ))}
          </Fieldset>
        </Field>
        <div className="flex flex-col gap-5">
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <FieldContent>
              <FieldLabel>Email me when the run ships</FieldLabel>
              <FieldDescription>One email per run, with the tracking link.</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal" disabled>
            <Checkbox />
            <FieldContent>
              <FieldLabel>Rush printing</FieldLabel>
              <FieldDescription>Not available for runs over 2,000 copies.</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal" invalid>
            <Checkbox />
            <FieldContent>
              <FieldLabel>I approve proof 3 for print</FieldLabel>
              <FieldError>Approve the proof before the run goes to press.</FieldError>
            </FieldContent>
          </Field>
        </div>
      </div>
    </Block>
  )
}

const stocks = [
  { value: "munken", label: "Munken Pure 120 gsm", note: "Warm white, uncoated. Our default." },
  { value: "arena", label: "Arena Natural 100 gsm", note: "Lighter, for long catalogues." },
  { value: "gmund", label: "Gmund Bier 150 gsm", note: "Out of stock until January." },
]

export function RadioBlock() {
  return (
    <Block
      id="component-radio-group"
      title="Radio group"
      note="One choice from a short list. Arrow keys move and choose; the chosen radio fills with primary."
    >
      <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
        <Field>
          <Fieldset render={<RadioGroup defaultValue="munken" />}>
            <FieldsetLegend>Paper stock</FieldsetLegend>
            {stocks.map((stock) => (
              <FieldItem key={stock.value} disabled={stock.value === "gmund"}>
                <RadioGroupItem value={stock.value} />
                <FieldContent>
                  <FieldLabel>{stock.label}</FieldLabel>
                  <FieldDescription>{stock.note}</FieldDescription>
                </FieldContent>
              </FieldItem>
            ))}
          </Fieldset>
        </Field>
        <div className="flex flex-col gap-6">
          <Field>
            <Fieldset render={<RadioGroup defaultValue="portrait" className="flex-row gap-6" />}>
              <FieldsetLegend>Orientation</FieldsetLegend>
              <FieldItem>
                <RadioGroupItem value="portrait" />
                <FieldLabel>Portrait</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="landscape" />
                <FieldLabel>Landscape</FieldLabel>
              </FieldItem>
            </Fieldset>
          </Field>
          <Field invalid>
            <Fieldset render={<RadioGroup />}>
              <FieldsetLegend>Binding</FieldsetLegend>
              <FieldItem>
                <RadioGroupItem value="perfect" />
                <FieldLabel>Perfect bound</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="saddle" />
                <FieldLabel>Saddle stitched</FieldLabel>
              </FieldItem>
            </Fieldset>
            <FieldError>Choose a binding for 96 pages.</FieldError>
          </Field>
        </div>
      </div>
    </Block>
  )
}

function SwitchRow({
  label,
  description,
  children,
  ...props
}: {
  label: string
  description: ReactNode
  children: ReactNode
  disabled?: boolean
  invalid?: boolean
}) {
  return (
    <Field orientation="horizontal" className="gap-6 py-4 first:pt-0 last:pb-0" {...props}>
      <FieldContent>
        <FieldLabel>{label}</FieldLabel>
        {description}
      </FieldContent>
      {children}
    </Field>
  )
}

export function SwitchBlock() {
  return (
    <Block
      id="component-switch"
      title="Switch"
      note="For settings that apply at once. Off reads as a field, on as primary; the thumb follows the reading direction."
    >
      <div className="flex flex-col divide-y">
        <SwitchRow
          label="Proof reminders"
          description={
            <FieldDescription>Nudge approvers after two days without a reply.</FieldDescription>
          }
        >
          <Switch defaultChecked />
        </SwitchRow>
        <SwitchRow
          label="Weekly press report"
          description={<FieldDescription>A Monday summary of every run on press.</FieldDescription>}
        >
          <Switch />
        </SwitchRow>
        <SwitchRow
          label="Auto-approve reprints"
          disabled
          description={<FieldDescription>Only the studio owner can change this.</FieldDescription>}
        >
          <Switch defaultChecked />
        </SwitchRow>
        <SwitchRow
          label="Share files with the print shop"
          invalid
          description={
            <FieldError>Turn this on so Hokuto Offset can fetch the print files.</FieldError>
          }
        >
          <Switch />
        </SwitchRow>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4">
          <Field orientation="horizontal">
            <Switch size="sm" defaultChecked />
            <FieldLabel>Small</FieldLabel>
          </Field>
          <Field orientation="horizontal" dir="rtl">
            <Switch defaultChecked />
            <FieldLabel>Right to left</FieldLabel>
          </Field>
        </div>
      </div>
    </Block>
  )
}

const trimSizes = [
  {
    label: "ISO",
    items: [
      { value: "a4", label: "A4, 210 × 297 mm" },
      { value: "a5", label: "A5, 148 × 210 mm" },
      { value: "a6", label: "A6, 105 × 148 mm" },
    ],
  },
  {
    label: "North America",
    items: [
      { value: "letter", label: "Letter, 8.5 × 11 in" },
      { value: "trade", label: "Trade, 6 × 9 in" },
    ],
  },
]

const bindings = [
  { value: "perfect", label: "Perfect bound" },
  { value: "saddle", label: "Saddle stitched" },
  { value: "case", label: "Case bound" },
  { value: "spiral", label: "Spiral bound" },
]

const sortOrders = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "approver", label: "Approver" },
]

const destinations = [
  "Australia",
  "Austria",
  "Belgium",
  "Brazil",
  "Canada",
  "Denmark",
  "Finland",
  "France",
  "Germany",
  "Ireland",
  "Italy",
  "Japan",
  "Mexico",
  "Netherlands",
  "New Zealand",
  "Norway",
  "Portugal",
  "Singapore",
  "South Korea",
  "Spain",
  "Sweden",
  "Switzerland",
  "United Kingdom",
  "United States",
].map((name) => ({ value: name.toLowerCase().replaceAll(" ", "-"), label: name }))

export function SelectBlock() {
  return (
    <Block
      id="component-select"
      title="Select"
      note="Opens over the value with the chosen item in place. Type to jump, arrows to move, Enter to choose."
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field>
          <Select items={trimSizes.flatMap((group) => group.items)} defaultValue="a5">
            <SelectLabel>Trim size</SelectLabel>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <PreviewSelectContent>
              {trimSizes.map((group, index) => (
                <SelectGroup key={group.label}>
                  {index > 0 ? <SelectSeparator /> : null}
                  <SelectGroupLabel>{group.label}</SelectGroupLabel>
                  {group.items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </PreviewSelectContent>
          </Select>
          <FieldDescription>The page size after trimming.</FieldDescription>
        </Field>
        <Field>
          <Select items={destinations}>
            <SelectLabel>Ship to</SelectLabel>
            <SelectTrigger>
              <SelectValue placeholder="Choose a country" />
            </SelectTrigger>
            <PreviewSelectContent>
              {destinations.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </PreviewSelectContent>
          </Select>
        </Field>
        <Field disabled>
          <Select items={[{ value: "hokuto", label: "Hokuto Offset" }]} defaultValue="hokuto">
            <SelectLabel>Print shop</SelectLabel>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <PreviewSelectContent>
              <SelectItem value="hokuto">Hokuto Offset</SelectItem>
            </PreviewSelectContent>
          </Select>
          <FieldDescription>Set by your studio owner.</FieldDescription>
        </Field>
        <Field invalid>
          <Select items={bindings}>
            <SelectLabel>Binding</SelectLabel>
            <SelectTrigger>
              <SelectValue placeholder="Choose a binding" />
            </SelectTrigger>
            <PreviewSelectContent>
              {bindings.map((item) => (
                <SelectItem key={item.value} value={item.value} disabled={item.value === "spiral"}>
                  {item.label}
                </SelectItem>
              ))}
            </PreviewSelectContent>
          </Select>
          <FieldError>Choose a binding before you order a proof.</FieldError>
        </Field>
        <Field className="sm:col-span-2">
          <Select items={sortOrders} defaultValue="newest">
            <SelectLabel>Sort proofs by</SelectLabel>
            <SelectTrigger size="sm" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <PreviewSelectContent alignItemWithTrigger={false}>
              {sortOrders.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </PreviewSelectContent>
          </Select>
          <FieldDescription>Small, and opening below the trigger.</FieldDescription>
        </Field>
      </div>
    </Block>
  )
}

export function NativeSelectBlock() {
  return (
    <Block
      id="component-native-select"
      title="Native select"
      note="The browser's own picker in the Input's box: the phone's wheel or sheet on touch, letters to jump, option groups. Sizes match the Input beside it."
    >
      <div className="flex flex-col gap-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel>Trim size</FieldLabel>
            <NativeSelect defaultValue="a5">
              {trimSizes.map((group) => (
                <NativeSelectOptGroup key={group.label} label={group.label}>
                  {group.items.map((item) => (
                    <NativeSelectOption key={item.value} value={item.value}>
                      {item.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelectOptGroup>
              ))}
            </NativeSelect>
            <FieldDescription>The page size after trimming.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Ship to</FieldLabel>
            <NativeSelect defaultValue="">
              <NativeSelectOption value="" disabled>
                Choose a country
              </NativeSelectOption>
              {destinations.map((item) => (
                <NativeSelectOption key={item.value} value={item.value}>
                  {item.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field disabled>
            <FieldLabel>Print shop</FieldLabel>
            <NativeSelect defaultValue="hokuto">
              <NativeSelectOption value="hokuto">Hokuto Offset</NativeSelectOption>
            </NativeSelect>
            <FieldDescription>Set by your studio owner.</FieldDescription>
          </Field>
          <Field invalid>
            <FieldLabel>Binding</FieldLabel>
            <NativeSelect defaultValue="">
              <NativeSelectOption value="" disabled>
                Choose a binding
              </NativeSelectOption>
              {bindings.map((item) => (
                <NativeSelectOption
                  key={item.value}
                  value={item.value}
                  disabled={item.value === "spiral"}
                >
                  {item.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <FieldError>Choose a binding before you order a proof.</FieldError>
          </Field>
        </div>
        <div className="flex flex-col gap-3 border-t pt-6">
          <span className="text-xs text-muted-foreground">Sizes</span>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3 gap-y-3">
            {sizes.map((size) => (
              <div key={size} className="contents">
                <span className="pe-3 text-[0.8125rem] text-muted-foreground">{size}</span>
                <NativeSelect
                  size={size}
                  aria-label={`Sort proofs by, ${size}`}
                  defaultValue="newest"
                >
                  {sortOrders.map((item) => (
                    <NativeSelectOption key={item.value} value={item.value}>
                      {item.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <Input
                  size={size}
                  aria-label={`Job name, ${size}`}
                  placeholder="Job name"
                  autoComplete="off"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Block>
  )
}

const proofStatuses = [
  { value: "waiting", label: "Waiting for approval" },
  { value: "approved", label: "Approved" },
  { value: "changes", label: "Changes requested" },
]

export function PopoverBlock() {
  const [statuses, setStatuses] = useState(["waiting", "changes"])
  return (
    <Block
      id="component-popover"
      title="Popover"
      note="Grows from its trigger. Focus moves in and returns on close; Esc or a click outside closes it."
    >
      <div className="flex flex-col gap-7">
        <Example label="A small form">
          <Popover>
            <PopoverTrigger render={<Button variant="outline" />}>
              <Share2Icon aria-hidden />
              Share proof
            </PopoverTrigger>
            <PreviewPopoverContent align="start" className="w-80">
              <PopoverHeader>
                <PopoverTitle>Share proof 3</PopoverTitle>
                <PopoverDescription>
                  Anyone with the link can view and comment until December 14.
                </PopoverDescription>
              </PopoverHeader>
              <div className="flex gap-2">
                <Input
                  aria-label="Proof link"
                  readOnly
                  defaultValue="tidewater.press/p/3"
                  className="font-mono text-xs md:text-xs"
                />
                <Button variant="secondary">Copy</Button>
              </div>
              <Field orientation="horizontal" className="justify-between border-t pt-3">
                <FieldLabel>Allow comments</FieldLabel>
                <Switch defaultChecked />
              </Field>
            </PreviewPopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger render={<Button variant="ghost" />}>
              <ListFilterIcon aria-hidden />
              Filter
            </PopoverTrigger>
            <PreviewPopoverContent align="start" className="w-64">
              <Field>
                <Fieldset render={<CheckboxGroup value={statuses} onValueChange={setStatuses} />}>
                  <FieldsetLegend>Show proofs that are</FieldsetLegend>
                  {proofStatuses.map((status) => (
                    <FieldItem key={status.value}>
                      <Checkbox value={status.value} />
                      <FieldLabel>{status.label}</FieldLabel>
                    </FieldItem>
                  ))}
                </Fieldset>
              </Field>
              <div className="flex justify-end gap-2 border-t pt-3">
                <Button variant="ghost" size="sm" onClick={() => setStatuses([])}>
                  Clear
                </Button>
                <PopoverClose render={<Button size="sm" />}>Show proofs</PopoverClose>
              </div>
            </PreviewPopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger disabled render={<Button variant="outline" disabled />}>
              Archive
            </PopoverTrigger>
          </Popover>
        </Example>
        <Example label="An infotip, on hover or focus">
          <div className="flex items-center gap-1.5 text-sm">
            <span>Bleed: 3 mm on every edge</span>
            <Popover>
              <PopoverTrigger
                openOnHover
                delay={150}
                render={<Button variant="ghost" size="icon-sm" aria-label="About bleed" />}
              >
                <InfoIcon aria-hidden />
              </PopoverTrigger>
              <PreviewPopoverContent side="top" className="w-64">
                <PopoverDescription>
                  Artwork runs 3 mm past the trim, so no white edge shows once the sheets are cut.
                </PopoverDescription>
              </PreviewPopoverContent>
            </Popover>
          </div>
        </Example>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5 text-[0.8125rem]">
          {[
            ["Surface", "bg-popover, rounded-popover, shadow-popover"],
            ["Shared by", "popover, menu, tooltip, toast, select list"],
            ["Enter", "motion-pop from the trigger, duration-base"],
            ["Exit", "duration-fast, ease-exit, reversible"],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-mono text-xs">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Block>
  )
}

const proofTools = [
  { label: "Zoom out", icon: ZoomOutIcon },
  { label: "Zoom in", icon: ZoomInIcon },
  { label: "Fit to page", icon: Maximize2Icon },
  { label: "Rotate page", icon: RotateCwIcon },
  { label: "Download proof", icon: DownloadIcon },
]

const tooltipSides: Array<{ side: TooltipContentProps["side"]; label: string; tip: string }> = [
  { side: "top", label: "Top", tip: "Opens above" },
  { side: "bottom", label: "Bottom", tip: "Opens below" },
  { side: "inline-start", label: "Start", tip: "Opens at the start" },
  { side: "inline-end", label: "End", tip: "Opens at the end" },
]

export function TooltipBlock() {
  return (
    <Block
      id="component-tooltip"
      title="Tooltip"
      note="A short label for an icon button, on hover or keyboard focus. Move along the toolbar: once one shows, its neighbours open at once."
    >
      <div className="flex flex-col gap-7">
        <Example label="A proof toolbar">
          <div className="flex items-center gap-1 rounded-lg border bg-card p-1 shadow-control">
            {proofTools.map(({ label, icon: Icon }) => (
              <Tooltip key={label}>
                <TooltipTrigger
                  render={<Button variant="ghost" size="icon-sm" aria-label={label} />}
                >
                  <Icon aria-hidden />
                </TooltipTrigger>
                <PreviewTooltipContent>{label}</PreviewTooltipContent>
              </Tooltip>
            ))}
          </div>
        </Example>
        <Example label="On any side, mirrored in right to left">
          {tooltipSides.map(({ side, label, tip }) => (
            <Tooltip key={label}>
              <TooltipTrigger render={<Button variant="outline" size="sm" />}>
                {label}
              </TooltipTrigger>
              <PreviewTooltipContent side={side}>{tip}</PreviewTooltipContent>
            </Tooltip>
          ))}
        </Example>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5 text-[0.8125rem]">
          {[
            ["Surface", "bg-popover, rounded-tooltip, shadow-popover"],
            ["Delay", "500 ms, then at once between neighbours"],
            ["Enter", "motion-pop from the trigger, duration-base"],
            ["Exit", "duration-fast, ease-exit, reversible"],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-mono text-xs">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Block>
  )
}

/**
 * A right-to-left island in the preview: Base UI reads the direction for
 * arrow keys and logical sides, and popups portal into an element that is
 * right to left too, as they would on a right-to-left page.
 */
function RightToLeft({ children }: { children: ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" className="w-full">
        <PortalContext value={container}>{children}</PortalContext>
        <div ref={setContainer} />
      </div>
    </DirectionProvider>
  )
}

const recipients = ["Ren Okada", "Ana Ferreira", "Hokuto Offset"]

function ProofActions({ label = "Proof 3" }: { label?: string }) {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>
        {label}
        <ChevronDownIcon aria-hidden />
      </MenuTrigger>
      <PreviewMenuContent>
        <MenuGroup>
          <MenuGroupLabel>Proof 3, Autumn catalogue</MenuGroupLabel>
          <MenuItem>
            <EyeIcon aria-hidden />
            Open proof
            <MenuShortcut>⌘O</MenuShortcut>
          </MenuItem>
          <MenuItem>
            <DownloadIcon aria-hidden />
            Download PDF
            <MenuShortcut>⌘D</MenuShortcut>
          </MenuItem>
          <MenuItem>
            <CopyIcon aria-hidden />
            Copy link
            <MenuShortcut>⌘L</MenuShortcut>
          </MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuSub>
          <MenuSubTrigger>
            <SendIcon aria-hidden />
            Send for approval
          </MenuSubTrigger>
          <PreviewMenuSubContent>
            {recipients.map((name) => (
              <MenuItem key={name}>{name}</MenuItem>
            ))}
          </PreviewMenuSubContent>
        </MenuSub>
        <MenuItem disabled>
          <ArchiveIcon aria-hidden />
          Archive
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive">
          <Trash2Icon aria-hidden />
          Delete proof
        </MenuItem>
      </PreviewMenuContent>
    </Menu>
  )
}

export function MenuBlock() {
  const [marks, setMarks] = useState({ crop: true, bleed: true, comments: false })
  const [pages, setPages] = useState("spreads")
  return (
    <Block
      id="component-menu"
      title="Menu"
      note="Actions in a popup. Arrows move, typing jumps, Enter chooses, the arrow toward a submenu opens it, Esc closes and focus returns."
    >
      <div className="flex flex-col gap-7">
        <Example label="Actions, a submenu and a destructive item">
          <ProofActions />
        </Example>
        <Example label="Checkbox and radio items">
          <Menu>
            <MenuTrigger render={<Button variant="ghost" />}>
              <SlidersHorizontalIcon aria-hidden />
              View
            </MenuTrigger>
            <PreviewMenuContent>
              <MenuGroup>
                <MenuGroupLabel>Show on the proof</MenuGroupLabel>
                {(
                  [
                    ["crop", "Crop marks"],
                    ["bleed", "Bleed area"],
                    ["comments", "Comments"],
                  ] as const
                ).map(([key, label]) => (
                  <MenuCheckboxItem
                    key={key}
                    checked={marks[key]}
                    onCheckedChange={(checked) =>
                      setMarks((current) => ({ ...current, [key]: checked }))
                    }
                  >
                    {label}
                  </MenuCheckboxItem>
                ))}
              </MenuGroup>
              <MenuSeparator />
              <MenuRadioGroup value={pages} onValueChange={(value) => setPages(value as string)}>
                <MenuGroupLabel>Pages</MenuGroupLabel>
                <MenuRadioItem value="single">Single pages</MenuRadioItem>
                <MenuRadioItem value="spreads">Spreads</MenuRadioItem>
              </MenuRadioGroup>
            </PreviewMenuContent>
          </Menu>
        </Example>
        <Example label="Right to left: the menu and its submenu mirror">
          <RightToLeft>
            <ProofActions label="Proof 3, right to left" />
          </RightToLeft>
        </Example>
      </div>
    </Block>
  )
}

const runTabs = [
  {
    value: "overview",
    label: "Overview",
    body: "2,400 copies of the Autumn catalogue, 96 pages on Munken Pure, on press until December 9.",
  },
  {
    value: "proofs",
    label: "Proofs",
    body: "Proof 3 was approved by Ren Okada on November 28. Proofs 1 and 2 are kept for reference.",
  },
  {
    value: "shipping",
    label: "Shipping",
    body: "Ships December 14 to the Tidewater studio in two pallets, tracked by Kanagawa Freight.",
  },
  { value: "invoices", label: "Invoices", body: "", disabled: true },
]

function RunTabs({ variant }: { variant?: "default" | "line" }) {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList variant={variant} aria-label="Autumn catalogue">
        {runTabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} disabled={tab.disabled}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {runTabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="text-muted-foreground">
          {tab.body}
        </TabsContent>
      ))}
    </Tabs>
  )
}

const settingsTabs = [
  { value: "studio", label: "Studio", body: "Tidewater Press, Kamakura. Four members." },
  { value: "billing", label: "Billing", body: "Billed yearly on the studio card ending 4242." },
  { value: "presses", label: "Print shops", body: "Hokuto Offset, and Kanagawa Letterpress." },
]

export function TabsBlock() {
  return (
    <Block
      id="component-tabs"
      title="Tabs"
      note="The indicator slides to the open tab, and the panel fades in. Arrow keys move along the tabs, Enter opens one, and Tab moves into the panel."
    >
      <div className="flex flex-col gap-7">
        <Example label="Segmented, with a disabled tab">
          <RunTabs />
        </Example>
        <Example label="Over a rule">
          <RunTabs variant="line" />
        </Example>
        <Example label="Vertical">
          <Tabs defaultValue="studio" orientation="vertical" className="w-full">
            <TabsList variant="line" aria-label="Settings">
              {settingsTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {settingsTabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value} className="text-muted-foreground">
                {tab.body}
              </TabsContent>
            ))}
          </Tabs>
        </Example>
        <Example label="Right to left">
          <RightToLeft>
            <Tabs defaultValue="email">
              <TabsList aria-label="Where alerts go">
                <TabsTrigger value="email">Email</TabsTrigger>
                <TabsTrigger value="app">In the studio</TabsTrigger>
                <TabsTrigger value="sms">Text message</TabsTrigger>
              </TabsList>
            </Tabs>
          </RightToLeft>
        </Example>
      </div>
    </Block>
  )
}

const toastExamples: Array<{ label: string; variant: "outline" | "secondary"; show: () => void }> =
  [
    {
      label: "Save draft",
      variant: "outline",
      show: () =>
        toast.add({ title: "Draft saved", description: "Autumn catalogue reprint, 1,200 copies." }),
    },
    {
      label: "Approve proof",
      variant: "outline",
      show: () =>
        toast.add({
          type: "success",
          title: "Proof 3 approved",
          description: "Hokuto Offset can start the run on December 2.",
          actionProps: { children: "View" },
        }),
    },
    {
      label: "Upload a large file",
      variant: "outline",
      show: () =>
        toast.add({
          type: "error",
          title: "Upload failed",
          description: "proof-4.pdf is over the 200 MB limit. Export it with compressed images.",
          actionProps: { children: "Retry" },
        }),
    },
    {
      label: "Check paper stock",
      variant: "outline",
      show: () =>
        toast.add({
          type: "warning",
          title: "Munken Pure is running low",
          description: "Enough for about 3,000 more copies.",
        }),
    },
    {
      label: "Send to press",
      variant: "secondary",
      show: () =>
        void toast.promise(new Promise((resolve) => setTimeout(resolve, 1800)), {
          loading: { title: "Sending to Hokuto Offset", description: "Uploading 96 pages." },
          success: {
            type: "success",
            title: "Sent to press",
            description: "Hokuto Offset confirmed the files.",
          },
          error: { type: "error", title: "Could not reach Hokuto Offset" },
        }),
    },
  ]

export function ToastBlock() {
  return (
    <Block
      id="component-toast"
      title="Toast"
      note="Rises in at the bottom end and stacks. Hover or press F6 to fan the stack out; swipe one down or toward the edge to dismiss it."
    >
      <div className="flex flex-col gap-7">
        <Example label="Plain, success with an action, error, warning, and a promise">
          {toastExamples.map((example) => (
            <Button key={example.label} variant={example.variant} onClick={example.show}>
              {example.label}
            </Button>
          ))}
        </Example>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5 text-[0.8125rem]">
          {[
            ["Surface", "bg-popover, rounded-popover, shadow-popover"],
            ["Stack", "three at once, each behind a peek smaller"],
            ["Enter", "rises four motion-distances, duration-base"],
            ["Exit", "drops back or follows the swipe, duration-fast"],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-mono text-xs">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Block>
  )
}

/**
 * A component demo whose examples are cards themselves, so it is not wrapped
 * in a Block card: cards are never nested.
 */
function OpenBlock({
  id,
  title,
  note,
  children,
}: {
  id: string
  title: string
  note: string
  children: ReactNode
}) {
  const titled = useBlockTitles()
  return (
    <section
      id={id}
      aria-label={titled ? undefined : title}
      aria-labelledby={titled ? `${id}-title` : undefined}
      className="flex scroll-mt-6 flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        {titled ? (
          <h3 id={`${id}-title`} className="type-heading text-base leading-tight">
            {title}
          </h3>
        ) : null}
        <p className="text-[0.8125rem] text-muted-foreground">{note}</p>
      </div>
      {children}
    </section>
  )
}

const projects = [
  {
    name: "Spring lookbook",
    detail: "48 pages, 1,500 copies",
    status: "Shipped",
    tone: "success",
    people: ["Mika Tanaka", "Sol Bianchi"],
  },
  {
    name: "Autumn catalogue",
    detail: "96 pages, 2,400 copies",
    status: "On press",
    tone: "secondary",
    people: ["Mika Tanaka", "Ren Okada", "Ana Ferreira", "Sol Bianchi", "Kai Mori"],
  },
  {
    name: "Coastal atlas",
    detail: "212 pages, 800 copies",
    status: "Proofing",
    tone: "warning",
    people: ["Ana Ferreira", "Ren Okada", "Kai Mori"],
  },
] as const

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
}

const listFormat = new Intl.ListFormat("en", { type: "conjunction" })

/** Up to four avatars, or three and a count of the rest. */
function People({ names, size }: { names: readonly string[]; size?: "sm" | "default" | "lg" }) {
  const shown = names.length > 4 ? names.slice(0, 3) : names
  const rest = names.length - shown.length
  return (
    <AvatarGroup
      size={size}
      aria-label={
        names.length > 0
          ? listFormat.format(rest > 0 ? [...shown, `${rest} others`] : shown)
          : undefined
      }
    >
      {shown.map((name) => (
        <Avatar key={name} aria-hidden>
          <AvatarFallback>{initialsOf(name)}</AvatarFallback>
        </Avatar>
      ))}
      {rest > 0 ? <AvatarGroupCount aria-hidden>+{rest}</AvatarGroupCount> : null}
    </AvatarGroup>
  )
}

export function CardBlock() {
  return (
    <OpenBlock
      id="component-card"
      title="Card"
      note="A raised surface with a header, an action, content and a footer. Hover and press an interactive card to feel the preset; Tab reaches it like any button."
    >
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Proof 4 is ready</CardTitle>
            <CardDescription>Autumn catalogue, uploaded by Hokuto Offset at 9:40.</CardDescription>
            <CardAction>
              <Button variant="ghost" size="icon-sm" aria-label="Download proof 4">
                <DownloadIcon aria-hidden />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="text-sm text-pretty text-muted-foreground">
            The cover now matches proof 3. Pages 40 to 47 were re-ripped with the corrected spot
            colour.
          </CardContent>
          <CardFooter className="justify-end border-t">
            <Button variant="outline">Request changes</Button>
            <Button>Approve proof</Button>
          </CardFooter>
        </Card>
        <div className="grid grid-cols-3 gap-4">
          {[
            ["Copies", "2,400"],
            ["Printed", "68%"],
            ["Ships", "Dec 14"],
          ].map(([label, value]) => (
            <Card key={label} size="sm">
              <CardHeader>
                <CardDescription className="text-[0.8125rem]">{label}</CardDescription>
                <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
              </CardHeader>
            </Card>
          ))}
          <Card size="sm" className="col-span-3">
            <CardHeader>
              <CardTitle className="text-base">Small</CardTitle>
              <CardDescription>
                size=&quot;sm&quot; tightens the padding and the gaps for tiles and side panels.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {projects.map((project) => (
          <Card
            key={project.name}
            variant="interactive"
            // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The card supplies the text.
            render={<a href={`#run-${project.name.toLowerCase().replace(/ /g, "-")}`} />}
            onClick={(event) => {
              event.preventDefault()
              toast.add({ title: `Opening ${project.name}`, description: project.detail })
            }}
          >
            <CardHeader>
              <CardTitle>{project.name}</CardTitle>
              <CardDescription>{project.detail}</CardDescription>
            </CardHeader>
            <CardFooter className="justify-between">
              <People names={project.people} size="sm" />
              <Badge variant={project.tone}>{project.status}</Badge>
            </CardFooter>
          </Card>
        ))}
      </div>
      <RightToLeft>
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Right to left</CardTitle>
            <CardDescription>
              The action sits at the inline end and the text starts at the right
            </CardDescription>
            <CardAction>
              <Button variant="outline" size="sm">
                Share
              </Button>
            </CardAction>
          </CardHeader>
        </Card>
      </RightToLeft>
    </OpenBlock>
  )
}

const badgeVariants = [
  ["default", "New"],
  ["secondary", "12 proofs"],
  ["outline", "Offset"],
  ["success", "Shipped"],
  ["warning", "Running low"],
  ["info", "In review"],
  ["destructive", "Overdue"],
] as const

const paperTags = ["Munken Pure", "Arena Natural", "Gmund Bier"]

export function BadgeBlock() {
  return (
    <Block
      id="component-badge"
      title="Badge"
      note="A short status, count or category. Status colours are solid fills that keep contrast in every preset; tags can be links."
    >
      <div className="flex flex-col gap-7">
        <Example label="Variants">
          {badgeVariants.map(([variant, label]) => (
            <Badge key={variant} variant={variant}>
              {label}
            </Badge>
          ))}
        </Example>
        <Example label="With an icon">
          <Badge variant="success">
            <CheckIcon aria-hidden />
            Approved
          </Badge>
          <Badge variant="warning">
            <TriangleAlertIcon aria-hidden />2 warnings
          </Badge>
          <Badge variant="destructive">
            <XIcon aria-hidden />
            Failed
          </Badge>
          <Badge variant="secondary">
            <ClockIcon aria-hidden />
            Due Friday
          </Badge>
        </Example>
        <Example label="Links: hover one, or Tab to it">
          {paperTags.map((paper) => (
            <Badge
              key={paper}
              variant="outline"
              // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The badge supplies the text.
              render={<a href={`#paper-${paper.toLowerCase().replace(/ /g, "-")}`} />}
              onClick={(event) => event.preventDefault()}
            >
              {paper}
            </Badge>
          ))}
        </Example>
        <Example label="A count beside a label">
          <Button variant="outline">
            Comments
            <Badge variant="secondary" className="tabular-nums">
              4
            </Badge>
          </Button>
          <span className="flex items-center gap-2 text-sm">
            Proof 4<Badge>New</Badge>
          </span>
        </Example>
      </div>
    </Block>
  )
}

export function SeparatorBlock() {
  return (
    <Block
      id="component-separator"
      title="Separator"
      note="A hairline that divides unrelated content. In --border, so it follows the preset's border colour."
    >
      <div className="flex flex-col gap-7">
        <Example label="Horizontal, between sections">
          <div className="flex w-full flex-col gap-4">
            <p className="text-sm text-foreground">Shipping address</p>
            <Separator />
            <p className="text-sm text-foreground">Billing address</p>
          </div>
        </Example>
        <Example label="Vertical, inline">
          <div className="flex h-5 items-center gap-4 text-sm text-muted-foreground">
            <span>Blog</span>
            <Separator orientation="vertical" />
            <span>Docs</span>
            <Separator orientation="vertical" />
            <span>Source</span>
          </div>
        </Example>
      </div>
    </Block>
  )
}

const scrollNames = [
  "Hokuto Offset",
  "Kanagawa Freight",
  "Kamakura Bindery",
  "Enoshima Letterpress",
  "Shonan Screen Print",
  "Zushi Paper Supply",
  "Odawara Die Cutting",
  "Hiratsuka Varnish",
  "Fujisawa Foil Stamping",
  "Chigasaki Proofing",
  "Oiso Bindery",
  "Ninomiya Freight",
]

const catalogueLinks = [
  { title: "Autumn catalogue", note: "This season's run, open for proofs." },
  { title: "Spring catalogue", note: "Shipped; browse past runs and reprints." },
]

const companyLinks = [
  { title: "Print shops", note: "Who prints each run, and their lead times." },
  { title: "Paper stocks", note: "Every stock the studio carries, by weight." },
]

export function OneTimeCodeInputBlock() {
  return (
    <Block
      id="component-one-time-code-input"
      title="One-time code input"
      note="One box per digit of a code sent by text or email. Pasting the whole code fills every box at once."
    >
      <div className="flex flex-col gap-7">
        <Example label="Six digits">
          <OneTimeCodeInput length={6} aria-label="One-time code">
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
          </OneTimeCodeInput>
        </Example>
        <Example label="Grouped in threes">
          <OneTimeCodeInput length={6} aria-label="One-time code">
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSeparator />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
          </OneTimeCodeInput>
        </Example>
        <Example label="Disabled">
          <OneTimeCodeInput length={4} defaultValue="12" disabled aria-label="One-time code">
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
            <OneTimeCodeInputSlot />
          </OneTimeCodeInput>
        </Example>
      </div>
    </Block>
  )
}

export function NavigationMenuBlock() {
  return (
    <Block
      id="component-navigation-menu"
      title="Navigation menu"
      note="A site's own navigation, with one shared popup that resizes and cross-fades between items. A single set of actions on a page takes a Menu."
    >
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Catalogue</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-72 grid-cols-1 gap-1">
                {catalogueLinks.map((item) => (
                  <li key={item.title}>
                    <NavigationMenuLink
                      href={`#${item.title.toLowerCase().replace(/ /g, "-")}`}
                      onClick={(event) => event.preventDefault()}
                    >
                      <p className="text-sm font-medium text-popover-foreground">{item.title}</p>
                      <p className="text-[0.8125rem] text-muted-foreground">{item.note}</p>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Studio</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-72 grid-cols-1 gap-1">
                {companyLinks.map((item) => (
                  <li key={item.title}>
                    <NavigationMenuLink
                      href={`#${item.title.toLowerCase().replace(/ /g, "-")}`}
                      onClick={(event) => event.preventDefault()}
                    >
                      <p className="text-sm font-medium text-popover-foreground">{item.title}</p>
                      <p className="text-[0.8125rem] text-muted-foreground">{item.note}</p>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLinkTrigger href="#pricing" onClick={(event) => event.preventDefault()}>
              Pricing
            </NavigationMenuLinkTrigger>
          </NavigationMenuItem>
        </NavigationMenuList>
        <PreviewNavigationMenuPopup />
      </NavigationMenu>
    </Block>
  )
}

export function MenubarBlock() {
  return (
    <Block
      id="component-menubar"
      title="Menubar"
      note="A row of menus, like an application's File, Edit, View. Each item is a Menu, sharing its popup and item types."
    >
      <Menubar>
        <Menu>
          <MenubarTrigger>File</MenubarTrigger>
          <PreviewMenuContent align="start">
            <MenuItem>
              New run
              <MenuShortcut>⌘N</MenuShortcut>
            </MenuItem>
            <MenuItem>
              Open…
              <MenuShortcut>⌘O</MenuShortcut>
            </MenuItem>
            <MenuSeparator />
            <MenuItem>
              Export PDF
              <MenuShortcut>⌘E</MenuShortcut>
            </MenuItem>
          </PreviewMenuContent>
        </Menu>
        <Menu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <PreviewMenuContent align="start">
            <MenuItem>
              Undo
              <MenuShortcut>⌘Z</MenuShortcut>
            </MenuItem>
            <MenuItem disabled>
              Redo
              <MenuShortcut>⇧⌘Z</MenuShortcut>
            </MenuItem>
          </PreviewMenuContent>
        </Menu>
        <Menu>
          <MenubarTrigger>View</MenubarTrigger>
          <PreviewMenuContent align="start">
            <MenuItem>Zoom in</MenuItem>
            <MenuItem>Zoom out</MenuItem>
            <MenuItem>Actual size</MenuItem>
          </PreviewMenuContent>
        </Menu>
      </Menubar>
    </Block>
  )
}

function SidebarDemoContent() {
  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 group-data-collapsed/sidebar:justify-center group-data-collapsed/sidebar:px-0">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
            H
          </span>
          <span className="truncate text-sm font-medium group-data-collapsed/sidebar:hidden">
            Hokusai
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>
                <LayoutDashboardIcon aria-hidden />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <UsersIcon aria-hidden />
                <span>Team</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <SettingsIcon aria-hidden />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton>
              <LogOutIcon aria-hidden />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  )
}

export function SidebarBlock() {
  return (
    <Block
      id="component-sidebar"
      title="Sidebar"
      note="A column of navigation beside the page. Its trigger collapses it to icons or off the canvas on a wide view, and it opens as a Sheet instead below the mobile breakpoint."
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Example label="Collapsible to icons">
          <SidebarProvider className="h-96 min-h-0 w-full overflow-hidden rounded-card border">
            <PreviewSidebar collapsible="icon" className="h-full">
              <SidebarDemoContent />
            </PreviewSidebar>
            <SidebarInset className="min-h-0">
              <div className="flex items-center gap-2 border-b p-3">
                <SidebarTrigger />
                <span className="text-sm font-medium">Dashboard</span>
              </div>
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
                Page content
              </div>
            </SidebarInset>
          </SidebarProvider>
        </Example>
        <Example label="Collapsible off the canvas">
          <SidebarProvider className="h-96 min-h-0 w-full overflow-hidden rounded-card border">
            <PreviewSidebar className="h-full">
              <SidebarDemoContent />
            </PreviewSidebar>
            <SidebarInset className="min-h-0">
              <div className="flex items-center gap-2 border-b p-3">
                <SidebarTrigger />
                <span className="text-sm font-medium">Dashboard</span>
              </div>
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
                Page content
              </div>
            </SidebarInset>
          </SidebarProvider>
        </Example>
      </div>
    </Block>
  )
}

export function ContextMenuBlock() {
  return (
    <Block
      id="component-context-menu"
      title="Context menu"
      note="Actions on the element under the pointer, opened by a right click or Shift+F10. A button that opens the same actions takes a Menu."
    >
      <Example label="Right-click the card">
        <ContextMenu>
          <ContextMenuTrigger className="flex h-28 w-64 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            Proof 4, Autumn catalogue
          </ContextMenuTrigger>
          <PreviewContextMenuContent>
            <MenuGroup>
              <MenuGroupLabel>Proof 4</MenuGroupLabel>
              <MenuItem>
                <DownloadIcon aria-hidden />
                Download PDF
                <MenuShortcut>⌘D</MenuShortcut>
              </MenuItem>
              <MenuItem>
                <CopyIcon aria-hidden />
                Duplicate
              </MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuItem variant="destructive">
              <Trash2Icon aria-hidden />
              Delete
            </MenuItem>
          </PreviewContextMenuContent>
        </ContextMenu>
      </Example>
    </Block>
  )
}

export function HoverCardBlock() {
  return (
    <Block
      id="component-hover-card"
      title="Hover card"
      note="A preview that opens on hover or keyboard focus of a link. Content the reader must act on takes a Popover instead."
    >
      <Example label="A print shop's name, linked">
        <HoverCard>
          <HoverCardTrigger
            href="#hokuto-offset"
            onClick={(event) => event.preventDefault()}
            className="w-fit text-sm font-medium text-foreground underline decoration-foreground/30 underline-offset-4 focus-ring outline-none hover:decoration-foreground"
          >
            Hokuto Offset
          </HoverCardTrigger>
          <PreviewHoverCardContent>
            <div className="flex items-start gap-3">
              <Avatar>
                <AvatarImage src="avatars/hokuto-offset.svg" alt="" />
                <AvatarFallback>HO</AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-1">
                <p className="font-medium text-popover-foreground">Hokuto Offset</p>
                <p className="text-[0.8125rem] text-muted-foreground">
                  Offset litho, Kamakura. Printing with the studio since 2019; current turnaround
                  nine working days.
                </p>
              </div>
            </div>
          </PreviewHoverCardContent>
        </HoverCard>
      </Example>
    </Block>
  )
}

export function CalendarBlock() {
  return (
    <Block
      id="component-calendar"
      title="Calendar"
      note="A month grid for choosing one date: the arrow keys move a day at a time and flip the month at its edges, Page Up and Page Down move a month. With Month change set to Animated in the panel, the days slide in from the direction of travel; monthMotionAxis slides them vertically instead."
    >
      <div className="flex flex-wrap items-start gap-8">
        <Example label="Following the panel's Month change">
          <Calendar defaultMonth={new Date(2026, 2, 1)} defaultValue={new Date(2026, 2, 12)} />
        </Example>
        <Example label='monthMotion="animated"'>
          <Calendar
            monthMotion="animated"
            defaultMonth={new Date(2026, 2, 1)}
            defaultValue={new Date(2026, 2, 12)}
          />
        </Example>
        <Example label='Right to left, with monthMotion="animated"'>
          <RightToLeft>
            <Calendar
              monthMotion="animated"
              defaultMonth={new Date(2026, 2, 1)}
              defaultValue={new Date(2026, 2, 12)}
            />
          </RightToLeft>
        </Example>
        <Example label='monthMotion="animated", monthMotionAxis="vertical"'>
          <Calendar
            monthMotion="animated"
            monthMotionAxis="vertical"
            defaultMonth={new Date(2026, 2, 1)}
            defaultValue={new Date(2026, 2, 12)}
          />
        </Example>
      </div>
    </Block>
  )
}

export function DatePickerBlock() {
  const container = usePortalContainer()
  return (
    <Block
      id="component-date-picker"
      title="Date picker"
      note="A button that opens a Calendar in a Popover, closing on a pick. Free text that only suggests takes an Input instead. The popover opens with the overlay motion; the month change follows the panel's Month change, or the picker's own monthMotion."
    >
      <div className="flex flex-wrap items-start gap-8">
        <Example label="Following the panel's Month change">
          <DatePicker
            container={container}
            defaultValue={new Date(2026, 2, 12)}
            placeholder="Delivery date"
          />
        </Example>
        <Example label='monthMotion="animated"'>
          <DatePicker
            container={container}
            monthMotion="animated"
            defaultValue={new Date(2026, 2, 12)}
            placeholder="Proof due"
            aria-label="Proof due"
          />
        </Example>
      </div>
    </Block>
  )
}

interface PaletteCommand {
  value: string
  label: string
}

const paletteCommands: PaletteCommand[] = [
  { value: "new-proof", label: "New proof" },
  { value: "invite", label: "Invite teammate" },
  { value: "export", label: "Export run as PDF" },
  { value: "cancel-run", label: "Cancel run" },
]

export function CommandPaletteBlock() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const openOnShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener("keydown", openOnShortcut)
    return () => window.removeEventListener("keydown", openOnShortcut)
  }, [])
  return (
    <Block
      id="component-command-palette"
      title="Command palette"
      note="A Dialog whose body is an always-open, inline Combobox: type to filter, Enter or a click runs the command and closes it."
    >
      <Button variant="outline" className="w-56 justify-between" onClick={() => setOpen(true)}>
        Search commands
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen}>
        <PreviewCommandPaletteContent<PaletteCommand>
          items={paletteCommands}
          onValueChange={(command) => {
            if (!command) return
            toast.add({
              title: `Running "${command.label}"`,
              description: "From the command palette.",
            })
          }}
        >
          <CommandPaletteInput placeholder="Type a command or search…" />
          <CommandPaletteEmpty>No commands match.</CommandPaletteEmpty>
          <CommandPaletteList>
            {(command: PaletteCommand) => (
              <CommandPaletteItem key={command.value} value={command}>
                {command.label}
                <CommandPaletteShortcut>
                  <Kbd>⏎</Kbd>
                </CommandPaletteShortcut>
              </CommandPaletteItem>
            )}
          </CommandPaletteList>
        </PreviewCommandPaletteContent>
      </CommandPalette>
    </Block>
  )
}

export function DrawerBlock() {
  return (
    <Block
      id="component-drawer"
      title="Drawer"
      note="A panel that rises from the bottom and drags back down to dismiss, for a short task or a menu on a touch screen. A panel from any edge opened and closed by a button alone takes a Sheet instead."
    >
      <Example label="A shipment's tracking">
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>Track shipment</DrawerTrigger>
          <PreviewDrawerContent>
            <DrawerHeader>
              <DrawerTitle>Shipment HK-2291</DrawerTitle>
              <DrawerDescription>Kamakura to Portland, left the dock Tuesday.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Done</DrawerClose>
              <Button variant="outline">Share tracking</Button>
            </DrawerFooter>
          </PreviewDrawerContent>
        </Drawer>
      </Example>
    </Block>
  )
}

export function PaginationBlock() {
  return (
    <Block
      id="component-pagination"
      title="Pagination"
      note="Page links for a run too long for one screen, built on Button. The label beside each arrow hides on a narrow screen."
    >
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#page-3" onClick={(event) => event.preventDefault()} />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#page-1" onClick={(event) => event.preventDefault()}>
              1
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#page-3" onClick={(event) => event.preventDefault()}>
              3
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#page-4" isActive onClick={(event) => event.preventDefault()}>
              4
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#page-5" onClick={(event) => event.preventDefault()}>
              5
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#page-12" onClick={(event) => event.preventDefault()}>
              12
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#page-5" onClick={(event) => event.preventDefault()} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </Block>
  )
}

export function PaginationBarBlock() {
  const container = usePortalContainer()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  return (
    <Block
      id="component-pagination-bar"
      title="Pagination bar"
      note="Previous and next, the range showing and the rows per page, for the foot of a data table. The buttons stop at each end; on a narrow screen the picker and the range take a line each."
    >
      <div className="flex flex-col gap-8">
        <Example label="132 vendors">
          <PaginationBar
            page={page}
            pageSize={pageSize}
            total={132}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
            container={container}
          />
        </Example>
        <Example label="Without a rows-per-page picker">
          <PaginationBar page={1} pageSize={10} total={8} onPageChange={() => {}} />
        </Example>
      </div>
    </Block>
  )
}

export function BreadcrumbBlock() {
  return (
    <Block
      id="component-breadcrumb"
      title="Breadcrumb"
      note="The trail of pages above the one you are on, with an ellipsis for a long one collapsed."
    >
      <div className="flex flex-col gap-7">
        <Example label="A short trail">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#catalogue" onClick={(event) => event.preventDefault()}>
                  Catalogue
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#autumn" onClick={(event) => event.preventDefault()}>
                  Autumn
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Proof 4</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Example>
        <Example label="A long trail, collapsed">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#catalogue" onClick={(event) => event.preventDefault()}>
                  Catalogue
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbEllipsis />
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#autumn" onClick={(event) => event.preventDefault()}>
                  Autumn
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Proof 4</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Example>
        <Example label="Right to left">
          <DirectionProvider direction="rtl">
            <Breadcrumb dir="rtl">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#catalogue" onClick={(event) => event.preventDefault()}>
                    קטלוג
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>סתיו</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </DirectionProvider>
        </Example>
      </div>
    </Block>
  )
}

export function CollapsibleBlock() {
  return (
    <Block
      id="component-collapsible"
      title="Collapsible"
      note="One section a reader opens and closes by itself. A set that opens one at a time takes an Accordion."
    >
      <Collapsible className="w-full max-w-sm" defaultOpen={false}>
        <CollapsibleTrigger className="group/collapsible-trigger">
          <ChevronDownIcon
            aria-hidden
            className="size-4 text-muted-foreground transition-[rotate] duration-base ease-standard group-data-panel-open/collapsible-trigger:rotate-180"
          />
          Shipping details
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="pt-2 text-pretty text-muted-foreground">
            Printed sheets ship flat in reinforced cartons, three per pallet. Freight quotes assume
            a loading dock; call ahead for a residential delivery.
          </p>
        </CollapsibleContent>
      </Collapsible>
    </Block>
  )
}

export function EmptyStateBlock() {
  return (
    <Block
      id="component-empty-state"
      title="Empty state"
      note="A placeholder for a list, table or search with nothing in it, so the space never reads as broken."
    >
      <EmptyState className="w-full">
        <EmptyStateHeader>
          <EmptyStateMedia>
            <SearchIcon aria-hidden />
          </EmptyStateMedia>
          <EmptyStateTitle>No proofs match "Hokuto"</EmptyStateTitle>
          <EmptyStateDescription>
            Try a different studio name, or clear the filter to see every proof.
          </EmptyStateDescription>
        </EmptyStateHeader>
        <EmptyStateContent>
          <Button variant="outline">Clear filter</Button>
          <Button>New proof</Button>
        </EmptyStateContent>
      </EmptyState>
    </Block>
  )
}

export function ScrollAreaBlock() {
  return (
    <Block
      id="component-scroll-area"
      title="Scroll area"
      note="A region that scrolls its own content under a thin overlaid scrollbar, which fades in on hover or while scrolling."
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Example label="Vertical">
          <ScrollArea className="h-48 w-56 rounded-md border">
            <ScrollAreaViewport>
              <ul className="flex flex-col p-3 text-sm text-foreground">
                {scrollNames.map((name) => (
                  <li key={name} className="py-1.5">
                    {name}
                  </li>
                ))}
              </ul>
            </ScrollAreaViewport>
            <ScrollAreaScrollbar>
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          </ScrollArea>
        </Example>
        <Example label="Horizontal">
          <ScrollArea className="h-48 w-56 rounded-md border">
            <ScrollAreaViewport>
              <div className="flex gap-3 p-3">
                {scrollNames.map((name) => (
                  <div
                    key={name}
                    className="flex h-20 w-28 shrink-0 items-center justify-center rounded-md border bg-muted px-2 text-center text-xs text-muted-foreground"
                  >
                    {name}
                  </div>
                ))}
              </div>
            </ScrollAreaViewport>
            <ScrollAreaScrollbar orientation="horizontal">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          </ScrollArea>
        </Example>
      </div>
    </Block>
  )
}

export function ResizableBlock() {
  return (
    <Block
      id="component-resizable"
      title="Resizable"
      note="Panels that trade space on a dragged or keyboard-moved handle between them. Drag a handle, or focus it and use the arrow keys, Home or End."
    >
      <div className="flex flex-col gap-6">
        <Example label="Side by side">
          <ResizablePanelGroup
            direction="horizontal"
            className="h-48 w-full max-w-md rounded-md border"
          >
            <ResizablePanel
              defaultSize={35}
              className="flex items-center justify-center text-sm text-muted-foreground"
            >
              Sidebar
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize sidebar" />
            <ResizablePanel
              defaultSize={65}
              className="flex items-center justify-center text-sm text-muted-foreground"
            >
              Content
            </ResizablePanel>
          </ResizablePanelGroup>
        </Example>
        <Example label="Stacked">
          <ResizablePanelGroup
            direction="vertical"
            className="h-48 w-full max-w-md rounded-md border"
          >
            <ResizablePanel
              defaultSize={40}
              className="flex items-center justify-center text-sm text-muted-foreground"
            >
              Preview
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize preview" />
            <ResizablePanel
              defaultSize={60}
              className="flex items-center justify-center text-sm text-muted-foreground"
            >
              Console
            </ResizablePanel>
          </ResizablePanelGroup>
        </Example>
      </div>
    </Block>
  )
}

const proofPages = [
  "Autumn catalogue cover",
  "Spread 12, stationery",
  "Spread 24, binders",
  "Back cover",
]

export function CarouselBlock() {
  return (
    <Block
      id="component-carousel"
      title="Carousel"
      note="A region of slides the reader scrolls or steps through one at a time, with no autoplay. Drag it, or use the arrow buttons. Their hover and press motion are named options, hoverMotion and pressMotion, or the --carousel-nav-hover-motion and --carousel-nav-press-motion tokens: by default a colour change on hover and the preset's own press."
    >
      <div className="flex flex-col gap-7">
        <Example label="A proof's pages">
          <Carousel aria-label="Proof pages" className="w-full max-w-md">
            <CarouselContent>
              {proofPages.map((page) => (
                <CarouselItem
                  key={page}
                  className="flex h-40 items-center justify-center rounded-md border bg-muted text-sm text-muted-foreground"
                >
                  {page}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </Example>
        <Example label="Two at a time, with a basis-* class">
          <Carousel aria-label="Proof spreads" className="w-full max-w-md">
            <CarouselContent className="gap-3">
              {proofPages.map((page) => (
                <CarouselItem
                  key={page}
                  className="flex h-32 basis-[calc(50%-0.375rem)] items-center justify-center rounded-md border bg-muted text-sm text-muted-foreground"
                >
                  {page}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </Example>
        <Example label='hoverMotion="nudge" pressMotion="push"'>
          <Carousel aria-label="Proof pages, nudging buttons" className="w-full max-w-md">
            <CarouselContent>
              {proofPages.map((page) => (
                <CarouselItem
                  key={page}
                  className="flex h-40 items-center justify-center rounded-md border bg-muted text-sm text-muted-foreground"
                >
                  {page}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious hoverMotion="nudge" pressMotion="push" />
            <CarouselNext hoverMotion="nudge" pressMotion="push" />
          </Carousel>
        </Example>
        <Example label='hoverMotion="fill" pressMotion="spring"'>
          <Carousel aria-label="Proof pages, filling buttons" className="w-full max-w-md">
            <CarouselContent>
              {proofPages.map((page) => (
                <CarouselItem
                  key={page}
                  className="flex h-40 items-center justify-center rounded-md border bg-muted text-sm text-muted-foreground"
                >
                  {page}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious hoverMotion="fill" pressMotion="spring" />
            <CarouselNext hoverMotion="fill" pressMotion="spring" />
          </Carousel>
        </Example>
      </div>
    </Block>
  )
}

export function AspectRatioBlock() {
  return (
    <Block
      id="component-aspect-ratio"
      title="Aspect ratio"
      note="Holds a shape for an image, a video or an embed while it loads, so nothing jumps."
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Example label="Widescreen, 16∶9">
          <AspectRatio ratio={16 / 9} className="w-full overflow-hidden rounded-md border">
            <div className="flex items-center justify-center bg-muted text-xs text-muted-foreground">
              16∶9
            </div>
          </AspectRatio>
        </Example>
        <Example label="Square, 1∶1">
          <AspectRatio ratio={1} className="w-full overflow-hidden rounded-md border">
            <div className="flex items-center justify-center bg-muted text-xs text-muted-foreground">
              1∶1
            </div>
          </AspectRatio>
        </Example>
        <Example label="Portrait, 3∶4">
          <AspectRatio ratio={3 / 4} className="w-full overflow-hidden rounded-md border">
            <div className="flex items-center justify-center bg-muted text-xs text-muted-foreground">
              3∶4
            </div>
          </AspectRatio>
        </Example>
      </div>
    </Block>
  )
}

export function SpinnerBlock() {
  return (
    <Block
      id="component-spinner"
      title="Spinner"
      note="A turning ring for a wait too short to measure. Reduced motion fades it in place instead of turning."
    >
      <div className="flex flex-col gap-7">
        <Example label="Alone, labelled for a screen reader">
          <Spinner />
        </Example>
        <Example label="In a button that is sending">
          <Button loading>Send</Button>
        </Example>
        <Example label="Over a loading panel">
          <span className="flex h-24 w-full items-center justify-center rounded-md border text-muted-foreground">
            <Spinner label="Loading the run" />
          </span>
        </Example>
      </div>
    </Block>
  )
}

export function KbdBlock() {
  return (
    <Block
      id="component-kbd"
      title="Kbd"
      note="A keyboard key or shortcut, in the mono typeface on a raised keycap. --kbd-radius squares or rounds it."
    >
      <div className="flex flex-col gap-7">
        <Example label="A single key">
          <span className="flex items-center gap-2 text-sm text-foreground">
            Press <Kbd>Esc</Kbd> to close
          </span>
        </Example>
        <Example label="A chord, in a KbdGroup">
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>Shift</Kbd>
            <Kbd>P</Kbd>
          </KbdGroup>
        </Example>
        <Example label="Beside a menu item">
          <span className="flex w-56 items-center justify-between rounded-md border px-3 py-2 text-sm text-foreground">
            Command palette
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </span>
        </Example>
      </div>
    </Block>
  )
}

const printShops = [
  { name: "Hokuto Offset", src: "avatars/hokuto-offset.svg", note: "Offset litho, Kamakura" },
  { name: "Kanagawa Freight", src: "avatars/kanagawa-freight.svg", note: "Pallets and parcels" },
  { name: "Kamakura Bindery", src: "avatars/kamakura-bindery.svg", note: "Sewn and perfect bound" },
  {
    name: "Enoshima Letterpress",
    src: "avatars/enoshima-letterpress.svg",
    note: "No logo on file",
  },
]

export function AvatarBlock() {
  return (
    <Block
      id="component-avatar"
      title="Avatar"
      note="A picture that fades in once loaded, with initials while it loads or if it fails. Groups overlap along the reading direction."
    >
      <div className="flex flex-col gap-7">
        <Example label="Sizes: sm, default and lg">
          {(["sm", "default", "lg"] as const).map((size) => (
            <Avatar key={size} size={size}>
              <AvatarFallback>MT</AvatarFallback>
            </Avatar>
          ))}
          {(["sm", "default", "lg"] as const).map((size) => (
            <Avatar key={size} size={size}>
              <AvatarImage src={printShops[0]?.src} alt="Hokuto Offset" />
              <AvatarFallback>HO</AvatarFallback>
            </Avatar>
          ))}
        </Example>
        <div className="flex flex-col gap-3">
          <span className="text-xs text-muted-foreground">
            Images, and the initials when the last one fails to load
          </span>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {printShops.map((shop) => (
              <li key={shop.name} className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={shop.src} alt="" />
                  <AvatarFallback>{initialsOf(shop.name)}</AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">{shop.name}</span>
                  <span className="truncate text-[0.8125rem] text-muted-foreground">
                    {shop.note}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <Example label="Groups, with a count of the rest">
          <People names={projects[1].people} size="sm" />
          <People names={projects[2].people} />
          <People names={projects[1].people} size="lg" />
        </Example>
        <Example label="On a muted well, and right to left">
          <div className="rounded-lg bg-muted p-3">
            <AvatarGroup
              className="[--avatar-surface:var(--muted)]"
              aria-label="Ren Okada and Ana Ferreira"
            >
              <Avatar aria-hidden>
                <AvatarFallback>RO</AvatarFallback>
              </Avatar>
              <Avatar aria-hidden>
                <AvatarFallback>AF</AvatarFallback>
              </Avatar>
            </AvatarGroup>
          </div>
          <RightToLeft>
            <People names={projects[1].people} />
          </RightToLeft>
        </Example>
      </div>
    </Block>
  )
}

const questions = [
  {
    value: "proof",
    question: "How long does a proof take?",
    answer:
      "A digital proof is ready within a working day. A printed proof on the final paper takes three, and ships with the job ticket.",
  },
  {
    value: "changes",
    question: "Can I change files after approving a proof?",
    answer:
      "Until the plates are made, yes. Upload the new files and approve the next proof; the press slot stays yours for two days.",
  },
  {
    value: "paper",
    question: "Which papers can Hokuto Offset print on?",
    answer:
      "Uncoated and coated stocks from 80 to 350 gsm, including Munken Pure, Arena Natural and Gmund Bier.",
  },
]

/** Without end punctuation, which an English line in a right-to-left block shows at its start. */
const rightToLeftSections = [
  {
    value: "timing",
    question: "Proof timing",
    answer: "Digital in a working day, printed in three",
  },
  { value: "changes", question: "Changes after approval", answer: "Until the plates are made" },
]

export function AccordionBlock() {
  return (
    <Block
      id="component-accordion"
      title="Accordion"
      note="Headings that open a panel to its height while its text fades in. Tab between headings; Enter or Space opens one."
    >
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-3">
          <span className="text-xs text-muted-foreground">One at a time</span>
          <Accordion defaultValue={["proof"]}>
            {questions.map((item) => (
              <AccordionItem key={item.value} value={item.value}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-xs text-muted-foreground">
            Several open, contained, with a disabled heading
          </span>
          <Accordion multiple variant="contained" defaultValue={["inks", "binding"]}>
            <AccordionItem value="inks">
              <AccordionTrigger>Inks</AccordionTrigger>
              <AccordionContent>
                CMYK with one Pantone 7621 C spot for the cover title.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="binding">
              <AccordionTrigger>Binding</AccordionTrigger>
              <AccordionContent>
                Section sewn, 96 pages in six signatures of sixteen.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="varnish" disabled>
              <AccordionTrigger>Varnish (not available on uncoated paper)</AccordionTrigger>
              <AccordionContent>Spot gloss varnish on the cover.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-xs text-muted-foreground">Right to left</span>
          <RightToLeft>
            <Accordion defaultValue={["timing"]}>
              {rightToLeftSections.map((item) => (
                <AccordionItem key={item.value} value={item.value}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </RightToLeft>
        </div>
      </div>
    </Block>
  )
}

export function SliderBlock() {
  return (
    <Block
      id="component-slider"
      title="Slider"
      note="One value or a range. Click or use the arrow keys and the thumb glides there; drag and it follows the pointer. Page Up and Down take big steps, Home and End jump to the ends."
    >
      <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-7">
          <Field>
            <Slider defaultValue={70} step={5} format={{ style: "unit", unit: "percent" }}>
              <SliderLabel>Ink density</SliderLabel>
              <SliderValue />
            </Slider>
            <FieldDescription>How much ink the press lays down on uncoated stock.</FieldDescription>
          </Field>
          <Field>
            <Slider
              defaultValue={[90, 170]}
              min={60}
              max={300}
              step={10}
              largeStep={50}
              thumbLabels={["Lightest paper", "Heaviest paper"]}
            >
              <SliderLabel>Paper weight</SliderLabel>
              <SliderValue>{(values) => `${values.join(" to ")} gsm`}</SliderValue>
            </Slider>
          </Field>
          <Field disabled>
            <Slider defaultValue={3}>
              <SliderLabel>Bleed (set by the print shop)</SliderLabel>
              <SliderValue>{(values) => `${values[0]} mm`}</SliderValue>
            </Slider>
          </Field>
          <Field invalid>
            <Slider defaultValue={15} max={40}>
              <SliderLabel>Spine margin</SliderLabel>
              <SliderValue>{(values) => `${values[0]} mm`}</SliderValue>
            </Slider>
            <FieldError>Leave at least 18 mm for a sewn binding.</FieldError>
          </Field>
          <RightToLeft>
            <Slider defaultValue={[20, 60]} thumbLabels={["From", "To"]}>
              <SliderLabel>Right to left</SliderLabel>
              <SliderValue />
            </Slider>
          </RightToLeft>
        </div>
        <Slider
          defaultValue={60}
          orientation="vertical"
          thumbLabels={["Zoom"]}
          className="justify-items-center sm:border-s sm:ps-8"
        >
          <SliderValue className="col-start-1 justify-self-center">
            {(values) => `${values[0]}%`}
          </SliderValue>
        </Slider>
      </div>
    </Block>
  )
}

const formatting = [
  { value: "bold", label: "Bold", icon: BoldIcon },
  { value: "italic", label: "Italic", icon: ItalicIcon },
  { value: "underline", label: "Underline", icon: UnderlineIcon },
]

const alignments = [
  { value: "start", label: "Align to the start", icon: TextAlignStartIcon },
  { value: "center", label: "Centre", icon: TextAlignCenterIcon },
  { value: "end", label: "Align to the end", icon: TextAlignEndIcon },
]

export function ToggleGroupBlock() {
  const [view, setView] = useState(["list"])
  return (
    <Block
      id="component-toggle-group"
      title="Toggle group"
      note="Buttons that stay pressed, one at a time or several. Arrow keys move between them; Space or Enter presses one."
    >
      <div className="flex flex-col gap-7">
        <Example label="One at a time, segmented, always one on">
          <ToggleGroup
            value={view}
            onValueChange={(next) => next.length > 0 && setView(next)}
            aria-label="View"
          >
            <ToggleGroupItem value="list">
              <ListIcon aria-hidden />
              List
            </ToggleGroupItem>
            <ToggleGroupItem value="grid">
              <LayoutGridIcon aria-hidden />
              Grid
            </ToggleGroupItem>
            <ToggleGroupItem value="calendar">
              <CalendarDaysIcon aria-hidden />
              Calendar
            </ToggleGroupItem>
          </ToggleGroup>
        </Example>
        <Example label="Several, outlined, with a disabled toggle">
          <ToggleGroup
            multiple
            variant="outline"
            defaultValue={["matt", "silk"]}
            aria-label="Cover finish"
          >
            <ToggleGroupItem value="matt">Matt</ToggleGroupItem>
            <ToggleGroupItem value="silk">Silk</ToggleGroupItem>
            <ToggleGroupItem value="gloss">Gloss</ToggleGroupItem>
            <ToggleGroupItem value="foil" disabled>
              Foil
            </ToggleGroupItem>
          </ToggleGroup>
        </Example>
        <Example label="Icons, in a toolbar, with tooltips">
          <ToggleGroup multiple size="sm" defaultValue={["bold"]} aria-label="Text style">
            {formatting.map((item) => (
              <Tooltip key={item.value}>
                <TooltipTrigger
                  render={<ToggleGroupItem value={item.value} aria-label={item.label} />}
                >
                  <item.icon aria-hidden />
                </TooltipTrigger>
                <PreviewTooltipContent>{item.label}</PreviewTooltipContent>
              </Tooltip>
            ))}
          </ToggleGroup>
          <ToggleGroup variant="outline" size="sm" defaultValue={["start"]} aria-label="Alignment">
            {alignments.map((item) => (
              <ToggleGroupItem key={item.value} value={item.value} aria-label={item.label}>
                <item.icon aria-hidden />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Example>
        <Example label="Sizes: sm, default and lg">
          {(["sm", "default", "lg"] as const).map((size) => (
            <ToggleGroup
              key={size}
              size={size}
              defaultValue={["a4"]}
              aria-label={`Page size, ${size}`}
            >
              <ToggleGroupItem value="a4">A4</ToggleGroupItem>
              <ToggleGroupItem value="a5">A5</ToggleGroupItem>
            </ToggleGroup>
          ))}
        </Example>
        <Example label="Vertical, and right to left">
          <ToggleGroup
            orientation="vertical"
            variant="outline"
            defaultValue={["proof"]}
            aria-label="Stage"
          >
            <ToggleGroupItem value="proof">Proof</ToggleGroupItem>
            <ToggleGroupItem value="press">On press</ToggleGroupItem>
            <ToggleGroupItem value="shipped">Shipped</ToggleGroupItem>
          </ToggleGroup>
          <RightToLeft>
            <ToggleGroup variant="outline" defaultValue={["email"]} aria-label="Send proofs by">
              <ToggleGroupItem value="email">Email</ToggleGroupItem>
              <ToggleGroupItem value="post">Post</ToggleGroupItem>
              <ToggleGroupItem value="courier">Courier</ToggleGroupItem>
            </ToggleGroup>
          </RightToLeft>
        </Example>
      </div>
    </Block>
  )
}

export function DialogBlock() {
  return (
    <Block
      id="component-dialog"
      title="Dialog"
      note="Modal surface, backdrop and motion from tokens. Esc, outside click and focus return come from Base UI."
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <InviteDialog trigger={<Button variant="outline" />} />
          <p className="text-[0.8125rem] text-muted-foreground">
            A question that must be answered before going on takes an{" "}
            <a
              href="#/components/alert-dialog"
              className="rounded-sm text-foreground underline decoration-foreground/30 underline-offset-4 focus-ring outline-none hover:decoration-foreground"
            >
              alert dialog
            </a>
            .
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5 text-[0.8125rem]">
          {[
            ["Surface", "bg-popover, rounded-dialog, shadow-dialog"],
            ["Backdrop", "bg-overlay with motion-fade"],
            ["Enter", "motion-pop at duration-base, ease-enter"],
            ["Exit", "duration-fast, ease-exit, reversible"],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-mono text-xs">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Block>
  )
}

function ApproveProofDialog() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button />}>Approve proof 4</AlertDialogTrigger>
      <PreviewAlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Approve proof 4 for press?</AlertDialogTitle>
          <AlertDialogDescription>
            Hokuto Offset makes the plates from this proof tomorrow morning. Changes after that need
            a new proof.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Not yet</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => toast.add({ type: "success", title: "Proof 4 approved" })}
          >
            Approve proof
          </AlertDialogAction>
        </AlertDialogFooter>
      </PreviewAlertDialogContent>
    </AlertDialog>
  )
}

/** In a right-to-left block, English text drops its end punctuation, which would show at its start. */
function DeleteProofDialog({ rightToLeft = false }: { rightToLeft?: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        <Trash2Icon aria-hidden />
        {rightToLeft ? "Delete proof 3, right to left" : "Delete proof 3"}
      </AlertDialogTrigger>
      <PreviewAlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia variant="destructive">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete proof 3{rightToLeft ? "" : "?"}</AlertDialogTitle>
          <AlertDialogDescription>
            {rightToLeft
              ? "The PDF and its 14 comments are deleted for everyone"
              : "The PDF and its 14 comments are deleted for everyone. This cannot be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep proof</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => toast.add({ title: "Proof 3 deleted" })}
          >
            Delete proof
          </AlertDialogAction>
        </AlertDialogFooter>
      </PreviewAlertDialogContent>
    </AlertDialog>
  )
}

export function AlertDialogBlock() {
  return (
    <Block
      id="component-alert-dialog"
      title="Alert dialog"
      note="A question with a cancel and an action. Focus starts on the cancel button; Esc answers no, and a click outside does nothing."
    >
      <div className="flex flex-col gap-7">
        <Example label="Confirm">
          <ApproveProofDialog />
        </Example>
        <Example label="Destructive, with an icon">
          <DeleteProofDialog />
          <CancelRunDialog trigger={<Button variant="destructive" />} />
        </Example>
        <Example label="Right to left">
          <RightToLeft>
            <DeleteProofDialog rightToLeft />
          </RightToLeft>
        </Example>
      </div>
    </Block>
  )
}

const pressSlots = [
  ["Mon 2 Dec", "Autumn catalogue", "Heidelberg XL 106"],
  ["Wed 4 Dec", "Coastal atlas", "Heidelberg XL 106"],
  ["Fri 6 Dec", "Winter postcards", "Ryobi 524"],
] as const

const studioLinks = ["Runs", "Proofs", "Papers", "Print shops", "Team", "Billing"]

/** In a right-to-left block, English text drops its end punctuation, which would show at its start. */
function JobTicketSheet({
  rightToLeft = false,
  floating = false,
}: {
  rightToLeft?: boolean
  floating?: boolean
}) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant={floating ? "secondary" : "outline"} />}>
        {rightToLeft ? "Job ticket, right to left" : floating ? "Floating" : "From the end"}
      </SheetTrigger>
      <PreviewSheetContent className={floating ? "[--sheet-inset:calc(var(--spacing)*3)]" : ""}>
        <SheetHeader>
          <SheetTitle>Job ticket, Autumn catalogue</SheetTitle>
          <SheetDescription>
            {rightToLeft
              ? "Hokuto Offset prints from this ticket"
              : "Hokuto Offset prints from this ticket. Changes reach the press room at once."}
          </SheetDescription>
        </SheetHeader>
        <SheetBody
          render={
            <form id={rightToLeft ? "ticket-rtl" : floating ? "ticket-floating" : "ticket"} />
          }
        >
          <Field>
            <FieldLabel>Copies</FieldLabel>
            <Input defaultValue="2,400" inputMode="numeric" autoComplete="off" />
          </Field>
          <Field>
            <FieldLabel>Note to the press room</FieldLabel>
            <Textarea
              defaultValue={`Run the cover last, after the spot colour is approved on press${rightToLeft ? "" : "."}`}
            />
          </Field>
          <Field orientation="horizontal" className="justify-between">
            <FieldContent>
              <FieldLabel>Rush</FieldLabel>
              <FieldDescription>
                Ships in 4 working days, 30% surcharge{rightToLeft ? "" : "."}
              </FieldDescription>
            </FieldContent>
            <Switch />
          </Field>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
          <SheetClose
            render={<Button />}
            onClick={() => toast.add({ type: "success", title: "Job ticket saved" })}
          >
            Save ticket
          </SheetClose>
        </SheetFooter>
      </PreviewSheetContent>
    </Sheet>
  )
}

/** A sheet of navigation: its items stay links, and following one closes the sheet. */
function StudioSheet() {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="outline" />}>From the start</SheetTrigger>
      <PreviewSheetContent side="inline-start" className="max-w-xs">
        <SheetHeader>
          <SheetTitle>Tidewater Press</SheetTitle>
          <SheetDescription>Studio, 4 members</SheetDescription>
        </SheetHeader>
        <SheetBody render={<nav aria-label="Studio" />} className="gap-1 px-3">
          {studioLinks.map((link) => (
            <a
              key={link}
              href={`#studio-${link.toLowerCase().replace(/ /g, "-")}`}
              onClick={(event) => {
                event.preventDefault()
                setOpen(false)
              }}
              className="rounded-md px-3 py-2 text-sm font-medium focus-ring transition-[color,background-color] duration-fast ease-standard outline-none hover:bg-accent hover:text-accent-foreground"
            >
              {link}
            </a>
          ))}
        </SheetBody>
      </PreviewSheetContent>
    </Sheet>
  )
}

export function SheetBlock() {
  return (
    <Block
      id="component-sheet"
      title="Sheet"
      note="A dialog that slides in from an edge. Focus moves in and stays; Esc or the backdrop closes it, and it turns back if closed while it opens."
    >
      <div className="flex flex-col gap-7">
        <Example label="From each edge">
          <JobTicketSheet />
          <StudioSheet />
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>From the top</SheetTrigger>
            <PreviewSheetContent side="top">
              <SheetHeader>
                <SheetTitle>Press slots this week</SheetTitle>
                <SheetDescription>Booked with Hokuto Offset.</SheetDescription>
              </SheetHeader>
              <SheetBody className="pb-6">
                <ul className="flex flex-col divide-y rounded-lg border">
                  {pressSlots.map(([day, run, press]) => (
                    <li key={day} className="flex items-center gap-4 px-4 py-2.5">
                      <span className="w-24 text-[0.8125rem] text-muted-foreground tabular-nums">
                        {day}
                      </span>
                      <span className="flex-1 font-medium">{run}</span>
                      <span className="text-[0.8125rem] text-muted-foreground">{press}</span>
                    </li>
                  ))}
                </ul>
              </SheetBody>
            </PreviewSheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>From the bottom</SheetTrigger>
            <PreviewSheetContent side="bottom">
              <SheetHeader>
                <SheetTitle>Share proof 3</SheetTitle>
                <SheetDescription>Anyone with the link can view and comment.</SheetDescription>
              </SheetHeader>
              <SheetBody className="pb-6">
                <div className="flex gap-2">
                  <Input
                    aria-label="Proof link"
                    readOnly
                    defaultValue="tidewater.press/p/autumn-3"
                    className="max-w-sm"
                  />
                  <SheetClose
                    render={<Button />}
                    onClick={() => toast.add({ title: "Link copied" })}
                  >
                    <CopyIcon aria-hidden />
                    Copy link
                  </SheetClose>
                </div>
              </SheetBody>
            </PreviewSheetContent>
          </Sheet>
        </Example>
        <Example label="Floating, with --sheet-inset">
          <JobTicketSheet floating />
        </Example>
        <Example label="Right to left: the end is on the left">
          <RightToLeft>
            <JobTicketSheet rightToLeft />
          </RightToLeft>
        </Example>
      </div>
    </Block>
  )
}

interface Paper {
  value: string
  label: string
}

const paperStocks: Paper[] = [
  { value: "arena-natural", label: "Arena Natural 90 gsm" },
  { value: "freelife-vellum", label: "Freelife Vellum 100 gsm" },
  { value: "magno-satin", label: "Magno Satin 115 gsm" },
  { value: "munken-pure", label: "Munken Pure 120 gsm" },
  { value: "gmund-bier", label: "Gmund Bier 140 gsm" },
  { value: "olin-rough", label: "Olin Rough 150 gsm" },
  { value: "magno-gloss", label: "Magno Gloss 170 gsm" },
  { value: "arena-rough", label: "Arena Rough 240 gsm" },
  { value: "materica-kraft", label: "Materica Kraft 300 gsm" },
]

const paperGroups: Array<{ value: string; items: Paper[] }> = [
  {
    value: "Uncoated",
    items: paperStocks.filter((paper) => /Arena|Munken|Olin/.test(paper.label)),
  },
  { value: "Coated", items: paperStocks.filter((paper) => /Magno/.test(paper.label)) },
  {
    value: "Recycled",
    items: paperStocks.filter((paper) => /Freelife|Gmund|Materica/.test(paper.label)),
  },
]

const approvers: Paper[] = [
  { value: "mika", label: "Mika Tanaka" },
  { value: "ren", label: "Ren Okada" },
  { value: "ana", label: "Ana Ferreira" },
  { value: "sol", label: "Sol Bianchi" },
  { value: "kai", label: "Kai Mori" },
  { value: "hokuto", label: "Hokuto Offset" },
]

function PaperItems() {
  return (
    <ComboboxList>
      {(paper: Paper) => (
        <ComboboxItem key={paper.value} value={paper}>
          {paper.label}
        </ComboboxItem>
      )}
    </ComboboxList>
  )
}

export function ComboboxBlock() {
  return (
    <Block
      id="component-combobox"
      title="Combobox"
      note="Type to narrow the list. Arrows move, Enter chooses, Esc closes; with several values, Arrow Left from the start of the input moves into the chips and Backspace removes one."
    >
      <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
        <Field>
          <FieldLabel>Paper stock</FieldLabel>
          <Combobox items={paperStocks} defaultValue={paperStocks[3]}>
            <ComboboxInput placeholder="Search 9 stocks" showClear />
            <PreviewComboboxContent>
              <ComboboxEmpty>No stock matches. Hokuto Offset can order one in.</ComboboxEmpty>
              <PaperItems />
            </PreviewComboboxContent>
          </Combobox>
          <FieldDescription>Try typing “rough” or “gloss”.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Send proofs to</FieldLabel>
          <Combobox items={approvers} multiple defaultValue={[approvers[1], approvers[2]]}>
            <ComboboxChips>
              <ComboboxValue>
                {(people: Paper[]) =>
                  people.map((person) => (
                    <ComboboxChip key={person.value}>{person.label}</ComboboxChip>
                  ))
                }
              </ComboboxValue>
              <ComboboxChipsInput placeholder="Add a person" />
            </ComboboxChips>
            <PreviewComboboxContent>
              <ComboboxEmpty>Nobody by that name is in the studio.</ComboboxEmpty>
              <ComboboxList>
                {(person: Paper) => (
                  <ComboboxItem key={person.value} value={person}>
                    {person.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </PreviewComboboxContent>
          </Combobox>
          <FieldDescription>Each of them gets the proof by email.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Cover stock, grouped by finish</FieldLabel>
          <Combobox items={paperGroups}>
            <ComboboxInput placeholder="Name or weight" />
            <PreviewComboboxContent>
              <ComboboxEmpty>No stock matches.</ComboboxEmpty>
              <ComboboxList>
                {(group: (typeof paperGroups)[number]) => (
                  <ComboboxGroup key={group.value} items={group.items}>
                    <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
                    <ComboboxCollection>
                      {(paper: Paper) => (
                        <ComboboxItem key={paper.value} value={paper}>
                          {paper.label}
                        </ComboboxItem>
                      )}
                    </ComboboxCollection>
                  </ComboboxGroup>
                )}
              </ComboboxList>
            </PreviewComboboxContent>
          </Combobox>
        </Field>
        <Field invalid>
          <FieldLabel>Text stock</FieldLabel>
          <Combobox items={paperStocks} defaultValue={paperStocks[8]}>
            <ComboboxInput />
            <PreviewComboboxContent>
              <ComboboxEmpty>No stock matches.</ComboboxEmpty>
              <PaperItems />
            </PreviewComboboxContent>
          </Combobox>
          <FieldError>300 gsm is too heavy to fold for a 96-page book.</FieldError>
        </Field>
        <Field disabled>
          <FieldLabel>Endpaper stock</FieldLabel>
          <Combobox items={paperStocks} defaultValue={paperStocks[4]} disabled>
            <ComboboxInput />
            <PreviewComboboxContent>
              <PaperItems />
            </PreviewComboboxContent>
          </Combobox>
          <FieldDescription>Set by the print shop.</FieldDescription>
        </Field>
        <RightToLeft>
          <Field>
            <FieldLabel>Right to left</FieldLabel>
            <Combobox items={approvers} multiple defaultValue={[approvers[0]]}>
              <ComboboxChips>
                <ComboboxValue>
                  {(people: Paper[]) =>
                    people.map((person) => (
                      <ComboboxChip key={person.value}>{person.label}</ComboboxChip>
                    ))
                  }
                </ComboboxValue>
                <ComboboxChipsInput placeholder="Add a person" />
              </ComboboxChips>
              <PreviewComboboxContent>
                <ComboboxEmpty>Nobody by that name</ComboboxEmpty>
                <ComboboxList>
                  {(person: Paper) => (
                    <ComboboxItem key={person.value} value={person}>
                      {person.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </PreviewComboboxContent>
            </Combobox>
          </Field>
        </RightToLeft>
      </div>
    </Block>
  )
}

type Run = {
  id: string
  name: string
  client: string
  pages: number
  copies: number
  due: string
  status: readonly ["secondary" | "success" | "warning" | "destructive", string]
}

const runs: readonly Run[] = [
  {
    id: "autumn",
    name: "Autumn catalogue",
    client: "Tidewater Press",
    pages: 96,
    copies: 2400,
    due: "2026-12-02",
    status: ["secondary", "On press"],
  },
  {
    id: "atlas",
    name: "Coastal atlas",
    client: "Northwind Maps",
    pages: 212,
    copies: 800,
    due: "2026-12-14",
    status: ["warning", "Proofing"],
  },
  {
    id: "menus",
    name: "Winter menus",
    client: "Kanso Kitchen",
    pages: 4,
    copies: 3000,
    due: "2026-11-28",
    status: ["destructive", "Overdue"],
  },
  {
    id: "zine",
    name: "Harbour zine 7",
    client: "Harbour Collective",
    pages: 32,
    copies: 600,
    due: "2026-12-09",
    status: ["secondary", "Queued"],
  },
  {
    id: "spring",
    name: "Spring lookbook",
    client: "Atelier Sol",
    pages: 48,
    copies: 1500,
    due: "2026-11-20",
    status: ["success", "Shipped"],
  },
]

const dueFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" })
const countFormat = new Intl.NumberFormat("en")

function RunsTable() {
  const [sorted, sortBy] = useSorted(runs, { key: "due", direction: "ascending" })
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set(["atlas"]))
  const all = selected.size === runs.length
  const toggle = (id: string, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="py-4">
        <CardTitle className="text-base">Print runs</CardTitle>
        <CardDescription className="tabular-nums">
          {selected.size} of {runs.length} selected
        </CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            disabled={selected.size === 0}
            onClick={() =>
              toast.add({
                title: `${selected.size} ${selected.size === 1 ? "docket" : "dockets"} sent to print`,
                description: "Hokuto Offset gets them with the next delivery.",
              })
            }
          >
            Print dockets
          </Button>
        </CardAction>
      </CardHeader>
      <Table aria-label="Print runs" className="border-t">
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox
                aria-label="Select all runs"
                checked={all}
                indeterminate={selected.size > 0 && !all}
                onCheckedChange={(checked) =>
                  setSelected(checked ? new Set(runs.map((run) => run.id)) : new Set())
                }
              />
            </TableHead>
            <TableHead {...sortBy("name")}>Run</TableHead>
            <TableHead>Client</TableHead>
            <TableHead className="text-end" {...sortBy("pages")}>
              Pages
            </TableHead>
            <TableHead className="text-end" {...sortBy("copies")}>
              Copies
            </TableHead>
            <TableHead {...sortBy("due")}>Due</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((run) => (
            <TableRow key={run.id} selected={selected.has(run.id)}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${run.name}`}
                  checked={selected.has(run.id)}
                  onCheckedChange={(checked) => toggle(run.id, checked)}
                />
              </TableCell>
              <TableCell className="font-medium">{run.name}</TableCell>
              <TableCell className="text-muted-foreground">{run.client}</TableCell>
              <TableCell className="text-end tabular-nums">{run.pages}</TableCell>
              <TableCell className="text-end tabular-nums">
                {countFormat.format(run.copies)}
              </TableCell>
              <TableCell className="tabular-nums">{dueFormat.format(new Date(run.due))}</TableCell>
              <TableCell>
                <Badge variant={run.status[0]}>{run.status[1]}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

const onHand = [
  { name: "Munken Pure", weight: 120, sheets: 18000 },
  { name: "Arena Natural", weight: 90, sheets: 24500 },
  { name: "Gmund Bier", weight: 140, sheets: 3200 },
  { name: "Magno Gloss", weight: 170, sheets: 9750 },
]

function StockTable({
  rightToLeft = false,
  sortMotion,
}: {
  rightToLeft?: boolean
  sortMotion?: TableSortMotion
}) {
  const [sorted, sortBy] = useSorted(onHand, { key: "sheets", direction: "descending" })
  return (
    <Table density="dense" sortMotion={sortMotion}>
      <TableCaption>
        {rightToLeft
          ? "Right to left: sorting, alignment and the arrow follow the inline direction"
          : "Paper in the press room, counted Monday."}
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead {...sortBy("name")}>Stock</TableHead>
          <TableHead className="text-end" {...sortBy("weight")}>
            Weight
          </TableHead>
          <TableHead className="text-end" {...sortBy("sheets")}>
            Sheets
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((stock) => (
          <TableRow key={stock.name}>
            <TableCell className="font-medium">{stock.name}</TableCell>
            <TableCell className="text-end text-muted-foreground tabular-nums">
              <bdi>{stock.weight} gsm</bdi>
            </TableCell>
            <TableCell className="text-end tabular-nums">
              {countFormat.format(stock.sheets)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell className="text-end tabular-nums">
            {countFormat.format(onHand.reduce((total, stock) => total + stock.sheets, 0))}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

export function TableBlock() {
  return (
    <OpenBlock
      id="component-table"
      title="Table"
      note="Press a heading to sort by it, again to reverse; with Sorting set to Animated in the panel, the rows glide to their new places. Tick rows to select them, or the heading's box for all. On a narrow screen the table scrolls sideways, and Tab reaches it so the arrow keys can too."
    >
      <RunsTable />
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
        <Example label='density="dense", with a footer and a caption'>
          <StockTable />
        </Example>
        <Example label='Right to left, with sortMotion="animated"'>
          <RightToLeft>
            <StockTable rightToLeft sortMotion="animated" />
          </RightToLeft>
        </Example>
      </div>
    </OpenBlock>
  )
}

/** A pretend export: from 0 it climbs in uneven steps to 100 while running. */
function useExport() {
  const [value, setValue] = useState(40)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setValue((current) => {
        const next = Math.min(100, current + 7 + Math.round(Math.random() * 14))
        if (next === 100) setRunning(false)
        return next
      })
    }, 700)
    return () => clearInterval(timer)
  }, [running])
  const start = () => {
    setValue(0)
    setRunning(true)
  }
  return { value, running, start }
}

export function ProgressBlock() {
  const pdf = useExport()
  return (
    <Block
      id="component-progress"
      title="Progress"
      note="Press Export to watch the bar grow at the slow duration. With no value it is indeterminate and sweeps; with reduced motion it fades in place instead."
    >
      <div className="grid grid-cols-1 items-start gap-x-10 gap-y-8 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Progress value={pdf.value}>
            <ProgressLabel>Proof 4 as PDF</ProgressLabel>
            <ProgressValue>
              {(formatted, value) => (value === 100 ? "Ready" : formatted)}
            </ProgressValue>
          </Progress>
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            disabled={pdf.running}
            onClick={pdf.start}
          >
            <DownloadIcon aria-hidden />
            {pdf.running ? "Exporting" : "Export"}
          </Button>
        </div>
        <Progress value={1632} max={2400}>
          <ProgressLabel>Sheets printed</ProgressLabel>
          <ProgressValue>
            {(_, value) => `${countFormat.format(value ?? 0)} of 2,400`}
          </ProgressValue>
        </Progress>
        <Progress value={null}>
          <ProgressLabel>Preparing proof 5</ProgressLabel>
          <ProgressValue>{() => "Waiting for Hokuto Offset"}</ProgressValue>
        </Progress>
        <Example label="No label row: named with aria-label">
          <Progress value={25} aria-label="Uploading photographs" />
        </Example>
        <div className="sm:col-span-2">
          <RightToLeft>
            <div className="grid grid-cols-1 items-start gap-x-10 gap-y-8 sm:grid-cols-2">
              <Progress value={68}>
                <ProgressLabel>Right to left</ProgressLabel>
                <ProgressValue />
              </Progress>
              <Progress value={null}>
                <ProgressLabel>Indeterminate</ProgressLabel>
              </Progress>
            </div>
          </RightToLeft>
        </div>
      </div>
    </Block>
  )
}

function ProofCard({ loading }: { loading: boolean }) {
  return (
    <Card aria-busy={loading} aria-label={loading ? "Loading proof 4" : undefined}>
      <CardHeader className="flex items-center gap-3">
        {loading ? (
          <>
            <SkeletonAvatar />
            <div className="flex min-w-0 flex-col">
              <SkeletonText lines={1} className="w-16" />
              <SkeletonText lines={1} className="w-32 text-[0.8125rem]" />
            </div>
          </>
        ) : (
          <>
            <Avatar aria-hidden>
              <AvatarImage src="avatars/hokuto-offset.svg" alt="" />
              <AvatarFallback>HO</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <CardTitle className="text-sm">Proof 4</CardTitle>
              <CardDescription className="text-[0.8125rem]">Hokuto Offset, 9:40</CardDescription>
            </div>
          </>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {loading ? (
          <>
            <Skeleton className="aspect-[3/2] w-full" />
            <SkeletonText />
          </>
        ) : (
          <>
            <div className="flex aspect-[3/2] w-full flex-col justify-end gap-1 rounded-skeleton bg-primary p-5 text-primary-foreground">
              <span className="type-heading text-2xl leading-tight">Autumn catalogue</span>
              <span className="text-[0.8125rem] opacity-80">Tidewater Press, 2026</span>
            </div>
            <p className="text-sm text-pretty text-muted-foreground">
              The cover now matches proof 3. Pages 40 to 47 were re-ripped with the corrected spot
              colour, and the spine is 2 mm wider.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export function SkeletonBlock() {
  const [loading, setLoading] = useState(true)
  return (
    <Block
      id="component-skeleton"
      title="Skeleton"
      note="Placeholders in the shape of what is coming: lines of text, an avatar, a card. Switch Loaded to swap in the content. The band sweeps one way or back and forth; with reduced motion it stops."
    >
      <div className="flex flex-col gap-8">
        <Field orientation="horizontal">
          <Switch checked={!loading} onCheckedChange={(checked) => setLoading(!checked)} />
          <FieldLabel>Loaded</FieldLabel>
        </Field>
        <div className="grid grid-cols-1 items-start gap-x-10 gap-y-8 sm:grid-cols-2">
          <ProofCard loading={loading} />
          <div className="flex flex-col gap-8">
            <Example label="Text, sweeping one way: the Sweep setting in the panel">
              <SkeletonText />
            </Example>
            <Example label='sweep="back-and-forth": across and back, with no jump'>
              <div className="flex w-full items-center gap-3">
                <SkeletonAvatar sweep="back-and-forth" />
                <SkeletonText lines={2} sweep="back-and-forth" />
              </div>
            </Example>
            <Example label="Avatars, in each size">
              <SkeletonAvatar size="sm" />
              <SkeletonAvatar />
              <SkeletonAvatar size="lg" />
            </Example>
            <Example label="A list row">
              <div className="flex w-full items-center gap-3">
                <SkeletonAvatar />
                <span className="flex min-w-0 flex-1 flex-col">
                  <SkeletonText lines={1} className="w-28" />
                  <SkeletonText lines={1} className="w-20 text-[0.8125rem]" />
                </span>
                <Skeleton className="h-5.5 w-16" />
              </div>
            </Example>
            <Example label="Right to left: the band sweeps from the right">
              <RightToLeft>
                <div className="flex w-full items-center gap-3">
                  <SkeletonAvatar />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <SkeletonText lines={1} className="w-28" />
                    <SkeletonText lines={1} className="w-20 text-[0.8125rem]" />
                  </span>
                </div>
              </RightToLeft>
            </Example>
          </div>
        </div>
      </div>
    </Block>
  )
}

const marqueeStocks = ["Munken Pure", "Colorplan", "Conqueror", "Mohawk", "Arena", "Tintoretto"]

export function MarqueeBlock() {
  return (
    <Block
      id="component-marquee"
      title="Marquee"
      note="A row of content that scrolls past without end: logos, short testimonials, a ticker. Reduced motion holds it still."
    >
      <div className="flex flex-col gap-6">
        <Example label="Paper stocks, pausing on hover">
          <Marquee pauseOnHover className="w-full">
            {marqueeStocks.map((stock) => (
              <Badge key={stock} variant="secondary" className="shrink-0 text-sm">
                {stock}
              </Badge>
            ))}
          </Marquee>
        </Example>
        <Example label="Reversed">
          <Marquee reverse className="w-full">
            {marqueeStocks.map((stock) => (
              <Badge key={stock} variant="outline" className="shrink-0 text-sm">
                {stock}
              </Badge>
            ))}
          </Marquee>
        </Example>
        <Example label="Right to left: the copies lay out the other way, so travel flips too">
          <RightToLeft>
            <Marquee className="w-full">
              {marqueeStocks.map((stock) => (
                <Badge key={stock} variant="secondary" className="shrink-0 text-sm">
                  {stock}
                </Badge>
              ))}
            </Marquee>
          </RightToLeft>
        </Example>
        <Example label="Vertical: scrolls upward">
          <Marquee vertical className="h-40">
            {marqueeStocks.map((stock) => (
              <Badge key={stock} variant="secondary" className="shrink-0 text-sm">
                {stock}
              </Badge>
            ))}
          </Marquee>
        </Example>
      </div>
    </Block>
  )
}

export function ShimmerButtonBlock() {
  return (
    <Block
      id="component-shimmer-button"
      title="Shimmer button"
      note="A Button with a light panning across its border ring on a loop, for a primary call to action worth a second glance. Reduced motion drops the sweep."
    >
      <div className="flex flex-wrap items-center gap-4">
        <ShimmerButton>Get started</ShimmerButton>
        <ShimmerButton variant="secondary">Request a proof</ShimmerButton>
        <ShimmerButton variant="outline">Download catalogue</ShimmerButton>
        <ShimmerButton disabled>Sold out</ShimmerButton>
      </div>
    </Block>
  )
}

export function RainbowButtonBlock() {
  return (
    <Block
      id="component-rainbow-button"
      title="Rainbow button"
      note="A Button with a multi-hue band panning across its border on a loop, a livelier call to action than Shimmer Button's sweep. Reduced motion freezes the band."
    >
      <div className="flex flex-wrap items-center gap-4">
        <RainbowButton>Get started</RainbowButton>
        <RainbowButton variant="secondary">Request a proof</RainbowButton>
        <RainbowButton variant="outline">Download catalogue</RainbowButton>
        <RainbowButton disabled>Sold out</RainbowButton>
      </div>
    </Block>
  )
}

export function AuroraTextBlock() {
  return (
    <Block
      id="component-aurora-text"
      title="Aurora text"
      note="Text coloured by a slow-moving aurora of hue, for a headline accent. Reduced motion freezes the gradient."
    >
      <p className="font-heading text-3xl font-semibold">
        <AuroraText>Ship something beautiful</AuroraText>
      </p>
    </Block>
  )
}

export function RetroGridBlock() {
  return (
    <Block
      id="component-retro-grid"
      title="Retro grid"
      note="A grid of lines tilted into the distance, scrolling forward on a loop, for a hero or landing section's backdrop. Reduced motion holds the grid still."
    >
      <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-card border">
        <RetroGrid />
        <p className="relative font-heading text-2xl font-semibold">Welcome to the future</p>
      </div>
    </Block>
  )
}

export function AnimatedGridPatternBlock() {
  return (
    <Block
      id="component-animated-grid-pattern"
      title="Animated grid pattern"
      note="A skewed grid of lines fading to its edges, with a few of its squares gently fading in and out at a time, each moving on once it has faded: a hero or landing section's backdrop with more life than a static grid. Reduced motion keeps the grid and lights no squares."
    >
      <div className="relative flex h-96 w-full items-center justify-center overflow-hidden rounded-card border">
        <AnimatedGridPattern />
        <p className="relative font-heading text-2xl font-semibold">Always a little alive</p>
      </div>
      <Example label="skew={0}, a flat grid">
        <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-card border">
          <AnimatedGridPattern skew={0} />
          <p className="relative font-heading text-xl font-semibold">Square to the page</p>
        </div>
      </Example>
    </Block>
  )
}

export function InteractiveHoverButtonBlock() {
  return (
    <Block
      id="component-interactive-hover-button"
      title="Interactive hover button"
      note="A Button whose surface fills with the accent colour in a growing circle on hover or focus, a livelier affordance than a flat colour change."
    >
      <div className="flex flex-wrap items-center gap-4">
        <InteractiveHoverButton>Get started</InteractiveHoverButton>
        <InteractiveHoverButton variant="secondary">Request a proof</InteractiveHoverButton>
        <InteractiveHoverButton variant="outline">Download catalogue</InteractiveHoverButton>
        <InteractiveHoverButton disabled>Sold out</InteractiveHoverButton>
      </div>
    </Block>
  )
}

export function TextAnimateBlock() {
  return (
    <Block
      id="component-text-animate"
      title="Text animate"
      note="Text that animates in word by word, each word rising and fading into place with a staggered delay, for a headline or intro line worth a second look on first paint. Reduced motion skips straight to the finished state."
    >
      <p className="font-heading text-2xl font-semibold">
        <TextAnimate>Built for the agents writing your next interface</TextAnimate>
      </p>
    </Block>
  )
}

export function BorderBeamBlock() {
  return (
    <Block
      id="component-border-beam"
      title="Border beam"
      note="A point of light that travels the border of whatever it sits in, at a constant speed. Reduced motion holds it still."
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Example label="On a card">
          <Card className="relative w-full overflow-hidden">
            <BorderBeam />
            <CardHeader>
              <CardTitle>Autumn catalogue</CardTitle>
              <CardDescription>Proof ready for review</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              48 pages, perfect bound.
            </CardContent>
          </Card>
        </Example>
        <Example label="Reversed, a larger beam">
          <Card className="relative w-full overflow-hidden">
            <BorderBeam reverse size={88} />
            <CardHeader>
              <CardTitle>Spring catalogue</CardTitle>
              <CardDescription>Awaiting proof</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              32 pages, saddle stitched.
            </CardContent>
          </Card>
        </Example>
      </div>
    </Block>
  )
}

export function NumberTickerBlock() {
  return (
    <Block
      id="component-number-ticker"
      title="Number ticker"
      note="A number that counts up to its value once scrolled into view, instead of appearing already at rest. Reduced motion skips straight to the final value."
    >
      <div className="flex flex-wrap items-center gap-8">
        <Example label="Whole number">
          <p className="font-heading text-4xl font-semibold">
            <NumberTicker value={2847} />
          </p>
        </Example>
        <Example label="Decimal">
          <p className="font-heading text-4xl font-semibold">
            <NumberTicker value={98.6} decimalPlaces={1} />
          </p>
        </Example>
        <Example label="Counting down">
          <p className="font-heading text-4xl font-semibold">
            <NumberTicker value={0} startValue={120} />
          </p>
        </Example>
      </div>
    </Block>
  )
}

const STREAMING_TEXT_SENTENCE =
  "Hokusai keeps every surface a token away from the next preset, so a new brand never means a rewrite."

function StreamingTextDemo() {
  const [text, setText] = useState("")

  useEffect(() => {
    let shown = 0
    const id = window.setInterval(() => {
      shown = Math.min(shown + 3, STREAMING_TEXT_SENTENCE.length)
      setText(STREAMING_TEXT_SENTENCE.slice(0, shown))
      if (shown >= STREAMING_TEXT_SENTENCE.length) window.clearInterval(id)
    }, 90)
    return () => window.clearInterval(id)
  }, [])

  return (
    <p className="text-lg">
      <StreamingText text={text} />
    </p>
  )
}

export function StreamingTextBlock() {
  return (
    <Block
      id="component-streaming-text"
      title="Streaming text"
      note="Text that reveals grapheme by grapheme as it arrives, for a response streaming in from a model. Appending more continues the reveal rather than restarting it. Reduced motion skips straight to the fully revealed state."
    >
      <StreamingTextDemo />
    </Block>
  )
}

export function MagicCardBlock() {
  return (
    <Block
      id="component-magic-card"
      title="Magic card"
      note="A Card with a glow that traces its border near the pointer, instead of a flat hover state. Shows on keyboard focus too, centred. Reduced motion drops the fade but keeps the glow tracking the pointer."
    >
      <div className="flex flex-col gap-6">
        <MagicCard className="w-full max-w-xs">
          <CardHeader>
            <CardTitle>Autumn catalogue</CardTitle>
            <CardDescription>A narrower card</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            48 pages, perfect bound.
          </CardContent>
          <CardFooter>
            <Button size="sm">View proof</Button>
          </CardFooter>
        </MagicCard>
        <MagicCard className="w-full">
          <CardHeader>
            <CardTitle>Spring catalogue</CardTitle>
            <CardDescription>A wider card, same glow proportion</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            32 pages, saddle stitched, a wider card to show the glow keeping the same proportion
            rather than a fixed size.
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="secondary">
              Request a proof
            </Button>
          </CardFooter>
        </MagicCard>
      </div>
    </Block>
  )
}

export function ToolChipsBlock() {
  return (
    <Block
      id="component-tool-chips"
      title="Tool chips"
      note="A row of small pills naming an agent's tool calls, status-first: a queued call sits dimmed and waits, a running one carries a Spinner, and done or error swap that for a check or a cross."
    >
      <ToolChips
        chips={[
          { label: "read_file", status: "pending" },
          { label: "run_tests", status: "running" },
          { label: "web_search", status: "done" },
          { label: "deploy", status: "error" },
        ]}
      />
    </Block>
  )
}

export function BentoGridBlock() {
  return (
    <Block
      id="component-bento-grid"
      title="Bento grid"
      note="A grid of feature tiles built on Card: each lifts its icon, title and description on hover or focus-within, and reveals a cta the same way - never hidden from the tab order, only unrevealed until then."
    >
      <BentoGrid className="grid-cols-1 sm:grid-cols-3">
        <BentoCard
          className="col-span-1"
          icon={<LayoutGridIcon />}
          title="Layouts"
          description="A tile spans more of the grid through its own className."
          cta={
            <a href="#bento-layouts" className={buttonVariants({ variant: "link", size: "sm" })}>
              Learn more
              <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
            </a>
          }
        />
        <BentoCard
          className="col-span-1"
          icon={<Share2Icon />}
          title="Sharing"
          description="Tab to this tile: the cta reveals on focus-within too."
          cta={
            <a href="#bento-sharing" className={buttonVariants({ variant: "link", size: "sm" })}>
              Learn more
              <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
            </a>
          }
        />
        <BentoCard
          className="col-span-1"
          icon={<ClockIcon />}
          title="Timing"
          description="Rows grow to a single token, exposed in the preset builder."
        />
      </BentoGrid>
    </Block>
  )
}

export function LoadingStateBlock() {
  return (
    <Block
      id="component-loading-state"
      title="Loading state"
      note="A status for work with no progress to measure: nine dots pulse in a wavefront, a label shimmers beside them, and a live elapsed timer counts up. Reduced motion freezes the grid and the label; the timer keeps ticking."
    >
      <div className="flex flex-col gap-4">
        <LoadingState label="Thinking" />
        <LoadingState label="Searching the web" />
      </div>
    </Block>
  )
}

export function ThinkingStateBlock() {
  return (
    <Block
      id="component-thinking-state"
      title="Thinking state"
      note="An agent's reasoning trace: a header naming what it is doing, expandable into the steps behind it. Opens automatically while working, settles once it is not, and stays manually toggleable the whole time either way."
    >
      <div className="flex flex-col gap-6">
        <ThinkingState
          working
          steps={[
            { label: "Reading flavor briefs", status: "done" },
            { label: "Scanning supplier lists", status: "done" },
            { label: "Comparing tasting notes", status: "active" },
            { label: "Writing the scoop report", status: "pending" },
          ]}
        />
        <ThinkingState
          working={false}
          doneLabel="Thought for 4 seconds"
          steps={[
            { label: "Reading flavor briefs", status: "done" },
            { label: "Scanning supplier lists", status: "done" },
            { label: "Comparing tasting notes", status: "done" },
            { label: "Writing the scoop report", status: "done" },
          ]}
        />
      </div>
    </Block>
  )
}

export function TaskRowsBlock() {
  return (
    <Block
      id="component-task-rows"
      title="Task rows"
      note="A bordered list of task rows, each with a status badge and a Completed or Failed pill once it resolves, expandable into the detail behind it. Rows open independently, since one task's own detail has nothing to do with another's."
    >
      <TaskRows className="w-full max-w-md">
        <TaskRow
          value="verify"
          label="Verify vendor records"
          meta="12 suppliers"
          status="done"
          details={[
            { label: "Matched tax and contact IDs", meta: "12/12" },
            { label: "Flagged stale records", meta: "0" },
          ]}
        />
        <TaskRow
          value="index"
          label="Build reorder task list"
          meta="7 SKUs"
          status="running"
          details={[
            { label: "Reading POS export", meta: "3 files" },
            { label: "Scoring stockout risk", meta: "68%" },
          ]}
        />
        <TaskRow
          value="draft"
          label="Draft supplier emails"
          meta="2 messages"
          status="failed"
          details={[
            { label: "Cone supplier follow-up", meta: "draft" },
            { label: "Pistachio reorder note", meta: "draft" },
          ]}
        />
        <TaskRow value="queue" label="Queue next batch" status="pending" />
      </TaskRows>
    </Block>
  )
}

export function ApprovalCardBlock() {
  return (
    <Block
      id="component-approval-card"
      title="Approval card"
      note="A human-in-the-loop question, one at a time: Continue is the only way forward, Skip moves on without an answer, and the last question's Continue becomes Send. Each question fades in and takes focus, so a screen reader hears it without a separate live region."
    >
      <ApprovalCard
        className="max-w-sm"
        questions={[
          {
            question: "How many flavors should we launch?",
            type: "radio",
            options: ["Three (core line)", "Five (full case)", "Just one hero"],
          },
          {
            question: "Which mix-ins should we stock?",
            type: "check",
            options: ["Chocolate chips", "Waffle bits", "Sprinkles"],
          },
          {
            question: "Which market do we enter first?",
            type: "radio",
            options: ["Food trucks", "Grocery freezers", "Scoop shops"],
          },
        ]}
      />
    </Block>
  )
}

export function PromptBarBlock() {
  return (
    <Block
      id="component-prompt-bar"
      title="Prompt bar"
      note="A message composer: a textarea that grows with its content and a Send button. Enter sends, Shift+Enter starts a new line, and an Enter that confirms an IME composition does neither."
    >
      <div className="flex flex-col gap-4">
        <PromptBar className="max-w-md" onSubmit={() => {}} />
        <PromptBar className="max-w-md" disabled defaultValue="Sending..." />
      </div>
    </Block>
  )
}

export function AlertBlock() {
  const [stockOpen, setStockOpen] = useState(true)
  return (
    <Block
      id="component-alert"
      title="Alert"
      note="An inline message about the page or a form. Dismiss the stock alert and show it again to watch it leave and enter on the rise pattern; reduced motion keeps only the fade."
    >
      <div className="flex flex-col gap-4">
        <Alert variant="destructive">
          <AlertTitle>Proof 4 could not be sent to press</AlertTitle>
          <AlertDescription>
            Hokuto Offset rejected the file: two images are below 300 dpi.
          </AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm">
              <RotateCwIcon aria-hidden />
              Retry
            </Button>
          </AlertAction>
        </Alert>
        <Alert variant="warning" open={stockOpen} onOpenChange={setStockOpen}>
          <AlertTitle>Munken Pure 120 gsm is running low</AlertTitle>
          <AlertDescription>
            420 sheets left, enough for the Autumn catalogue but not the reprint.
          </AlertDescription>
          <AlertAction>
            <Button size="sm">Reorder stock</Button>
          </AlertAction>
          <AlertClose />
        </Alert>
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          disabled={stockOpen}
          onClick={() => setStockOpen(true)}
        >
          Show the stock alert again
        </Button>
        <Alert variant="success">
          <AlertTitle>Imported 48 orders from the spring catalogue</AlertTitle>
          <AlertDescription>Every order kept its paper stock and delivery date.</AlertDescription>
        </Alert>
        <Alert>
          <AlertTitle>Proofs now keep their comments when you upload a new version</AlertTitle>
          <AlertClose />
        </Alert>
        <RightToLeft>
          <Alert variant="warning">
            <AlertTitle>Right to left</AlertTitle>
            <AlertDescription>The disc, the action and the close button mirror</AlertDescription>
            <AlertAction>
              <Button variant="outline" size="sm">
                Review
              </Button>
            </AlertAction>
            <AlertClose />
          </Alert>
        </RightToLeft>
      </div>
    </Block>
  )
}

function PasswordField() {
  const [shown, setShown] = useState(false)
  return (
    <Field>
      <FieldLabel>Studio password</FieldLabel>
      <InputGroup>
        <InputGroupInput
          type={shown ? "text" : "password"}
          defaultValue="kanagawa-wave-1831"
          autoComplete="off"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon"
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            onClick={() => setShown((value) => !value)}
          >
            {shown ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  )
}

function ShareLinkField() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <Field>
      <FieldLabel>Proof link</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <LinkIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput readOnly defaultValue="hokusai.studio/p/autumn-4" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={() => setCopied(true)}>
            {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
            {copied ? "Copied" : "Copy"}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  )
}

export function InputGroupBlock() {
  return (
    <Block
      id="component-input-group"
      title="Input group"
      note="Icons, units, buttons and hints inside one field. Tab into each: the ring goes around the whole group, and a click on an addon puts the caret in the field."
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel>Search runs</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput type="search" placeholder="Run, client or stock" />
            <InputGroupAddon align="inline-end">
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel>Paper weight</FieldLabel>
          <InputGroup>
            <InputGroupInput defaultValue="120" inputMode="numeric" autoComplete="off" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>gsm</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>Between 60 and 350 for the Heidelberg.</FieldDescription>
        </Field>
        <PasswordField />
        <ShareLinkField />
        <Field>
          <FieldLabel>Shop address</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput defaultValue="hokuto-offset.jp" autoComplete="off" />
          </InputGroup>
        </Field>
        <Field invalid>
          <FieldLabel>Copies</FieldLabel>
          <InputGroup>
            <InputGroupInput defaultValue="120" inputMode="numeric" autoComplete="off" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>copies</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <FieldError>Enter at least 250 copies for offset.</FieldError>
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel>Note to the printer</FieldLabel>
          <InputGroup>
            <InputGroupTextarea placeholder="Trim marks, spot colours, delivery notes" />
            <InputGroupAddon align="block-end" className="justify-between">
              <InputGroupButton>
                <PaperclipIcon aria-hidden />
                Attach a file
              </InputGroupButton>
              <InputGroupText className="pe-1.5 text-xs">Read by Hokuto Offset</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field disabled>
          <FieldLabel>Print shop</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput defaultValue="Hokuto Offset" />
          </InputGroup>
          <FieldDescription>Set by your studio owner.</FieldDescription>
        </Field>
        <RightToLeft>
          <Field>
            <FieldLabel>Right to left</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <SearchIcon aria-hidden />
              </InputGroupAddon>
              <InputGroupInput placeholder="Search runs" />
              <InputGroupAddon align="inline-end">
                <InputGroupText>Runs only</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </RightToLeft>
      </div>
    </Block>
  )
}

const setupSteps = [
  { title: "Your studio", description: "Name and size" },
  { title: "Presses", description: "What you print on" },
  { title: "Invite team", description: "Who runs the jobs" },
  { title: "Finish", description: "Review and start" },
]

function SetupStepper({
  value,
  onValueChange,
  descriptions = false,
  label = "Setup progress",
}: {
  value: number
  onValueChange?: (step: number) => void
  descriptions?: boolean
  label?: string
}) {
  return (
    <Stepper value={value} onValueChange={onValueChange} aria-label={label}>
      {setupSteps.map((step, index) => (
        <StepperItem key={step.title} step={index}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>{step.title}</StepperTitle>
            {descriptions ? <StepperDescription>{step.description}</StepperDescription> : null}
          </StepperTrigger>
          {index < setupSteps.length - 1 ? <StepperSeparator /> : null}
        </StepperItem>
      ))}
    </Stepper>
  )
}

const proofSteps = [
  { title: "Upload artwork", description: "Autumn catalogue, 48 pages" },
  { title: "Preflight", description: "Two images below 300 dpi" },
  { title: "Proof approved", description: "Waiting for Ren Okada" },
  { title: "On press", description: "Hokuto Offset, Thursday" },
]

export function StepperBlock() {
  const [step, setStep] = useState(1)
  return (
    <Block
      id="component-stepper"
      title="Stepper"
      note="Continue to watch the line fill and the tick pop in; click a done step to go back. Narrow, only the current step keeps its title. Reduced motion fills the line at once."
    >
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-5">
          <SetupStepper value={step} onValueChange={setStep} />
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={step === 0}
              onClick={() => setStep((value) => Math.max(0, value - 1))}
            >
              Back
            </Button>
            <Button
              size="sm"
              disabled={step === setupSteps.length}
              onClick={() => setStep((value) => Math.min(setupSteps.length, value + 1))}
            >
              {step >= setupSteps.length - 1 ? "Finish setup" : "Continue"}
            </Button>
          </div>
        </div>
        <Example label="With descriptions">
          <SetupStepper value={2} descriptions label="Setup progress with descriptions" />
        </Example>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          <Example label="Vertical, with a step that needs attention">
            <Stepper value={2} orientation="vertical" aria-label="Proof 4">
              {proofSteps.map((each, index) => (
                <StepperItem key={each.title} step={index} invalid={index === 1}>
                  <StepperTrigger>
                    <StepperIndicator />
                    <StepperTitle>{each.title}</StepperTitle>
                    <StepperDescription>{each.description}</StepperDescription>
                  </StepperTrigger>
                  {index < proofSteps.length - 1 ? <StepperSeparator /> : null}
                </StepperItem>
              ))}
            </Stepper>
          </Example>
          <div className="flex flex-col gap-8">
            <Example label="Narrow: the current step keeps its title">
              <div className="w-64 max-w-full">
                <SetupStepper value={1} label="Setup progress, narrow" />
              </div>
            </Example>
            <RightToLeft>
              <Example label="Right to left">
                <SetupStepper value={2} label="Setup progress, right to left" />
              </Example>
            </RightToLeft>
          </div>
        </div>
      </div>
    </Block>
  )
}

const allFilters = [
  "On press",
  "Proofing",
  "Owner: Ren Okada",
  "500 to 2,000 copies",
  "Munken Pure",
]

export function ChipBlock() {
  const [filters, setFilters] = useState(allFilters.slice(0, 4))
  const [invitees, setInvitees] = useState(["Ren Okada", "Ana Ferreira", "Hokuto Offset"])
  const [rtlFilters, setRtlFilters] = useState(["On press", "Proofing"])
  const missing = allFilters.filter((filter) => !filters.includes(filter))
  return (
    <Block
      id="component-chip"
      title="Chip"
      note="Remove a filter with its button, or Backspace on it: the chip pops out and focus moves to the next one. Add one back to watch it pop in; reduced motion keeps only the fade."
    >
      <div className="flex flex-col gap-7">
        <Example label="Applied filters">
          <div className="flex w-full flex-col gap-3">
            <ChipGroup aria-label="Applied filters">
              {filters.map((filter) => (
                <Chip
                  key={filter}
                  onRemove={() =>
                    setFilters((current) => current.filter((each) => each !== filter))
                  }
                >
                  {filter}
                </Chip>
              ))}
            </ChipGroup>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={missing.length === 0}
                onClick={() => setFilters((current) => [...current, missing[0]!])}
              >
                <PlusIcon aria-hidden />
                Add a filter
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={filters.length === 0}
                onClick={() => setFilters([])}
              >
                Clear all
              </Button>
            </div>
          </div>
        </Example>
        <Example label="Outline and small: recipients">
          <ChipGroup aria-label="Recipients">
            {invitees.map((name) => (
              <Chip
                key={name}
                variant="outline"
                size="sm"
                onRemove={() => setInvitees((current) => current.filter((each) => each !== name))}
              >
                {name}
              </Chip>
            ))}
          </ChipGroup>
        </Example>
        <Example label="Without a remove button, and disabled">
          <Chip>Spot colour</Chip>
          <Chip variant="outline">Foil title</Chip>
          <Chip disabled onRemove={() => {}}>
            Locked by Ren Okada
          </Chip>
        </Example>
        <RightToLeft>
          <Example label="Right to left">
            <ChipGroup aria-label="Applied filters, right to left">
              {rtlFilters.map((filter) => (
                <Chip
                  key={filter}
                  onRemove={() =>
                    setRtlFilters((current) => current.filter((each) => each !== filter))
                  }
                >
                  {filter}
                </Chip>
              ))}
            </ChipGroup>
          </Example>
        </RightToLeft>
      </div>
    </Block>
  )
}

export function FileDropZoneBlock() {
  const nextId = useRef(1)
  const [files, setFiles] = useState<Array<{ id: number; name: string; size: number }>>([
    { id: 0, name: "autumn-catalogue-cover.pdf", size: 18_400_000 },
  ])
  return (
    <Block
      id="component-file-drop-zone"
      title="File drop zone"
      note="Drag files over the first zone, or click it (or press Enter) to browse. Images and PDFs up to 50 MB, four at a time: anything else is refused with a reason. The icon lifts while files it takes are over it."
    >
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div className="flex flex-col gap-4 sm:col-span-2">
          <FileDropZone
            accept="application/pdf,image/*"
            maxSize={50_000_000}
            maxFiles={4}
            multiple
            onFilesAccepted={(added) => {
              const entries = added.map((file) => ({
                id: nextId.current++,
                name: file.name,
                size: file.size,
              }))
              setFiles((current) => [...current, ...entries])
            }}
          >
            <FileDropZoneArea>
              <FileDropZoneIcon />
              <FileDropZoneTitle>Drop artwork here, or click to browse</FileDropZoneTitle>
              <FileDropZoneDescription>
                PDF or images, up to 50 MB each, four at a time
              </FileDropZoneDescription>
            </FileDropZoneArea>
            <FileDropZoneErrors />
          </FileDropZone>
          {files.length > 0 ? (
            <ChipGroup aria-label="Artwork for proof 4">
              {files.map((file) => (
                <Chip
                  key={file.id}
                  variant="outline"
                  removeLabel={`Remove ${file.name}`}
                  onRemove={() =>
                    setFiles((current) => current.filter((each) => each.id !== file.id))
                  }
                >
                  {file.name}
                  <span className="ms-1.5 font-normal text-muted-foreground tabular-nums">
                    {formatBytes(file.size, "en")}
                  </span>
                </Chip>
              ))}
            </ChipGroup>
          ) : null}
        </div>
        <Example label="Invalid: a required file is missing">
          <FileDropZone accept="application/pdf" invalid className="w-full">
            <FileDropZoneArea className="min-h-32">
              <FileDropZoneTitle>Drop the cover as a PDF</FileDropZoneTitle>
              <FileDropZoneDescription>One file, up to 20 MB</FileDropZoneDescription>
            </FileDropZoneArea>
            <p className="text-[0.8125rem] text-destructive">
              Add the cover before sending proof 4 to press.
            </p>
          </FileDropZone>
        </Example>
        <Example label="Disabled">
          <FileDropZone disabled className="w-full">
            <FileDropZoneArea className="min-h-32">
              <FileDropZoneTitle>Uploads open once the proof is approved</FileDropZoneTitle>
              <FileDropZoneDescription>Ren Okada approves proofs</FileDropZoneDescription>
            </FileDropZoneArea>
          </FileDropZone>
        </Example>
        <div className="sm:col-span-2">
          <RightToLeft>
            <Example label="Right to left">
              <FileDropZone className="w-full">
                <FileDropZoneArea className="min-h-32" />
              </FileDropZone>
            </Example>
          </RightToLeft>
        </div>
      </div>
    </Block>
  )
}

const printQueue = [
  { id: "autumn", name: "Autumn catalogue", copies: 2400, status: "On press" },
  { id: "lookbook", name: "Spring lookbook", copies: 800, status: "Proofing" },
  { id: "menus", name: "Kamakura Bistro menus", copies: 250, status: "Ready" },
  { id: "posters", name: "Enoshima festival posters", copies: 120, status: "Ready" },
  { id: "cards", name: "Ren Okada business cards", copies: 500, status: "Ready" },
] as const

const queueStatus = { "On press": "success", Proofing: "warning", Ready: "outline" } as const

export function SortableListBlock() {
  const [order, setOrder] = useState<string[]>(printQueue.map((job) => job.id))
  const [stages, setStages] = useState(["Prepress", "Plates", "Printing", "Binding"])
  return (
    <Block
      id="component-sortable-list"
      title="Sortable list"
      note="Drag a grip to reorder the print queue; the others glide aside. Or Tab to a grip, press Space, move with the arrow keys and press Space again; Escape puts it back. Reduced motion moves them at once."
    >
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div className="flex flex-col gap-3 sm:col-span-2">
          <SortableList value={order} onValueChange={setOrder} aria-label="Print queue">
            {order.map((id) => {
              const job = printQueue.find((each) => each.id === id)!
              return (
                <SortableItem key={id} value={id} label={job.name}>
                  <SortableHandle />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{job.name}</span>
                    <span className="text-[0.8125rem] text-muted-foreground tabular-nums">
                      {countFormat.format(job.copies)} copies
                    </span>
                  </span>
                  <Badge variant={queueStatus[job.status]}>{job.status}</Badge>
                </SortableItem>
              )
            })}
          </SortableList>
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            disabled={order.every((id, index) => id === printQueue[index]!.id)}
            onClick={() => setOrder(printQueue.map((job) => job.id))}
          >
            <RotateCcwIcon aria-hidden />
            Reset the order
          </Button>
        </div>
        <Example label="A step that cannot be picked up">
          <SortableList
            value={stages}
            onValueChange={setStages}
            aria-label="Production stages"
            className="w-full"
          >
            {stages.map((stage) => (
              <SortableItem key={stage} value={stage} disabled={stage === "Prepress"}>
                <SortableHandle />
                {stage}
              </SortableItem>
            ))}
          </SortableList>
        </Example>
        <RightToLeft>
          <Example label="Right to left">
            <SortableList
              value={["Cover", "Contents", "Index"]}
              onValueChange={() => {}}
              aria-label="Sections, right to left"
              className="w-full"
            >
              {["Cover", "Contents", "Index"].map((section) => (
                <SortableItem key={section} value={section}>
                  <SortableHandle />
                  {section}
                </SortableItem>
              ))}
            </SortableList>
          </Example>
        </RightToLeft>
      </div>
    </Block>
  )
}

const briefFiles = ["autumn-brief.pdf", "cover-sketch.png", "paper-samples.jpg"]

function ChatComposer() {
  const [attachments, setAttachments] = useState(["autumn-brief.pdf"])
  const [sent, setSent] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setBusy(false), 3000)
    return () => clearTimeout(timer)
  }, [busy])
  const next = briefFiles.find((file) => !attachments.includes(file))
  return (
    <div className="flex flex-col gap-3">
      {sent ? (
        <p className="self-end rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground">
          {sent}
        </p>
      ) : null}
      <Composer
        busy={busy}
        onStop={() => setBusy(false)}
        onSubmit={(text) => {
          setSent(text)
          setAttachments([])
          setBusy(true)
        }}
      >
        <ComposerAttachments>
          {attachments.map((file) => (
            <Chip
              key={file}
              size="sm"
              variant="outline"
              onRemove={() => setAttachments((current) => current.filter((each) => each !== file))}
            >
              <PaperclipIcon aria-hidden className="me-1 inline size-3 align-[-0.125em]" />
              {file}
            </Chip>
          ))}
        </ComposerAttachments>
        <ComposerInput placeholder="Ask about the Autumn catalogue" />
        <ComposerFooter>
          <ComposerTools>
            <ComposerButton
              aria-label="Attach a file"
              disabled={!next}
              onClick={() => next && setAttachments((current) => [...current, next])}
            >
              <PaperclipIcon aria-hidden />
            </ComposerButton>
            <span className="ms-1 hidden items-center gap-1 sm:flex">
              <Kbd>Enter</Kbd> to send
            </span>
          </ComposerTools>
          <ComposerSubmit />
        </ComposerFooter>
      </Composer>
    </div>
  )
}

export function ComposerBlock() {
  return (
    <Block
      id="component-composer"
      title="Composer"
      note="Type and press Enter (Shift+Enter for a new line), or attach a file first. While the reply is on its way, Send turns into Stop; the icon pops between the two."
    >
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <ChatComposer />
        </div>
        <Example label="Disabled">
          <Composer disabled className="w-full">
            <ComposerInput placeholder="Ren Okada is replying" />
            <ComposerFooter>
              <ComposerTools>
                <ComposerButton aria-label="Attach a file">
                  <PaperclipIcon aria-hidden />
                </ComposerButton>
              </ComposerTools>
              <ComposerSubmit />
            </ComposerFooter>
          </Composer>
        </Example>
        <RightToLeft>
          <Example label="Right to left">
            <Composer className="w-full">
              <ComposerInput placeholder="Message" />
              <ComposerFooter>
                <ComposerTools>
                  <ComposerButton aria-label="Attach a file">
                    <PaperclipIcon aria-hidden />
                  </ComposerButton>
                </ComposerTools>
                <ComposerSubmit />
              </ComposerFooter>
            </Composer>
          </Example>
        </RightToLeft>
      </div>
    </Block>
  )
}

const sheetsPrinted: ChartRow[] = [
  { month: "Jan", offset: 182, digital: 64, riso: 21 },
  { month: "Feb", offset: 168, digital: 71, riso: 26 },
  { month: "Mar", offset: 204, digital: 78, riso: 30 },
  { month: "Apr", offset: 221, digital: 74, riso: 41 },
  { month: "May", offset: 196, digital: 88, riso: 38 },
  { month: "Jun", offset: 175, digital: 95, riso: 33 },
  { month: "Jul", offset: 158, digital: 102, riso: 29 },
  { month: "Aug", offset: 149, digital: 97, riso: 35 },
  { month: "Sep", offset: 213, digital: 109, riso: 44 },
  { month: "Oct", offset: 246, digital: 118, riso: 52 },
  { month: "Nov", offset: 262, digital: 126, riso: 47 },
  { month: "Dec", offset: 231, digital: 113, riso: 39 },
]

const presses = [
  { key: "offset", label: "Offset" },
  { key: "digital", label: "Digital" },
  { key: "riso", label: "Risograph" },
]

const thousands = (value: number) =>
  value === 0 ? "0" : `${new Intl.NumberFormat().format(value)}k`

const jobsPerWeek: ChartRow[] = [
  { week: "W36", jobs: 14 },
  { week: "W37", jobs: 19 },
  { week: "W38", jobs: 17 },
  { week: "W39", jobs: 23 },
  { week: "W40", jobs: 21 },
  { week: "W41", jobs: 28 },
]

/** A month of days, mostly quiet: single jams, days with none, and a few bad runs. */
const jamsPerDay: ChartRow[] = [
  12, 3, 0, 1, 28, 34, 9, 2, 1, 0, 17, 22, 41, 6, 1, 3, 0, 26, 30, 11, 2, 1, 38, 19, 4, 0, 1, 15,
  24, 7,
].map((jams, day) => ({ day: `Nov ${day + 1}`, jams }))

/** This week's jobs by where they stand: a status mix, one slice a status. */
const jobsByStatus: ChartRow[] = [
  { status: "Printed", jobs: 46 },
  { status: "On press", jobs: 21 },
  { status: "Proofing", jobs: 14 },
  { status: "Waiting on paper", jobs: 6 },
  { status: "On hold", jobs: 3 },
]

/** Sheets by stock: four stocks and a sliver of specials. */
const sheetsByStock: ChartRow[] = [
  { stock: "Uncoated", sheets: 412 },
  { stock: "Silk", sheets: 268 },
  { stock: "Gloss", sheets: 151 },
  { stock: "Board", sheets: 74 },
  { stock: "Specials", sheets: 3 },
]

function PressChart() {
  const [type, setType] = useState<"line" | "area" | "bar">("line")
  const [range, setRange] = useState("12")
  const [stacked, setStacked] = useState(false)
  const data = sheetsPrinted.slice(-Number(range))
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sheets printed</CardTitle>
        <CardDescription>Thousands of sheets a month, by press.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ToggleGroup
            size="sm"
            value={[type]}
            onValueChange={(next) => next.length > 0 && setType(next[0] as typeof type)}
            aria-label="Chart type"
          >
            <ToggleGroupItem value="line">Line</ToggleGroupItem>
            <ToggleGroupItem value="area">Area</ToggleGroupItem>
            <ToggleGroupItem value="bar">Bar</ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup
            size="sm"
            value={[range]}
            onValueChange={(next) => next.length > 0 && setRange(next[0]!)}
            aria-label="Range"
          >
            <ToggleGroupItem value="6">6 months</ToggleGroupItem>
            <ToggleGroupItem value="12">12 months</ToggleGroupItem>
          </ToggleGroup>
          <Field orientation="horizontal" className="w-auto gap-2" disabled={type === "line"}>
            <Switch checked={stacked} onCheckedChange={setStacked} />
            <FieldLabel>Stacked</FieldLabel>
          </Field>
        </div>
        <Chart
          key={type}
          type={type}
          aria-label="Sheets printed a month, by press"
          data={data}
          index="month"
          indexLabel="Month"
          series={presses}
          stacked={stacked && type !== "line"}
          valueFormatter={thousands}
        />
      </CardContent>
    </Card>
  )
}

export function ChartBlock() {
  return (
    <Block
      id="component-chart"
      title="Chart"
      note="Point at the plot, or focus it and use the Left and Right arrow keys, to read each month. Switch the range to watch the series move to their new values."
    >
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <PressChart />
        </div>
        <Example label="One series, no legend">
          <Chart
            type="bar"
            className="h-56"
            aria-label="Print jobs a week"
            data={jobsPerWeek}
            index="week"
            indexLabel="Week"
            series={[{ key: "jobs", label: "Jobs" }]}
          />
        </Example>
        <Example label="Pie: the parts of one whole">
          <Chart
            type="pie"
            className="h-64"
            aria-label="Jobs this week by status"
            data={jobsByStatus}
            index="status"
            indexLabel="Status"
            series={[{ key: "jobs", label: "Jobs" }]}
          />
        </Example>
        <Example label="Donut, with a sliver">
          <Chart
            type="donut"
            className="h-64"
            aria-label="Sheets this month by stock"
            data={sheetsByStock}
            index="stock"
            indexLabel="Stock"
            series={[{ key: "sheets", label: "Sheets" }]}
            valueFormatter={thousands}
          />
        </Example>
        <Example label="Nothing to show yet">
          <Chart
            className="h-56"
            aria-label="Reprints a week"
            data={[]}
            index="week"
            series={[{ key: "reprints", label: "Reprints" }]}
            empty="No reprints this quarter"
          />
        </Example>
        <div className="sm:col-span-2">
          <Example label="Many bars, quiet days and none">
            <Chart
              type="bar"
              className="h-56"
              aria-label="Paper jams logged a day in November"
              data={jamsPerDay}
              index="day"
              indexLabel="Day"
              series={[{ key: "jams", label: "Jams" }]}
            />
          </Example>
        </div>
        <div className="sm:col-span-2">
          <RightToLeft>
            <Example label="Right to left">
              <Chart
                type="area"
                className="h-56"
                aria-label="Sheets printed a month, by press"
                data={sheetsPrinted.slice(-6)}
                index="month"
                series={presses.slice(0, 2)}
                valueFormatter={thousands}
              />
            </Example>
          </RightToLeft>
        </div>
      </div>
    </Block>
  )
}
