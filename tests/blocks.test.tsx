import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppShellExample } from "@/components/blocks/app-shell"
import { ChatPage } from "@/components/blocks/chat"
import { CheckoutPage } from "@/components/blocks/checkout"
import { ConfirmFlows } from "@/components/blocks/confirm-flows"
import { DataTablePage } from "@/components/blocks/data-table"
import { EmptyStates } from "@/components/blocks/empty-states"
import { ErrorStates } from "@/components/blocks/error-states"
import { FiltersPanel } from "@/components/blocks/filters-panel"
import { KanbanBoard } from "@/components/blocks/kanban"
import { LoadingSkeleton } from "@/components/blocks/loading"
import { NoPermission } from "@/components/blocks/no-permission"
import { NotificationsExample } from "@/components/blocks/notifications"
import { PlanPickerExample } from "@/components/blocks/plan-picker"
import { ResetPasswordPage } from "@/components/blocks/reset-password"
import { SaveBar } from "@/components/blocks/save-bar"
import { SectionedFormPage } from "@/components/blocks/sectioned-form"
import { SettingsPage } from "@/components/blocks/settings"
import { SignInPage } from "@/components/blocks/sign-in"
import { StepperWizardPage } from "@/components/blocks/stepper-wizard"
import { VerifyCodePage } from "@/components/blocks/verify-code"

import { patterns } from "../apps/showcase/src/patterns/catalogue.tsx"

/** jsdom has no matchMedia: the blocks see a desktop-wide screen. */
beforeEach(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
})

afterEach(() => vi.unstubAllGlobals())

function renderBlock(node: React.ReactNode) {
  return render(
    <TooltipProvider>
      {node}
      <Toaster />
    </TooltipProvider>,
  )
}

describe.each(
  patterns.flatMap((pattern) =>
    (pattern.states ?? [{ id: undefined, label: "default" }]).map(
      (state) => [pattern.id, state.label, pattern, state.id] as const,
    ),
  ),
)("the %s pattern, %s", (_id, _label, pattern, state) => {
  it("renders without an error", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {})
    const { container } = renderBlock(pattern.render(state))
    expect(errors).not.toHaveBeenCalled()
    expect(container.firstElementChild?.childElementCount).toBeGreaterThan(0)
    errors.mockRestore()
  })
})

describe("the sign-in block", () => {
  it("says what went wrong with a wrong password, and marks both fields", () => {
    renderBlock(<SignInPage state="error" />)
    expect(screen.getByRole("alert")).toHaveTextContent("That email and password do not match")
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true")
    expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true")
  })
})

describe("the reset-password block, once the link is sent", () => {
  it("opens the email app through a link, not a button", () => {
    renderBlock(<ResetPasswordPage state="sent" />)
    expect(screen.getByRole("link", { name: "Open email app" })).toHaveAttribute("href", "mailto:")
    expect(screen.queryByRole("button", { name: "Open email app" })).not.toBeInTheDocument()
  })
})

describe("the verify-code block", () => {
  it("asks for another try after a wrong code", () => {
    renderBlock(<VerifyCodePage state="error" />)
    expect(screen.getByText("That doesn't look right. Please try again.")).toBeInTheDocument()
  })
})

