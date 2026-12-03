import { CreditCardIcon, DownloadIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { AppShell } from "@/components/blocks/app-shell"
import { PageHeader } from "@/components/blocks/page-header"
import { money, people } from "@/components/blocks/sample-data"

const invoices = [
  { id: "INV-2026-012", date: "Dec 1, 2026", amount: 79, status: "Paid" },
  { id: "INV-2026-011", date: "Nov 1, 2026", amount: 79, status: "Paid" },
  { id: "INV-2026-010", date: "Oct 1, 2026", amount: 79, status: "Paid" },
  { id: "INV-2026-009", date: "Sep 1, 2026", amount: 79, status: "Refunded" },
]

/** The billing page: plan, usage against its limits, payment method, details and invoices. */
export function BillingPage() {
  return (
    <AppShell active="billing" trail={["Account", "Billing"]}>
      <PageHeader title="Billing" description="Your plan, what you use of it, and every invoice." />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardDescription>Current plan</CardDescription>
            <CardTitle className="flex items-center gap-2 text-2xl">
              Studio{" "}
              <Badge variant="secondary" className="font-sans">
                Monthly
              </Badge>
            </CardTitle>
            <CardAction>
              <Button variant="outline" size="sm">
                Change plan
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">{money(79)}</span> per
              month, renews on January 1, 2027.
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Progress value={people.length} max={10}>
                <ProgressLabel>Seats</ProgressLabel>
                <ProgressValue>{(_, value) => `${value} of 10`}</ProgressValue>
              </Progress>
              <Progress value={182} max={250}>
                <ProgressLabel>Storage</ProgressLabel>
                <ProgressValue>{(_, value) => `${value} of 250 GB`}</ProgressValue>
              </Progress>
              <Progress value={5} max={5}>
                <ProgressLabel>Presses</ProgressLabel>
                <ProgressValue>{(_, value) => `${value} of 5`}</ProgressValue>
              </Progress>
            </div>
          </CardContent>
          <CardFooter className="flex-wrap justify-between gap-3 border-t">
            <p className="text-[0.8125rem] text-muted-foreground">
              All 5 presses are in use. Press house has no limit.
            </p>
            <Button size="sm">Upgrade</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
            <CardTitle render={<h2 />}>Payment method</CardTitle>
            <CardAction>
              <Button variant="ghost" size="sm">
                Update
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <span className="flex h-8 w-12 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <CreditCardIcon aria-hidden className="size-4" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Visa ending 4242</span>
                <span className="text-xs text-muted-foreground">Expires 08/2028</span>
              </div>
            </div>
            <p className="text-[0.8125rem] text-muted-foreground">
              Receipts go to accounts@tidewater.press.
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Invoices</CardTitle>
          <CardDescription>Download any invoice as a PDF.</CardDescription>
        </CardHeader>
        <Table aria-label="Invoices" className="border-t">
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead className="hidden sm:table-cell">Date</TableHead>
              <TableHead className="text-end">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Download</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-mono text-[0.8125rem]">{invoice.id}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">
                  {invoice.date}
                </TableCell>
                <TableCell className="text-end tabular-nums">
                  ${invoice.amount.toFixed(2)}
                </TableCell>
                <TableCell>
                  <Badge variant={invoice.status === "Paid" ? "success" : "outline"}>
                    {invoice.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-end">
                  <Button variant="ghost" size="icon-sm" aria-label={`Download ${invoice.id}`}>
                    <DownloadIcon aria-hidden />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  )
}
