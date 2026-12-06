import { Input as InputPrimitive } from "@base-ui/react/input"
import { cva, type VariantProps } from "class-variance-authority"

import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

const inputVariants = cva(
  [
    "w-full min-w-0 rounded-input border border-input bg-input-background py-1 text-base text-foreground shadow-input outline-none md:text-sm",
    "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
    "focus-ring placeholder:text-muted-foreground",
    "file:me-3 file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
    "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-60",
    "aria-invalid:border-destructive aria-invalid:[--ring:var(--destructive)] data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
  ],
  {
    variants: {
      /** Matches the Button and Select sizes, so a field and its action line up. */
      size: {
        sm: "h-8 px-2.5 file:h-6 md:text-[0.8125rem]",
        default: "h-9 px-3 file:h-7",
        lg: "h-10 px-3.5 file:h-8",
      },
    },
    defaultVariants: defaults.input,
  },
)

/** The HTML `size` attribute (a width in characters) gives way to the size variant. */
type InputProps = Omit<InputPrimitive.Props, "className" | "size"> &
  VariantProps<typeof inputVariants> & { className?: string }

function Input({ className, type = "text", size = defaults.input.size, ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      data-size={size}
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  )
}

export { Input, inputVariants, type InputProps }
