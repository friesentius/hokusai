"use client"

import * as React from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { DatePicker } from "@/components/ui/date-picker"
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

import { AppShell } from "@/components/blocks/app-shell"
import { FormSection } from "@/components/blocks/form-section"
import { PageHeader } from "@/components/blocks/page-header"
import { SaveBar } from "@/components/blocks/save-bar"

const clients = [
  { value: "kamakura", label: "Kamakura Bindery" },
  { value: "kanagawa", label: "Kanagawa Freight" },
  { value: "hokuto", label: "Hokuto Offset" },
  { value: "seto", label: "Seto Ceramics" },
]

const stocks = [
  { value: "munken-pure-120", label: "Munken Pure 120gsm" },
  { value: "arctic-volume-150", label: "Arctic Volume 150gsm" },
  { value: "colorplan-270", label: "Colorplan 270gsm" },
]

interface RunErrors {
  copies?: string
  address?: string
}

/** The checks a save runs, field by field: what is wrong, in words that say how to fix it. */
function validate(data: FormData): RunErrors {
  const errors: RunErrors = {}
  if (Number(data.get("copies")) < 250) {
    errors.copies = "Offset runs start at 250 copies. Use digital for fewer."
  }
  if (!String(data.get("address") ?? "").trim()) {
    errors.address = "Enter where the run ships to."
  }
  return errors
}

const invalidStart: RunErrors = {
  copies: "Offset runs start at 250 copies. Use digital for fewer.",
  address: "Enter where the run ships to.",
}

/**
 * An edit page in titled sections, with inline validation and a save bar that appears while there
 * are unsaved changes. Save checks the fields first: anything wrong is marked where it is and
 * summed up at the top, and nothing is saved. `state` starts it unsaved, with errors, or saved.
 */
