import { cn } from "@/lib/utils"

/**
 * The product's mark: initials on the primary fill, at the avatar's radius. A stand-in for your
 * logo, sized like an avatar so it sits in a sidebar, a header or above a sign-in form.
 */
export function BrandMark({
  initials = "TP",
  className,
}: {
  initials?: string
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-avatar bg-primary text-[0.8125rem] font-semibold text-primary-foreground",
        className,
      )}
    >
      {initials}
    </span>
  )
}
