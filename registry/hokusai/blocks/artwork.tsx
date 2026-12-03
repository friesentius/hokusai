import { cn } from "@/lib/utils"

/** Abstract print artwork drawn from the preset's colours, standing in for photographs. */
export function Artwork({ seed, className }: { seed: number; className?: string }) {
  const kind = seed % 4
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={cn("size-full bg-muted", className)}
    >
      {kind === 0 ? (
        <>
          <circle cx="140" cy="160" r="90" className="fill-primary" />
          <circle cx="250" cy="130" r="70" className="fill-secondary-foreground/15" />
          <rect x="0" y="240" width="400" height="60" className="fill-foreground/10" />
        </>
      ) : kind === 1 ? (
        <>
          {Array.from({ length: 9 }, (_, index) => (
            <rect
              key={index}
              x={index * 48 - 10}
              y="0"
              width="22"
              height="300"
              className={index % 3 === 0 ? "fill-primary" : "fill-foreground/10"}
            />
          ))}
        </>
      ) : kind === 2 ? (
        <>
          {Array.from({ length: 6 }, (_, index) => (
            <path
              key={index}
              d={`M0 ${80 + index * 34} Q 100 ${40 + index * 34} 200 ${80 + index * 34} T 400 ${80 + index * 34}`}
              strokeWidth="12"
              fill="none"
              className={index === 2 ? "stroke-primary" : "stroke-foreground/15"}
            />
          ))}
        </>
      ) : (
        <>
          <rect x="60" y="40" width="160" height="220" className="fill-card" />
          <rect x="80" y="60" width="120" height="90" className="fill-primary" />
          <rect x="80" y="166" width="120" height="8" className="fill-foreground/20" />
          <rect x="80" y="182" width="96" height="8" className="fill-foreground/20" />
          <rect x="240" y="70" width="110" height="160" className="fill-foreground/10" />
        </>
      )}
    </svg>
  )
}