export function SectionedFormPage({
  state = "editing",
}: {
  state?: "editing" | "invalid" | "clean"
}) {
  const [dirty, setDirty] = React.useState(state !== "clean")
  const [saving, setSaving] = React.useState(false)
  const [formKey, setFormKey] = React.useState(0)
  const [errors, setErrors] = React.useState<RunErrors>(state === "invalid" ? invalidStart : {})
  const form = React.useRef<HTMLFormElement>(null)
  const revision = React.useRef(0)
  const markDirty = () => {
    revision.current += 1
    setDirty(true)
  }
  // The invalid state opens on unsaved bad values; discarding them brings back the saved run.
  const startInvalid = state === "invalid" && formKey === 0
  const problems = [errors.copies && "the copies", errors.address && "the delivery address"].filter(
    Boolean,
  )

  const save = () => {
    if (saving) return
    const found = validate(new FormData(form.current!))
    setErrors(found)
    if (found.copies || found.address) return
    setSaving(true)
    const saved = revision.current
    window.setTimeout(() => {
      setSaving(false)
      if (revision.current === saved) setDirty(false)
      toast.add({
        type: "success",
        title: "Run saved",
        description: "Autumn catalogue is ready for prepress.",
      })
    }, 900)
  }

  return (
    <AppShell active="runs" trail={["Print runs", "Autumn catalogue", "Edit"]}>
      <form
        key={formKey}
        ref={form}
        className="mx-auto flex w-full max-w-3xl flex-col gap-6"
        onChange={markDirty}
        onSubmit={(event) => {
          event.preventDefault()
          save()
        }}
        noValidate
      >
        <PageHeader
          title="Edit run"
          badge={<Badge variant="secondary">Draft</Badge>}
          description="Autumn catalogue for Kamakura Bindery. Changes reach prepress when you save."
        />
        {problems.length > 0 ? (
          <Alert variant="destructive">
            <AlertTitle>
              {problems.length === 1 ? "1 field needs" : `${problems.length} fields need`} a look
              before this run can be saved
            </AlertTitle>
            <AlertDescription>Fix {problems.join(" and ")}, marked below.</AlertDescription>
          </Alert>
        ) : null}
        <FormSection title="Run details" description="What is being printed, and for whom.">
          <Field className="sm:col-span-2">
            <FieldLabel>Run name</FieldLabel>
            <Input defaultValue="Autumn catalogue" />
          </Field>
          <Field>
            <Select items={clients} defaultValue="kamakura" onValueChange={markDirty}>
              <SelectLabel>Client</SelectLabel>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.value} value={client.value}>
                    {client.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field invalid={errors.copies !== undefined}>
            <FieldLabel>Copies</FieldLabel>
            <Input
              name="copies"
              type="number"
              inputMode="numeric"
              defaultValue={startInvalid ? "120" : "2400"}
              className="tabular-nums"
            />
            {errors.copies ? (
              <FieldError>{errors.copies}</FieldError>
            ) : (
              <FieldDescription>Offset runs start at 250.</FieldDescription>
            )}
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel>Notes for prepress</FieldLabel>
            <Textarea defaultValue="Cover uses the spot orange from last season. Match to the signed proof." />
          </Field>
        </FormSection>
        <FormSection
          title="Paper and finishing"
          description="Stock and finishes for the text pages and the cover."
        >
          <Field>
            <Select items={stocks} defaultValue="munken-pure-120" onValueChange={markDirty}>
              <SelectLabel>Text stock</SelectLabel>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {stocks.map((stock) => (
                  <SelectItem key={stock.value} value={stock.value}>
                    {stock.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Pages</FieldLabel>
            <Input type="number" defaultValue="96" className="tabular-nums" />
            <FieldDescription>A multiple of 4 for perfect binding.</FieldDescription>
          </Field>
          <Field name="binding" className="sm:col-span-2">
            <Fieldset
              className="sm:flex-row sm:flex-wrap sm:gap-x-6"
              render={<RadioGroup defaultValue="perfect" onValueChange={markDirty} />}
            >
              <FieldsetLegend className="sm:w-full">Binding</FieldsetLegend>
              <FieldItem>
                <RadioGroupItem value="perfect" />
                <FieldLabel>Perfect bound</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="saddle" />
                <FieldLabel>Saddle stitched</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="section" />
                <FieldLabel>Section sewn</FieldLabel>
              </FieldItem>
            </Fieldset>
          </Field>
          <Field name="finishes" className="sm:col-span-2">
            <Fieldset
              className="sm:flex-row sm:flex-wrap sm:gap-x-6"
              render={<CheckboxGroup defaultValue={["matte"]} onValueChange={markDirty} />}
            >
              <FieldsetLegend className="sm:w-full">Cover finishes</FieldsetLegend>
              <FieldItem>
                <Checkbox value="matte" />
                <FieldLabel>Matte laminate</FieldLabel>
              </FieldItem>
              <FieldItem>
                <Checkbox value="foil" />
                <FieldLabel>Foil title</FieldLabel>
              </FieldItem>
              <FieldItem>
                <Checkbox value="emboss" />
                <FieldLabel>Blind emboss</FieldLabel>
              </FieldItem>
            </Fieldset>
          </Field>
        </FormSection>
        <FormSection title="Delivery" description="Where the finished run goes, and when.">
          <Field className="sm:col-span-2" invalid={errors.address !== undefined}>
            <FieldLabel>Delivery address</FieldLabel>
            <Input
              name="address"
              defaultValue={startInvalid ? "" : "2-14-8 Yukinoshita, Kamakura, Kanagawa 248-0005"}
            />
            {errors.address ? <FieldError>{errors.address}</FieldError> : null}
          </Field>
          <Field>
            <FieldLabel>Deliver by</FieldLabel>
            <DatePicker
              defaultValue={new Date(2026, 11, 9)}
              aria-label="Deliver by"
              onValueChange={markDirty}
            />
          </Field>
          <Field orientation="horizontal" className="self-end">
            <FieldContent>
              <FieldLabel>Split delivery</FieldLabel>
              <FieldDescription>Send 200 advance copies first.</FieldDescription>
            </FieldContent>
            <Switch defaultChecked className="ms-auto" onCheckedChange={markDirty} />
          </Field>
        </FormSection>
        <SaveBar
          open={dirty}
          saving={saving}
          saveLabel="Save run"
          onDiscard={() => {
            setDirty(false)
            setErrors({})
            setFormKey((key) => key + 1)
          }}
          onSave={save}
        />
      </form>
    </AppShell>
  )
}
