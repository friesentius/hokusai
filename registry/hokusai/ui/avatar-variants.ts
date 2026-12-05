import { cva, type VariantProps } from "class-variance-authority"

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-avatar align-middle select-none",
  {
    variants: {
      size: {
        sm: "size-7 text-[0.6875rem]",
        default: "size-9 text-[0.8125rem]",
        lg: "size-12 text-base",
      },
    },
    defaultVariants: { size: "default" },
  },
)

type AvatarSize = NonNullable<VariantProps<typeof avatarVariants>["size"]>

export { avatarVariants, type AvatarSize }