describe("the sectioned form block", () => {
  it("shows the save bar while there are unsaved changes, and hides it once saved", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderBlock(<SectionedFormPage state="editing" />)
    expect(screen.getByRole("button", { name: "Save run" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Save run" }))
    await act(() => vi.runAllTimersAsync())
    // The bar stays mounted to animate out, hidden from assistive technology once closed.
    expect(screen.queryByRole("button", { name: "Save run" })).not.toBeInTheDocument()
    vi.useRealTimers()
  })
})

describe("the sectioned form block, edited while saving", () => {
  it("keeps the save bar open for the edit the save did not include", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderBlock(<SectionedFormPage state="editing" />)
    await user.click(screen.getByRole("button", { name: "Save run" }))
    await user.type(screen.getByLabelText("Copies"), "0")
    await act(() => vi.runAllTimersAsync())
    expect(screen.getByRole("button", { name: "Save run" })).toBeInTheDocument()
    vi.useRealTimers()
  })
})

describe("the sectioned form block, saved with bad values", () => {
  it("marks what is wrong and saves nothing", async () => {
    const user = userEvent.setup()
    renderBlock(<SectionedFormPage state="invalid" />)
    await user.click(screen.getByRole("button", { name: "Save run" }))
    expect(screen.getByRole("alert")).toHaveTextContent("2 fields need a look")
    expect(screen.getByLabelText("Copies")).toHaveAttribute("aria-invalid", "true")
    await user.clear(screen.getByLabelText("Copies"))
    await user.type(screen.getByLabelText("Copies"), "400")
    await user.click(screen.getByRole("button", { name: "Save run" }))
    expect(screen.getByRole("alert")).toHaveTextContent("1 field needs a look")
    expect(screen.getByRole("alert")).toHaveTextContent("Fix the delivery address")
  })
})

/** The button is busy under its own name: its label and icon stay, and nothing else names it. */
function expectLoading(name: string) {
  const button = screen.getByRole("button", { name })
  expect(button).toHaveAttribute("aria-busy", "true")
  expect(button).toHaveAttribute("aria-disabled", "true")
  expect(button).toHaveTextContent(name)
  return button
}

describe("the blocks with a button at work", () => {
  it("keeps the names of the loading block's buttons", () => {
    renderBlock(<LoadingSkeleton state="inline" />)
    expectLoading("Send to press")
    expectLoading("Export")
  })

  it("keeps the save bar's label while it saves, and holds Discard", () => {
    const bar = { open: true, saveLabel: "Save run", onDiscard: () => {}, onSave: () => {} }
    const { rerender } = render(<SaveBar {...bar} />)
    expect(screen.getByRole("button", { name: "Save run" })).not.toHaveAttribute("aria-busy")
    rerender(<SaveBar {...bar} saving />)
    expectLoading("Save run")
    expect(screen.getByRole("button", { name: "Discard" })).toBeDisabled()
  })

  it("keeps the retry's name and focus while it tries again, then ends", async () => {
    // Only the retry's own wait: an animation frame left on a faked clock would hang Base UI's
    // shared frame queue for the tests after this one.
    vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ["setTimeout", "clearTimeout"] })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderBlock(<ErrorStates />)
    await user.click(screen.getByRole("button", { name: "Try again" }))
    expect(expectLoading("Try again")).toHaveFocus()
    await act(() => vi.runAllTimersAsync())
    expect(screen.getByRole("button", { name: "Try again" })).not.toHaveAttribute("aria-busy")
    vi.useRealTimers()
  })
})

describe("the confirmation flows block", () => {
  it("arms the delete only once the name is typed exactly", async () => {
    const user = userEvent.setup()
    renderBlock(<ConfirmFlows open="delete" />)
    const dialog = screen.getByRole("dialog")
    // The name to type stands out as code.
    expect(within(dialog).getByText("Kamakura Bindery", { selector: "code" })).toBeInTheDocument()
    const remove = within(dialog).getByRole("button", { name: "Delete client" })
    expect(remove).toBeDisabled()
    await user.type(within(dialog).getByRole("textbox"), "Kamakura")
    expect(remove).toBeDisabled()
    await user.type(within(dialog).getByRole("textbox"), " Bindery")
    expect(remove).toBeEnabled()
  })
})

/** Which step of the wizard's progress is current, counting from 0. */
const currentStep = () =>
  within(screen.getByRole("navigation", { name: "Setup progress" }))
    .getAllByRole("listitem")
    .findIndex((step) => step.getAttribute("aria-current") === "step")

describe("the stepper wizard block", () => {
  it("moves on a step with Continue and back with Back", async () => {
    const user = userEvent.setup()
    renderBlock(<StepperWizardPage />)
    expect(currentStep()).toBe(0)
    await user.click(screen.getByRole("button", { name: "Continue" }))
    expect(currentStep()).toBe(1)
    await user.click(screen.getByRole("button", { name: "Back" }))
    expect(currentStep()).toBe(0)
  })
})

