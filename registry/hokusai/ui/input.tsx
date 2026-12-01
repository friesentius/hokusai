import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

type InputProps = Omit<InputPrimitive.Props, "className"> & { className?: string }

function Input({ className, type = "text", ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-input border border-input bg-input-background px-3 py-1 text-base text-foreground shadow-input outline-none md:text-sm",
        "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
        "focus-ring placeholder:text-muted-foreground",
        "file:me-3 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-60",
        "aria-invalid:border-destructive aria-invalid:[--ring:var(--destructive)] data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
        className,
      )}
      {...props}
    />
  )
}

export { Input, type InputProps }
