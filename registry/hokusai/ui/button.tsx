import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { Spinner } from "@/components/ui/spinner"
import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

function merged<Props>(styles: (props?: Props) => string) {
  return (props?: Props) => cn(styles(props))
}

const buttonVariants = merged(
  cva(
    [
      "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-button border bg-clip-padding text-sm font-medium whitespace-nowrap outline-none select-none",
      "transition-[color,background-color,border-color,box-shadow,scale,translate] duration-fast ease-standard",
      "motion-press focus-ring active:shadow-none",
      "disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      // Loading: the label and icons keep their place, so the width holds, but are painted
      // transparent under the spinner. They stay in the accessibility tree, so the name holds too.
      "data-loading:no-underline data-loading:[-webkit-text-fill-color:transparent] data-loading:*:not-data-[slot=button-spinner]:opacity-0",
    ],
    {
      variants: {
        variant: {
          default:
            "border-button-border bg-primary text-primary-foreground shadow-button hover:bg-primary/90",
          secondary:
            "border-button-border bg-secondary text-secondary-foreground shadow-button hover:bg-secondary/75",
          outline:
            "border-input bg-card text-foreground shadow-button hover:bg-accent hover:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground",
          ghost:
            "border-transparent text-foreground hover:bg-accent hover:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground",
          destructive:
            "border-button-border bg-destructive text-destructive-foreground shadow-button hover:bg-destructive/90",
          success:
            "border-button-border bg-success text-success-foreground shadow-button hover:bg-success/90",
          warning:
            "border-button-border bg-warning text-warning-foreground shadow-button hover:bg-warning/90",
          link: "border-transparent text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground",
        },
        size: {
          sm: "h-8 gap-1.5 px-3 text-[0.8125rem] has-[>svg]:px-2.5 [&_svg:not([class*='size-'])]:size-3.5",
          default: "h-9 px-4 has-[>svg]:px-3",
          lg: "h-10 px-5 has-[>svg]:px-4",
          icon: "size-9",
          "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
          "icon-lg": "size-10",
        },
      },
      compoundVariants: [{ variant: "link", className: "h-auto px-0 has-[>svg]:px-0" }],
      defaultVariants: { variant: "default", ...defaults.button },
    },
  ),
)

type ButtonProps = Omit<ButtonPrimitive.Props, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string
    /**
     * Work this button started is running: a Spinner covers the label, the button is busy and
     * disabled, and it keeps its width. It stays focusable, so focus is not lost mid-submit.
     */
    loading?: boolean
  }

function Button({
  className,
  variant = "default",
  size = defaults.button.size,
  loading = false,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled ?? (loading || undefined)}
      className={buttonVariants({ variant, size, className })}
      {...props}
    >
      {children}
      {loading ? (
        <span
          data-slot="button-spinner"
          className="absolute inset-0 flex items-center justify-center"
        >
          <Spinner aria-hidden label="" />
        </span>
      ) : null}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants, type ButtonProps }