describe("the stepper wizard block, gone back to", () => {
  it("keeps what was entered on the earlier step", async () => {
    const user = userEvent.setup()
    renderBlock(<StepperWizardPage />)
    const name = screen.getByLabelText("Studio name")
    await user.clear(name)
    await user.type(name, "Harbour Press")
    await user.click(screen.getByRole("button", { name: "Continue" }))
    await user.click(screen.getByRole("button", { name: "Back" }))
    expect(screen.getByLabelText("Studio name")).toHaveValue("Harbour Press")
  })
})

describe("the app shell block", () => {
  it.each([
    ["Meta", "{Meta>}k{/Meta}"],
    ["Control", "{Control>}k{/Control}"],
  ])("opens the search palette with %s+K", async (_key, keys) => {
    const user = userEvent.setup()
    renderBlock(<AppShellExample />)
    expect(screen.queryByPlaceholderText("Search or type a command")).not.toBeInTheDocument()
    await user.keyboard(keys)
    expect(await screen.findByPlaceholderText("Search or type a command")).toBeInTheDocument()
  })
})

describe("the filters panel block", () => {
  it("removes a status from its chip, and the runs in that status with it", async () => {
    const user = userEvent.setup()
    renderBlock(<FiltersPanel />)
    const results = screen.getByRole("region", { name: "Results" })
    const before = within(results).getAllByRole("listitem").length
    await user.click(screen.getByRole("button", { name: "Remove Proofing" }))
    expect(screen.queryByRole("button", { name: "Remove Proofing" })).not.toBeInTheDocument()
    expect(within(results).getAllByRole("listitem").length).toBeLessThan(before)
    expect(within(results).queryByText("Proofing")).not.toBeInTheDocument()
  })
})

