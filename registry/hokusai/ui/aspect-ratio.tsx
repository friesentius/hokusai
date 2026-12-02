import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type AspectRatioProps = Omit<ComponentProps<"div">, "className"> & {
  className?: string
  /** Width divided by height, such as 16 / 9 or 1. */
  ratio?: number
}

/**
 * Holds a shape for an image, a video or an embed while it loads, so nothing
 * jumps. Pass `ratio` (default 1, a square) and a single filling child:
 * `<AspectRatio ratio={16 / 9}><img className="size-full object-cover" /></AspectRatio>`.
 */
function AspectRatio({ className, ratio = 1, style, ...props }: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      style={{ aspectRatio: ratio, ...style }}
      className={cn("relative w-full [&>*]:absolute [&>*]:inset-0 [&>*]:size-full", className)}
      {...props}
    />
  )
}

export { AspectRatio, type AspectRatioProps }
