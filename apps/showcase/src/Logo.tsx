import { cn } from "@/lib/utils"

/** The Hokusai mark: a breaking wave over a horizon. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      className={cn(
        "shrink-0 rounded-[calc(var(--radius)*1.1)] bg-primary text-primary-foreground",
        className,
      )}
    >
      <path
        d="M6.5 20.5c3.4 0 4.9-2.4 6.4-5.4S16.1 9 20 9c2.9 0 4.9 1.9 4.9 4.4 0 1.9-1.4 3.4-3.4 3.4-1.5 0-2.4-1-2.4-2.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M6.5 24.5h19"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity=".5"
      />
    </svg>
  )
}
