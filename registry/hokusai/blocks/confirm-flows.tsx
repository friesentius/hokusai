"use client"

import * as React from "react"
import { ArchiveIcon, LogOutIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"

/**
 * Deleting something that cannot come back: the person types its name to arm the button.
 * Use it only for the irreversible and far-reaching; an undoable action takes a toast with Undo,
 * and an ordinary destructive one an AlertDialog.
 */
export function TypeToConfirmDialog({
  open,
  onOpenChange,
  name,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  name: string
  onConfirm: () => void
}) {
  const [typed, setTyped] = React.useState("")
  const armed = typed.trim() === name
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) setTyped("")
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {name}?</DialogTitle>
          <DialogDescription>
            This deletes the client, its 14 runs, 62 proofs and every file attached to them.
            Invoices already sent stay in Billing. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel className="flex-wrap gap-x-1.5 gap-y-1">
            Type
            {/* The exact text to type, set apart like code so it reads as a value, not a sentence. */}
            <code className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem] font-medium text-foreground select-all">
              {name}
            </code>
            to confirm
          </FieldLabel>
          <Input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
          />
          <FieldDescription>The delete button wakes up once the name matches.</FieldDescription>
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Keep client</DialogClose>
          <Button
            variant="destructive"
            disabled={!armed}
            onClick={() => {
              onConfirm()
              onOpenChange(false)
              setTyped("")
            }}
          >
            Delete client
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DangerRow({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action: React.ReactNode
}) {
  return (
    <li className="flex flex-col gap-3 border-b px-6 py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-[0.8125rem] text-pretty text-muted-foreground">{description}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </li>
  )
}

/**
 * The three confirmations an app needs, from the "danger zone" at the foot of a settings page:
 * a reversible archive (no question, a toast with Undo), leaving with unsaved changes
 * (AlertDialog), and an irreversible delete (type the name to confirm).
 */
export function ConfirmFlows({ open }: { open?: "delete" | "leave" }) {
  const [deleting, setDeleting] = React.useState(open === "delete")
  const [leaving, setLeaving] = React.useState(open === "leave")
  return (
    <div className="mx-auto flex min-h-[38rem] max-w-2xl flex-col p-4 sm:p-8">
      <Card className="border-destructive/50">
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Danger zone</CardTitle>
          <CardDescription>
            Actions on Kamakura Bindery that are hard or impossible to take back.
          </CardDescription>
        </CardHeader>
        <CardContent className="-mb-6 border-t px-0">
          <ul>
            <DangerRow
              title="Archive client"
              description="Hides the client from lists and search. Runs and invoices stay; restore it at any time."
              action={
                <Button
                  variant="outline"
                  onClick={() =>
                    toast.add({
                      title: "Kamakura Bindery archived",
                      description: "Find it under Archived clients.",
                      actionProps: { children: "Undo" },
                    })
                  }
                >
                  <ArchiveIcon aria-hidden />
                  Archive
                </Button>
              }
            />
            <DangerRow
              title="Leave without saving"
              description="Discards the unsaved edits to the client's billing details."
              action={
                <AlertDialog open={leaving} onOpenChange={setLeaving}>
                  <AlertDialogTrigger render={<Button variant="outline" />}>
                    <LogOutIcon aria-hidden className="rtl:-scale-x-100" />
                    Leave page
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogMedia>
                        <TriangleAlertIcon />
                      </AlertDialogMedia>
                      <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Your changes to the billing address and tax number will be lost.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep editing</AlertDialogCancel>
                      <AlertDialogAction variant="destructive">Discard changes</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              }
            />
            <DangerRow
              title="Delete client"
              description="Deletes the client with every run, proof and file. Sent invoices are kept."
              action={
                <Button variant="destructive" onClick={() => setDeleting(true)}>
                  <Trash2Icon aria-hidden />
                  Delete client
                </Button>
              }
            />
          </ul>
        </CardContent>
      </Card>
      <TypeToConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        name="Kamakura Bindery"
        onConfirm={() => toast.add({ type: "success", title: "Kamakura Bindery deleted" })}
      />
    </div>
  )
}
