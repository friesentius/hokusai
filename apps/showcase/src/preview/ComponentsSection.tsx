import type { ReactNode } from "react"
import { ArrowRightIcon, DownloadIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { CancelRunDialog, InviteDialog } from "./InContextSection.tsx"
import { Field, SectionHeading, Surface } from "./kit.tsx"

const variants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const
const sizes = ["sm", "default", "lg"] as const

function Block({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <Surface className="flex flex-col">
      <div className="flex flex-col gap-1 border-b px-6 py-4">
        <h3 className="type-heading text-base leading-tight">{title}</h3>
        <p className="text-[0.8125rem] text-muted-foreground">{note}</p>
      </div>
      <div className="p-6">{children}</div>
    </Surface>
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

function ButtonsBlock() {
  return (
    <Block
      title="Button"
      note="Six variants in three sizes, with icons, icon-only and disabled. Press one to feel the preset."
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
                      {variant === "destructive"
                        ? "Delete"
                        : variant === "link"
                          ? "Learn more"
                          : "Continue"}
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
        </div>
      </div>
    </Block>
  )
}

function InputsBlock() {
  return (
    <Block
      title="Input"
      note="Rest, filled, disabled and invalid. Tab through to see the focus ring."
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Project name" htmlFor="input-rest" hint="Shown on proofs and invoices.">
          <Input id="input-rest" placeholder="Spring lookbook" autoComplete="off" />
        </Field>
        <Field label="Client" htmlFor="input-filled">
          <Input id="input-filled" defaultValue="Kanagawa Editions" autoComplete="off" />
        </Field>
        <Field label="Print shop" htmlFor="input-disabled" hint="Set by your studio owner.">
          <Input id="input-disabled" defaultValue="Hokuto Offset" disabled />
        </Field>
        <Field label="Copies" htmlFor="input-invalid" error="Enter at least 250 copies for offset.">
          <Input
            id="input-invalid"
            defaultValue="120"
            inputMode="numeric"
            aria-invalid
            aria-describedby="input-invalid-error"
            autoComplete="off"
          />
        </Field>
      </div>
    </Block>
  )
}

function DialogBlock() {
  return (
    <Block
      title="Dialog"
      note="Modal surface, backdrop and motion from tokens. Esc, outside click and focus return come from Base UI."
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-3">
          <InviteDialog trigger={<Button variant="outline" />} />
          <CancelRunDialog trigger={<Button variant="destructive" />} />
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

export function ComponentsSection() {
  return (
    <section aria-labelledby="components">
      <SectionHeading id="components" eyebrow="Components" title="Built Hokusai's way">
        Base UI handles behaviour and accessibility. Every colour, radius, shadow, duration and
        curve comes from a token, so the preset changes how they look and how they move.
      </SectionHeading>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <div className="xl:col-span-2">
          <ButtonsBlock />
        </div>
        <InputsBlock />
        <DialogBlock />
      </div>
    </section>
  )
}