describe("the empty states block", () => {
  it("tells someone who finished everything so, quietly", () => {
    renderBlock(<EmptyStates state="done" />)
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("All proofs answered")
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})

describe("the no-permission block", () => {
  it("sends one request for access", async () => {
    const user = userEvent.setup()
    renderBlock(<NoPermission />)
    await user.click(screen.getByRole("button", { name: "Ask for access" }))
    expect(screen.getByRole("button", { name: "Request sent" })).toBeDisabled()
  })
})

describe("the notifications block", () => {
  it("clears the count on the bell once everything is marked read", async () => {
    const user = userEvent.setup()
    renderBlock(<NotificationsExample open />)
    expect(screen.getByRole("button", { name: "Notifications, 3 unread" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Mark all read" }))
    expect(screen.getByRole("button", { name: "Notifications, 0 unread" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Mark all read" })).toBeDisabled()
  })
})

describe("the settings block", () => {
  it("saves a switch on its own, without reopening the save bar for the fields", async () => {
    const user = userEvent.setup()
    renderBlock(<SettingsPage />)
    await user.click(screen.getByRole("button", { name: "Discard" }))
    expect(screen.queryByRole("button", { name: "Discard" })).not.toBeInTheDocument()
    await user.click(screen.getByRole("switch", { name: "Daily summary" }))
    expect(await screen.findByText("Notification setting saved")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Discard" })).not.toBeInTheDocument()
    expect(screen.getByRole("switch", { name: "Daily summary" })).toBeChecked()
  })

  it("opens the save bar when the time zone changes, and saves it with the settings", async () => {
    const user = userEvent.setup()
    renderBlock(<SettingsPage />)
    await user.click(screen.getByRole("button", { name: "Discard" }))
    expect(screen.queryByRole("button", { name: "Discard" })).not.toBeInTheDocument()
    await user.click(screen.getByRole("combobox", { name: "Time zone" }))
    await user.click(await screen.findByRole("option", { name: "London (GMT+0)" }))
    expect(screen.getByRole("button", { name: "Discard" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Save changes" }))
    expect(await screen.findByText("Settings saved")).toBeInTheDocument()
  })

  it("saves the theme at once, and keeps it when the fields are discarded", async () => {
    const user = userEvent.setup()
    renderBlock(<SettingsPage />)
    await user.click(screen.getByRole("button", { name: "Discard" }))
    await user.click(screen.getByRole("button", { name: "Dark" }))
    expect(await screen.findByText("Theme saved")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Discard" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true")
  })
})

describe("the plan picker block", () => {
  it("prices the plans by the period chosen, and names the change on its button", async () => {
    const user = userEvent.setup()
    renderBlock(<PlanPickerExample />)
    expect(screen.getByText("$159")).toBeInTheDocument()
    // Press house yearly is $199 x 0.8 x 12 = $1,910.40 for the year.
    expect(screen.getByText("$1,910")).toBeInTheDocument()
    // The account is on Studio, so its card is marked current in either period.
    expect(screen.getByRole("radio", { name: /Studio/ })).toHaveAccessibleName(/Current/)
    await user.click(screen.getByRole("button", { name: "Monthly" }))
    // The card's price, and the summary's charge from today.
    expect(screen.getAllByText("$199")).toHaveLength(2)
    expect(screen.queryByText("$159")).not.toBeInTheDocument()
    await user.click(screen.getByRole("radio", { name: /Starter/ }))
    expect(screen.getByRole("button", { name: "Switch to Starter" })).toBeEnabled()
    await user.click(screen.getByRole("radio", { name: /Studio/ }))
    expect(screen.getByRole("button", { name: "Switch to Studio" })).toBeDisabled()
  })
})

describe("the data table block", () => {
  it("says the runs could not load, with a retry, and loads them again", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderBlock(<DataTablePage state="error" />)
    expect(screen.getByRole("alert")).toHaveTextContent("Runs could not be loaded")
    await user.click(screen.getByRole("button", { name: "Try again" }))
    await act(() => vi.runAllTimersAsync())
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    expect(screen.getAllByRole("row").length).toBeGreaterThan(1)
    vi.useRealTimers()
  })
})

describe("the kanban block", () => {
  it("moves a run to another stage from its menu, by keyboard", async () => {
    const user = userEvent.setup()
    renderBlock(<KanbanBoard />)
    const scheduled = screen.getByRole("list", { name: "Scheduled runs, in priority order" })
    const first = within(scheduled).getAllByRole("listitem")[0]!
    const name = within(first).getByRole("link").textContent!
    await user.click(within(first).getByRole("button", { name: `Actions for ${name}` }))
    // By keyboard, the way a card moves without a pointer: into the submenu, down to the stage.
    const moveTo = await screen.findByRole("menuitem", { name: "Move to" })
    act(() => moveTo.focus())
    await user.keyboard("{ArrowRight}")
    const stage = await screen.findByRole("menuitemradio", { name: "Shipped" })
    act(() => stage.focus())
    await user.keyboard("{Enter}")
    const shipped = screen.getByRole("list", { name: "Shipped runs, in priority order" })
    expect(within(shipped).getByRole("link", { name })).toBeInTheDocument()
    expect(within(scheduled).queryByRole("link", { name })).not.toBeInTheDocument()
  })
})

describe("the messaging block", () => {
  it("sends a message into the open thread", async () => {
    const user = userEvent.setup()
    renderBlock(<ChatPage />)
    await user.type(
      screen.getByRole("textbox", { name: "Message Hana" }),
      "Pallet leaves at 4{Enter}",
    )
    expect(screen.getByText("Pallet leaves at 4")).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "Message Hana" })).toHaveValue("")
  })
})

describe("the checkout block", () => {
  it("reprices shipping, tax and the charge when the delivery speed changes", async () => {
    const user = userEvent.setup()
    renderBlock(<CheckoutPage />)
    // $1,840 + $260 of items. Standard: $48 shipping, 10% tax of $214.80 rounds to $215.
    expect(screen.getByRole("button", { name: "Pay $2,363" })).toBeInTheDocument()
    await user.click(screen.getByRole("radio", { name: /Express/ }))
    // Express: $96 shipping, 10% tax of $219.60 rounds to $220.
    expect(screen.getByRole("button", { name: "Pay $2,416" })).toBeInTheDocument()
    const summary = screen.getByRole("complementary", { name: "Order summary" })
    expect(within(summary).getByText("$96")).toBeInTheDocument()
    expect(within(summary).getByText("$220")).toBeInTheDocument()
  })
})
