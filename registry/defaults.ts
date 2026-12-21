/**
 * The project defaults catalogue: the style and behaviour props a project sets once in
 * hokusai.json, so every instance of the component that does not pass the prop follows the
 * project. Each prop names the values a project may choose, the stock value the component ships
 * with, and the JSX elements that take it, which `hokusai check` and `hokusai refresh` read to
 * find call sites.
 *
 * Props that carry meaning per instance are not here and stay per instance: Button `variant`,
 * the status badges, Alert variants, destructive menu items, Field `orientation`, the icon sizes,
 * and the placement of menus, selects, popovers and hover cards. So are functional props:
 * content, handlers, `disabled`, `loading`, `open`, `value`, `aria-*`.
 */

export interface EnumDefault {
  type: "enum"
  label: string
  description: string
  values: readonly string[] | readonly number[]
  /** A label per value, for the setup's dropdowns. */
  labels: Readonly<Record<string, string>>
  stock: string | number
  /** The JSX elements that take the prop. */
  elements: readonly string[]
  /** Values of the same prop that carry meaning per instance, so are never an override. */
  semantic?: readonly string[]
}

export interface NumberDefault {
  type: "integer"
  label: string
  description: string
  min: number
  max: number
  unit?: "ms"
  /** Values the setup offers in its dropdown; any integer in range is valid. */
  suggested: readonly number[]
  stock: number
  elements: readonly string[]
}

export type DefaultProp = EnumDefault | NumberDefault

export interface ComponentDefaults {
  /** The registry item the props belong to. */
  label: string
  props: Readonly<Record<string, DefaultProp>>
}

const sizes = { sm: "Small", default: "Default", lg: "Large" }

