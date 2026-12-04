"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldItem,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"
import { cn } from "@/lib/utils"

import { BrandMark } from "@/components/blocks/brand-mark"

/* ------------------------------------------------------------------ wizard */

const steps = ["Your studio", "Presses", "Invite team", "Finish"]

const pressModels = [
  { value: "heidelberg-sm52", label: "Heidelberg SM 52" },
  { value: "komori-ls29", label: "Komori Lithrone S29" },
  { value: "riso-mz", label: "Riso MZ1090" },
]

function StudioStep() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field className="sm:col-span-2">
        <FieldLabel>Studio name</FieldLabel>
        <Input defaultValue="Tidewater Press" />
      </Field>
      <Field name="size" className="sm:col-span-2">
        <Fieldset render={<RadioGroup defaultValue="small" />}>
          <FieldsetLegend>How many people work in the studio?</FieldsetLegend>
          {[
            ["solo", "Just me", "One person running jobs end to end."],
            ["small", "2 to 10", "A small team sharing presses and proofs."],
            ["large", "More than 10", "Shifts, several lines and a front office."],
          ].map(([value, label, hint]) => (
            <FieldItem key={value}>
              <RadioGroupItem value={value!} />
              <FieldContent>
                <FieldLabel>{label}</FieldLabel>
                <FieldDescription>{hint}</FieldDescription>
              </FieldContent>
            </FieldItem>
          ))}
        </Fieldset>
      </Field>
    </div>
  )
}

function PressesStep() {
  const nextId = React.useRef(2)
  const [presses, setPresses] = React.useState([
    { id: 0, model: "heidelberg-sm52" },
    { id: 1, model: "riso-mz" },
  ])
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {presses.map((press, index) => (
          <li key={press.id} className="flex items-end gap-2">
            <Field className="flex-1">
              <Select
                items={pressModels}
                value={press.model}
                onValueChange={(model) => {
                  if (model === null) return
                  setPresses((list) =>
                    list.map((entry) => (entry.id === press.id ? { ...entry, model } : entry)),
                  )
                }}
              >
                <SelectLabel className={cn(index > 0 && "sr-only")}>Press {index + 1}</SelectLabel>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pressModels.map((model) => (
                    <SelectItem key={model.value} value={model.value}>
                      {model.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove press ${index + 1}`}
              onClick={() => setPresses((list) => list.filter((entry) => entry.id !== press.id))}
              disabled={presses.length === 1}
            >
              <Trash2Icon aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      <Button
        variant="outline"
        className="w-fit"
        onClick={() => {
          const id = nextId.current++
          setPresses((list) => [...list, { id, model: "komori-ls29" }])
        }}
      >
        <PlusIcon aria-hidden />
        Add a press
      </Button>
    </div>
  )
}

function InviteStep() {
  return (
    <div className="flex flex-col gap-4">
      {["ren@tidewater.press", "ana@tidewater.press", ""].map((email, index) => (
        <div key={index} className="grid grid-cols-[minmax(0,1fr)_8rem] gap-2">
          <Field>
            <FieldLabel className={cn(index > 0 && "sr-only")}>Email</FieldLabel>
            <Input type="email" defaultValue={email} placeholder="name@studio.com" />
          </Field>
          <Field>
            <Select
              items={[
                { value: "admin", label: "Admin" },
                { value: "editor", label: "Editor" },
                { value: "viewer", label: "Viewer" },
              ]}
              defaultValue="editor"
            >
              <SelectLabel className={cn(index > 0 && "sr-only")}>Role</SelectLabel>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="editor">Editor</SelectItem>
                <SelectItem value="viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
      ))}
      <p className="text-[0.8125rem] text-muted-foreground">
        You can invite more people from Settings at any time.
      </p>
    </div>
  )
}

function FinishStep() {
  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-pill bg-success text-success-foreground">
        <CheckIcon aria-hidden className="size-6 stroke-3" />
      </span>
      <div className="flex flex-col gap-1.5">
        <p className="type-heading text-xl">Tidewater Press is ready</p>
        <p className="max-w-sm text-sm text-pretty text-muted-foreground">
          Two presses set up and two invites sent. Start with your first run, or import last
          season's jobs.
        </p>
      </div>
    </div>
  )
}

const stepContent = [
  {
    title: "Tell us about your studio",
    description: "This sets up your workspace. You can change all of it later.",
    Body: StudioStep,
  },
  {
    title: "Add your presses",
    description: "Runs are scheduled against these. Add the ones you print on most.",
    Body: PressesStep,
  },
  {
    title: "Invite your team",
    description: "They get an email to join. Admins can change billing and members.",
    Body: InviteStep,
  },
  { title: "All set", description: undefined, Body: FinishStep },
]

/**
 * A focused setup flow: no app chrome, one step at a time, back and continue at the foot. Every
 * step stays mounted and only the current one shows, so going back finds what was entered.
 */
export function StepperWizardPage({ initialStep = 1 }: { initialStep?: 1 | 2 | 3 | 4 }) {
  const [current, setCurrent] = React.useState(initialStep - 1)
  const content = stepContent[current]!
  const last = current === steps.length - 1
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-16 items-center justify-between border-b px-4 sm:px-8">
        <span className="flex items-center gap-2.5 text-sm font-semibold">
          <BrandMark />
          Set up Tidewater
        </span>
        <Button variant="ghost" size="sm">
          Save and exit
        </Button>
      </header>
      <main className="flex flex-1 justify-center px-4 py-8 sm:px-8 sm:py-12">
        <div className="flex w-full max-w-2xl flex-col gap-8">
          <Stepper value={current} onValueChange={setCurrent} aria-label="Setup progress">
            {steps.map((step, index) => (
              <StepperItem key={step} step={index}>
                <StepperTrigger>
                  <StepperIndicator />
                  <StepperTitle>{step}</StepperTitle>
                </StepperTrigger>
                {index < steps.length - 1 ? <StepperSeparator /> : null}
              </StepperItem>
            ))}
          </Stepper>
          <Card>
            <CardHeader>
              {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
              <CardTitle render={<h1 />} className={cn(last && "sr-only")}>
                {content.title}
              </CardTitle>
              {content.description ? (
                <CardDescription>{content.description}</CardDescription>
              ) : null}
            </CardHeader>
            <CardContent>
              {stepContent.map(({ title, Body }, index) => (
                <div key={title} hidden={index !== current}>
                  <Body />
                </div>
              ))}
            </CardContent>
            <CardFooter className="justify-between gap-3 border-t">
              {current > 0 && !last ? (
                <Button variant="ghost" onClick={() => setCurrent((step) => step - 1)}>
                  <ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" />
                  Back
                </Button>
              ) : (
                <span />
              )}
              {last ? (
                <Button onClick={() => setCurrent(0)}>Go to dashboard</Button>
              ) : (
                <div className="flex gap-2">
                  {current === 2 ? (
                    <Button variant="ghost" onClick={() => setCurrent((step) => step + 1)}>
                      Skip
                    </Button>
                  ) : null}
                  <Button onClick={() => setCurrent((step) => step + 1)}>
                    {current === 2 ? "Send invites" : "Continue"}
                    <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
                  </Button>
                </div>
              )}
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  )
}
