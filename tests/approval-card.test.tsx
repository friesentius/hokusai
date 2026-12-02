import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { ApprovalCard, type ApprovalCardQuestion } from "@/components/ui/approval-card"

const questions: ApprovalCardQuestion[] = [
  { question: "How many flavors?", type: "radio", options: ["Three", "Five", "One"] },
  { question: "Which mix-ins?", type: "check", options: ["Chips", "Waffle bits"] },
]

describe("ApprovalCard", () => {
  it("shows the first question and a 1 of N counter", () => {
    render(<ApprovalCard questions={questions} />)
    expect(screen.getByText("How many flavors?")).toBeVisible()
    expect(screen.getByText("Question 1 of 2")).toBeInTheDocument()
  })

  it("keeps Continue disabled until an option is picked", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    const button = screen.getByRole("button", { name: "Continue" })
    expect(button).toBeDisabled()
    await user.click(screen.getByRole("radio", { name: "Three" }))
    expect(button).toBeEnabled()
  })

  it("does not advance on its own once a radio option is picked", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("radio", { name: "Three" }))
    expect(screen.getByText("How many flavors?")).toBeVisible()
  })

  it("moves to the next question on Continue", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("radio", { name: "Three" }))
    await user.click(screen.getByRole("button", { name: "Continue" }))
    expect(screen.getByText("Which mix-ins?")).toBeVisible()
    expect(screen.getByText("Question 2 of 2")).toBeInTheDocument()
  })

  it("moves the next question's legend into focus", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("radio", { name: "Three" }))
    await user.click(screen.getByRole("button", { name: "Continue" }))
    expect(screen.getByText("Which mix-ins?")).toHaveFocus()
  })

  it("moves on without an answer on Skip", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("button", { name: "Skip" }))
    expect(screen.getByText("Which mix-ins?")).toBeVisible()
  })

  it("leaves a question out of the answers when an option was picked and then skipped", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<ApprovalCard questions={questions} onSubmit={onSubmit} />)
    await user.click(screen.getByRole("radio", { name: "Three" }))
    await user.click(screen.getByRole("button", { name: "Skip" }))
    await user.click(screen.getByRole("checkbox", { name: "Chips" }))
    await user.click(screen.getByRole("button", { name: "Skip" }))
    expect(onSubmit).toHaveBeenCalledWith({})
  })

  it("lets a checkbox question take more than one option", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("button", { name: "Skip" }))
    await user.click(screen.getByRole("checkbox", { name: "Chips" }))
    await user.click(screen.getByRole("checkbox", { name: "Waffle bits" }))
    expect(screen.getByRole("checkbox", { name: "Chips" })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Waffle bits" })).toBeChecked()
  })

  it("renames the last question's Continue to Send", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("button", { name: "Skip" }))
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument()
  })

  it("submits the answered questions on Send and shows the sent state", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<ApprovalCard questions={questions} onSubmit={onSubmit} />)
    await user.click(screen.getByRole("radio", { name: "Three" }))
    await user.click(screen.getByRole("button", { name: "Continue" }))
    await user.click(screen.getByRole("checkbox", { name: "Chips" }))
    await user.click(screen.getByRole("button", { name: "Send" }))
    expect(onSubmit).toHaveBeenCalledWith({ 0: ["Three"], 1: ["Chips"] })
    expect(screen.getByText("Answers sent")).toBeVisible()
  })

  it("submits whatever was answered when Skip is pressed on the last question", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<ApprovalCard questions={questions} onSubmit={onSubmit} />)
    await user.click(screen.getByRole("radio", { name: "Three" }))
    await user.click(screen.getByRole("button", { name: "Continue" }))
    await user.click(screen.getByRole("button", { name: "Skip" }))
    expect(onSubmit).toHaveBeenCalledWith({ 0: ["Three"] })
  })

  it("moves focus to Start over once sent", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("button", { name: "Skip" }))
    await user.click(screen.getByRole("button", { name: "Skip" }))
    expect(screen.getByRole("button", { name: "Start over" })).toHaveFocus()
  })

  it("starts over from the first question", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("button", { name: "Skip" }))
    await user.click(screen.getByRole("button", { name: "Skip" }))
    await user.click(screen.getByRole("button", { name: "Start over" }))
    expect(screen.getByText("How many flavors?")).toBeVisible()
    expect(screen.queryByRole("radio", { name: "Three" })).not.toBeChecked()
  })

  it("moves focus back to the first question's legend after Start over, not off to nowhere", async () => {
    const user = userEvent.setup()
    render(<ApprovalCard questions={questions} />)
    await user.click(screen.getByRole("button", { name: "Skip" }))
    await user.click(screen.getByRole("button", { name: "Skip" }))
    await user.click(screen.getByRole("button", { name: "Start over" }))
    expect(screen.getByText("How many flavors?")).toHaveFocus()
  })

  it("does not steal focus on mount under StrictMode's double-invoked effects", () => {
    render(
      <React.StrictMode>
        <ApprovalCard questions={questions} />
      </React.StrictMode>,
    )
    expect(document.body).toHaveFocus()
  })

  it("takes a custom className on the card", () => {
    render(<ApprovalCard questions={questions} className="custom" data-testid="card" />)
    expect(screen.getByTestId("card")).toHaveClass("custom")
  })
})
