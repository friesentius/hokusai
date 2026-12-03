import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton, SkeletonAvatar, SkeletonText } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

/**
 * A page loading in the shape of what is coming: the header, stat cards and a list, so nothing
 * moves when the content lands. A short wait inside a region takes a spinner instead.
 */
export function LoadingSkeleton({ state = "page" }: { state?: "page" | "inline" }) {
  if (state === "inline") {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-8">
        <Card>
          <CardHeader>
            {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
            <CardTitle render={<h2 />}>Recent proofs</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <Spinner label="Loading recent proofs" />
            Loading proofs
          </CardContent>
        </Card>
        <div className="flex flex-wrap gap-2">
          <Button disabled>
            <Spinner label="Sending" />
            Sending to press
          </Button>
          <Button variant="outline" disabled>
            <Spinner label="Exporting" />
            Exporting
          </Button>
        </div>
      </div>
    )
  }
  return (
    <div aria-busy="true" aria-label="Loading dashboard" className="flex flex-col gap-6 p-4 sm:p-8">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-56" />
        <SkeletonText lines={1} className="w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} size="sm" className="gap-3">
            <CardContent className="flex flex-col gap-3">
              <SkeletonText lines={1} className="w-28" />
              <Skeleton className="h-8 w-24" />
              <SkeletonText lines={1} className="w-36" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="flex flex-col gap-5">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center gap-3">
              <SkeletonAvatar size="sm" />
              <div className="flex flex-1 flex-col gap-1">
                <SkeletonText lines={1} className="w-48 max-w-full" />
                <SkeletonText lines={1} className="w-32 text-xs" />
              </div>
              <Skeleton className="h-5 w-16 rounded-badge" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
