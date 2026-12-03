import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

import { Container, SectionIntro } from "@/components/blocks/marketing-layout"

const questions = [
  [
    "Can clients approve proofs without an account?",
    "Yes. They get a link that works on any device, and their approval is recorded with their name, time and the exact proof version.",
  ],
  [
    "Does it work with our existing prepress software?",
    "Tidewater takes PDF/X files from any workflow and hands imposed files back. Hot folders connect it to most RIPs.",
  ],
  [
    "What happens to our files if we leave?",
    "You can export every run, proof and file as a zip at any time, and we keep them for 90 days after you cancel.",
  ],
  [
    "Is there a discount for co-operatives or schools?",
    "Yes, 40% off any plan for non-profit studios, schools and print co-operatives. Ask us when you sign up.",
  ],
]

/** Common questions: the heading beside an accordion on wide screens, stacked on narrow ones. */
export function FaqSection() {
  return (
    <section className="border-b py-16 sm:py-24">
      <Container className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16">
        <SectionIntro align="start" eyebrow="Questions" title="Things studios ask us">
          Anything else? Write to hello@tidewater.press and a person answers within a day.
        </SectionIntro>
        <Accordion defaultValue={["0"]}>
          {questions.map(([question, answer], index) => (
            <AccordionItem key={question} value={String(index)}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Container>
    </section>
  )
}
