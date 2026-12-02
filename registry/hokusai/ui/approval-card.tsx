import * as React from "react"
import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Field, FieldItem, FieldLabel, Fieldset, FieldsetLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

type ApprovalCardQuestion = {
  question: string
  /** `"radio"` takes one option; `"check"` takes any number. */
  type: "radio" | "check"
  options: string[]
}

type ApprovalCardProps = Omit<React.ComponentProps<typeof Card>, "className" | "children"> & {
  className?: string
  questions: ApprovalCardQuestion[]
  skipLabel?: string
  continueLabel?: string
  sendLabel?: string
  sentLabel?: string
  resetLabel?: string
  /** Called once, when the last question is answered or skipped. */
  onSubmit?: (answers: Record<number, string[]>) => void
}

/**
 * One human-in-the-loop question at a time, built on Fieldset with a
 * RadioGroup or CheckboxGroup: real form controls, so arrow keys, Tab and
 * Space already work. Continue is the only way forward from a question
 * (there is no auto-advance on a radio pick) since the arrow keys move a
 * RadioGroup's own value as they go, so advancing on change would send
 * whichever option the user was passing through, not the one they stopped
 * on. Each question crossfades in on its own `@starting-style`, a plain
 * CSS entrance a freshly keyed node gets for free, and focus moves to its
 * legend so a screen reader announces it without a second, separate live
 * region. Skip moves on without an answer; on the last question, both
 * Skip and Continue submit whatever has been answered so far.
 */
function ApprovalCard({
  className,
  questions,
  skipLabel = "Skip",
  continueLabel = "Continue",
  sendLabel = "Send",
  sentLabel = "Answers sent",
  resetLabel = "Start over",
  onSubmit,
  ...props
}: ApprovalCardProps) {
  const [qi, setQi] = React.useState(0)
  const [answers, setAnswers] = React.useState<Record<number, string[]>>({})
  const [sent, setSent] = React.useState(false)
  const legendRef = React.useRef<HTMLLegendElement>(null)
  const resetRef = React.useRef<HTMLButtonElement>(null)
  const everMounted = React.useRef(false)

  const last = qi === questions.length - 1
  const current = questions[qi]!
  const selected = answers[qi] ?? []
  const hasAnswer = selected.length > 0

  // qi is a trigger, not read directly - it names which question just
  // became current, which the legend ref below always points at.
  React.useEffect(() => {
    if (!everMounted.current) {
      everMounted.current = true
      return
    }
    if (sent) resetRef.current?.focus()
    else legendRef.current?.focus()
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [qi, sent])

  const submit = React.useCallback(
    (finalAnswers: Record<number, string[]>) => {
      setSent(true)
      onSubmit?.(finalAnswers)
    },
    [onSubmit],
  )

  const advance = () => {
    if (last) submit(answers)
    else setQi((index) => index + 1)
  }

  const skip = () => {
    if (last) submit(answers)
    else setQi((index) => index + 1)
  }

  const reset = () => {
    everMounted.current = false
    setSent(false)
    setAnswers({})
    setQi(0)
  }

  if (sent) {
    return (
      <Card data-slot="approval-card" className={cn("w-full max-w-sm", className)} {...props}>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Badge variant="success" className="h-auto gap-1.5 py-1 ps-1.5 pe-2.5">
            <CheckIcon aria-hidden />
            {sentLabel}
          </Badge>
          <Button ref={resetRef} variant="link" size="sm" onClick={reset}>
            {resetLabel}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card data-slot="approval-card" className={cn("w-full max-w-sm", className)} {...props}>
      <CardHeader>
        <div
          key={qi}
          className="flex items-start justify-between gap-3 transition-opacity duration-base ease-standard starting:opacity-0"
        >
          {current.type === "check" ? (
            <Field className="min-w-0 flex-1">
              <Fieldset
                render={
                  <CheckboxGroup
                    value={selected}
                    onValueChange={(value) => setAnswers((state) => ({ ...state, [qi]: value }))}
                  />
                }
              >
                <FieldsetLegend
                  ref={legendRef}
                  tabIndex={-1}
                  className="text-base font-medium text-foreground outline-none"
                >
                  {current.question}
                </FieldsetLegend>
                {current.options.map((option) => (
                  <FieldItem key={option}>
                    <Checkbox value={option} />
                    <FieldLabel>{option}</FieldLabel>
                  </FieldItem>
                ))}
              </Fieldset>
            </Field>
          ) : (
            <Field className="min-w-0 flex-1">
              <Fieldset
                render={
                  <RadioGroup
                    value={selected[0] ?? null}
                    onValueChange={(value) =>
                      setAnswers((state) => ({ ...state, [qi]: [value as string] }))
                    }
                  />
                }
              >
                <FieldsetLegend
                  ref={legendRef}
                  tabIndex={-1}
                  className="text-base font-medium text-foreground outline-none"
                >
                  {current.question}
                </FieldsetLegend>
                {current.options.map((option) => (
                  <FieldItem key={option}>
                    <RadioGroupItem value={option} />
                    <FieldLabel>{option}</FieldLabel>
                  </FieldItem>
                ))}
              </Fieldset>
            </Field>
          )}
          <span
            aria-hidden
            dir="ltr"
            className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums"
          >
            {qi + 1} / {questions.length}
          </span>
          <span className="sr-only">
            Question {qi + 1} of {questions.length}
          </span>
        </div>
      </CardHeader>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm" onClick={skip}>
          {skipLabel}
        </Button>
        <Button variant="default" size="sm" disabled={!hasAnswer} onClick={advance}>
          {last ? sendLabel : continueLabel}
        </Button>
      </CardFooter>
    </Card>
  )
}

export { ApprovalCard, type ApprovalCardProps, type ApprovalCardQuestion }