/** Every configurable default, by registry item name. */
export const componentDefaults = {
  button: {
    label: "Button",
    props: {
      size: {
        type: "enum",
        label: "Size",
        description: "The height and padding of buttons with a text label.",
        values: ["sm", "default", "lg"],
        labels: sizes,
        stock: "default",
        elements: ["Button"],
        semantic: ["icon", "icon-sm", "icon-lg"],
      },
    },
  },
  input: {
    label: "Input",
    props: {
      size: {
        type: "enum",
        label: "Size",
        description: "The height of text fields and native selects.",
        values: ["sm", "default", "lg"],
        labels: sizes,
        stock: "default",
        elements: ["Input", "NativeSelect"],
      },
    },
  },
  select: {
    label: "Select",
    props: {
      size: {
        type: "enum",
        label: "Size",
        description: "The height of a select's trigger.",
        values: ["sm", "default"],
        labels: sizes,
        stock: "default",
        elements: ["SelectTrigger"],
      },
    },
  },
  switch: {
    label: "Switch",
    props: {
      size: {
        type: "enum",
        label: "Size",
        description: "The size of switches.",
        values: ["sm", "default"],
        labels: sizes,
        stock: "default",
        elements: ["Switch"],
      },
    },
  },
  "toggle-group": {
    label: "Toggle group",
    props: {
      variant: {
        type: "enum",
        label: "Style",
        description: "Toggles on a tinted track, or outlined.",
        values: ["default", "outline"],
        labels: { default: "Track", outline: "Outline" },
        stock: "default",
        elements: ["ToggleGroup"],
      },
      size: {
        type: "enum",
        label: "Size",
        description: "The height of the toggles.",
        values: ["sm", "default", "lg"],
        labels: sizes,
        stock: "default",
        elements: ["ToggleGroup"],
      },
    },
  },
  tabs: {
    label: "Tabs",
    props: {
      variant: {
        type: "enum",
        label: "Style",
        description: "Tabs on a tinted track, or underlined.",
        values: ["default", "line"],
        labels: { default: "Track", line: "Underline" },
        stock: "default",
        elements: ["TabsList"],
      },
    },
  },
  accordion: {
    label: "Accordion",
    props: {
      variant: {
        type: "enum",
        label: "Style",
        description: "Rows divided by rules, or a bordered box of rows.",
        values: ["default", "contained"],
        labels: { default: "Rules", contained: "Contained" },
        stock: "default",
        elements: ["Accordion"],
      },
    },
  },
  card: {
    label: "Card",
    props: {
      size: {
        type: "enum",
        label: "Padding",
        description: "The padding and gaps inside cards.",
        values: ["default", "sm"],
        labels: { default: "Comfortable", sm: "Compact" },
        stock: "default",
        elements: ["Card"],
      },
    },
  },
  avatar: {
    label: "Avatar",
    props: {
      size: {
        type: "enum",
        label: "Size",
        description: "The size of avatars and avatar groups.",
        values: ["sm", "default", "lg"],
        labels: sizes,
        stock: "default",
        elements: ["Avatar", "AvatarGroup"],
      },
    },
  },
  badge: {
    label: "Badge",
    props: {
      variant: {
        type: "enum",
        label: "Neutral style",
        description:
          "The look of a badge with no status: a category, a count, a tag. Status badges keep their colours.",
        values: ["default", "secondary", "outline"],
        labels: { default: "Primary", secondary: "Secondary", outline: "Outline" },
        stock: "default",
        elements: ["Badge"],
        semantic: ["destructive", "success", "warning", "info"],
      },
    },
  },
  chip: {
    label: "Chip",
    props: {
      variant: {
        type: "enum",
        label: "Style",
        description: "Filled or outlined chips.",
        values: ["secondary", "outline"],
        labels: { secondary: "Filled", outline: "Outline" },
        stock: "secondary",
        elements: ["Chip"],
      },
      size: {
        type: "enum",
        label: "Size",
        description: "The height of chips.",
        values: ["sm", "default"],
        labels: sizes,
        stock: "default",
        elements: ["Chip"],
      },
    },
  },
  sheet: {
    label: "Sheet",
    props: {
      side: {
        type: "enum",
        label: "Side",
        description: "The edge sheets come in from. The inline sides follow the reading direction.",
        values: ["inline-end", "inline-start", "top", "bottom"],
        labels: {
          "inline-end": "End",
          "inline-start": "Start",
          top: "Top",
          bottom: "Bottom",
        },
        stock: "inline-end",
        elements: ["SheetContent"],
      },
    },
  },
  tooltip: {
    label: "Tooltip",
    props: {
      delay: {
        type: "integer",
        label: "Delay",
        description: "How long the pointer rests on a control before its tooltip shows.",
        min: 0,
        max: 2000,
        unit: "ms",
        suggested: [0, 200, 300, 500, 700, 1000],
        stock: 500,
        elements: ["TooltipProvider", "TooltipTrigger"],
      },
      side: {
        type: "enum",
        label: "Side",
        description: "Where tooltips show around their control.",
        values: ["top", "bottom", "inline-start", "inline-end"],
        labels: { top: "Top", bottom: "Bottom", "inline-start": "Start", "inline-end": "End" },
        stock: "top",
        elements: ["TooltipContent"],
      },
    },
  },
  toast: {
    label: "Toast",
    props: {
      timeout: {
        type: "integer",
        label: "Duration",
        description: "How long a toast stays before it leaves on its own. 0 keeps it until closed.",
        min: 0,
        max: 60000,
        unit: "ms",
        suggested: [3000, 4000, 5000, 7000, 10000, 0],
        stock: 5000,
        elements: ["Toaster"],
      },
      limit: {
        type: "integer",
        label: "Stack limit",
        description: "How many toasts show at once.",
        min: 1,
        max: 10,
        suggested: [1, 2, 3, 4, 5],
        stock: 3,
        elements: ["Toaster"],
      },
    },
  },
  calendar: {
    label: "Calendar",
    props: {
      weekStartsOn: {
        type: "enum",
        label: "Week starts on",
        description: "The first day of the week in calendars and date pickers.",
        values: [0, 1],
        labels: { 0: "Sunday", 1: "Monday" },
        stock: 0,
        elements: ["Calendar", "DatePicker"],
      },
    },
  },
} as const satisfies Readonly<Record<string, ComponentDefaults>>

export type DefaultsComponent = keyof typeof componentDefaults

/** A value of every configurable default, by component and prop. */
export type ProjectDefaults = {
  [Component in DefaultsComponent]: {
    -readonly [
      Prop in keyof (typeof componentDefaults)[Component]["props"]
    ]: (typeof componentDefaults)[Component]["props"][Prop] extends {
      values: readonly (infer Value)[]
    }
      ? Value
      : number
  }
}

/** Every default at the value the components ship with. */
export function stockDefaults(): ProjectDefaults {
  const out: Record<string, Record<string, string | number>> = {}
  for (const [component, entry] of Object.entries(componentDefaults)) {
    out[component] = {}
    for (const [prop, spec] of Object.entries(entry.props)) {
      ;(out[component] as Record<string, string | number>)[prop] = spec.stock
    }
  }
  return out as ProjectDefaults
}
