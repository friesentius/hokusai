"use client"

import * as React from "react"
import { GripVerticalIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type Messages = {
  /** Read by a screen reader on every handle, as its description. */
  instructions: string
  pickedUp: (label: string, position: number, count: number) => string
  moved: (label: string, position: number, count: number) => string
  dropped: (label: string, position: number, count: number) => string
  cancelled: (label: string, position: number, count: number) => string
}

const defaultMessages: Messages = {
  instructions:
    "Press Space or Enter to pick it up. Use the up and down arrow keys to move it, Space or Enter to drop it, or Escape to cancel.",
  pickedUp: (label, position, count) => `Picked up ${label}, position ${position} of ${count}.`,
  moved: (label, position, count) => `${label} moved to position ${position} of ${count}.`,
  dropped: (label, position, count) => `Dropped ${label} at position ${position} of ${count}.`,
  cancelled: (label, position, count) =>
    `Move cancelled. ${label} is back at position ${position} of ${count}.`,
}

type Drag = {
  value: string
  mode: "keyboard" | "pointer"
  /** The order while moving, committed on drop. */
  order: string[]
  /** The order before the move, restored on Escape: the list's `value` the move is based on. */
  from: string[]
}

function sameOrder(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((each, at) => each === b[at])
}

/**
 * Carries a move onto an order the parent changed while the item was held. The others take
 * their new order, and the held item stays beside the neighbour it was moved next to; one
 * not yet moved keeps its own place. Null when the held item itself is gone.
 */
function reconcile(drag: Drag, value: string[]): Drag | null {
  if (!value.includes(drag.value)) return null
  const from = [...value]
  if (sameOrder(drag.order, drag.from)) return { ...drag, order: from, from }
  const order = value.filter((each) => each !== drag.value)
  const at = drag.order.indexOf(drag.value)
  const before = drag.order.slice(0, at).findLast((each) => order.includes(each))
  const after = drag.order.slice(at + 1).find((each) => order.includes(each))
  const index =
    before !== undefined
      ? order.indexOf(before) + 1
      : after !== undefined
        ? order.indexOf(after)
        : 0
  order.splice(index, 0, drag.value)
  return { ...drag, order, from }
}

type SortableListContextValue = {
  drag: Drag | null
  disabled: boolean
  instructionsId: string
  labels: React.RefObject<Map<string, string>>
  items: React.RefObject<Map<string, HTMLElement>>
  pickUp: (value: string, mode: Drag["mode"]) => void
  moveTo: (index: number) => void
  moveBy: (step: number) => void
  drop: () => void
  cancel: () => void
  /** Takes hold of an item under the pointer, `grab` pixels below its top edge. */
  grab: (value: string, pointerId: number, clientY: number, grab: number) => void
}

const SortableListContext = React.createContext<SortableListContextValue | null>(null)

function useSortableList(part: string): SortableListContextValue {
  const context = React.useContext(SortableListContext)
  if (!context) throw new Error(`${part} must be inside a SortableList.`)
  return context
}

/** Where a child SortableItem sits in an order, by its `value`. */
function placeOf(node: React.ReactNode, order: string[]): number {
  return React.isValidElement<{ value?: string }>(node) ? order.indexOf(node.props.value ?? "") : -1
}

/** Whether motion is reduced for this element, by the OS or a `data-motion="reduced"` subtree. */
function motionReduced(element: Element): boolean {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true ||
    element.closest('[data-motion="reduced"]') !== null
  )
}

/** The translate an item is part-way through, so a move mid-glide starts from where it is. */
function currentOffset(element: HTMLElement): number {
  const [, y = "0"] = getComputedStyle(element).translate.split(" ")
  return Number.parseFloat(y) || 0
}

type GlideProps = {
  list: React.RefObject<HTMLUListElement | null>
  active: string | null
  children: React.ReactNode
}

/**
 * Items glide to their new places when the order changes (FLIP): each starts
 * translated back to where it was and transitions to nothing, at the base
 * duration. The item under the pointer is left alone, since it follows the
 * pointer instead. Reduced motion re-orders at once.
 */
class Glide extends React.Component<GlideProps> {
  override getSnapshotBeforeUpdate(): Map<Element, number> | null {
    const list = this.props.list.current
    if (!list || motionReduced(list)) return null
    return new Map(
      Array.from(list.children, (item) => [
        item,
        (item as HTMLElement).offsetTop + currentOffset(item as HTMLElement),
      ]),
    )
  }

  override componentDidUpdate(
    _props: GlideProps,
    _state: unknown,
    tops: Map<Element, number> | null,
  ) {
    const list = this.props.list.current
    if (!list) return
    if (!tops) {
      // Reduced motion: no glide, so an item let go under the pointer drops straight into place.
      for (const item of list.children) {
        const element = item as HTMLElement
        if (element.dataset.dragging !== "pointer") element.style.translate = ""
      }
      return
    }
    const moves = Array.from(list.children).flatMap((item) => {
      const element = item as HTMLElement
      if (element.dataset.value === this.props.active && element.dataset.dragging === "pointer")
        return []
      const before = tops.get(item)
      if (before === undefined) return []
      const delta = before - element.offsetTop
      if (Math.abs(delta) >= 0.5) return [[element, delta] as const]
      // Too close to glide, as an item let go right over its place is: it just settles.
      element.style.translate = ""
      return []
    })
    for (const [element, delta] of moves) {
      element.style.transition = "none"
      element.style.translate = `0 ${delta}px`
    }
    void list.offsetHeight
    for (const [element] of moves) {
      element.style.transition = ""
      element.style.translate = ""
    }
  }

  override render() {
    return this.props.children
  }
}

type SortableListProps = Omit<React.ComponentProps<"ul">, "className" | "onChange"> & {
  className?: string
  /** The items' values, in order. Render one SortableItem per value, as direct children. */
  value: string[]
  /**
   * Called with the new order once a move is dropped: `value` as it is then, with the moved
   * item in its new place. A change to `value` while an item is held carries the move over.
   */
  onValueChange: (value: string[]) => void
  disabled?: boolean
  /** Words for the announcements and instructions, for another language. */
  messages?: Partial<Messages>
}

/**
 * A list people put in their own order: a print queue, a playlist, the
 * columns of a table. Each SortableItem has a SortableHandle: drag it with a
 * pointer, or focus it and press Space or Enter to pick the item up, the
 * arrow keys (Home and End) to move it and Space or Enter to drop it; Escape
 * puts it back. Every step is announced to screen readers. The other items
 * glide out of the way at the base duration; reduced motion moves them at
 * once. Name the list with `aria-label`.
 */
function SortableList({
  className,
  value,
  onValueChange,
  disabled = false,
  messages: messageOverrides,
  children,
  ...props
}: SortableListProps) {
  const messages = React.useMemo(
    () => ({ ...defaultMessages, ...messageOverrides }),
    [messageOverrides],
  )
  const [drag, setDrag] = React.useState<Drag | null>(null)
  // The parent changed the order while an item is held: carry the move onto it before this
  // render shows, so a drop keeps what was added and leaves out what was removed.
  if (drag && !sameOrder(drag.from, value)) setDrag(reconcile(drag, value))
  const [announcement, setAnnouncement] = React.useState("")
  const list = React.useRef<HTMLUListElement>(null)
  const labels = React.useRef(new Map<string, string>())
  const items = React.useRef(new Map<string, HTMLElement>())
  const pointer = React.useRef<{ id: number; clientY: number; grab: number } | null>(null)
  const instructionsId = React.useId()

  const labelOf = (item: string) => labels.current.get(item) ?? item

  const announce = (kind: Exclude<keyof Messages, "instructions">, item: string, order: string[]) =>
    setAnnouncement(messages[kind](labelOf(item), order.indexOf(item) + 1, order.length))

  const pickUp = (item: string, mode: Drag["mode"]) => {
    if (disabled) return
    setDrag({ value: item, mode, order: [...value], from: [...value] })
    announce("pickedUp", item, value)
  }

  const moveTo = (index: number) => {
    const current = drag
    if (!current) return
    const order = current.order.filter((each) => each !== current.value)
    const target = Math.max(0, Math.min(order.length, index))
    order.splice(target, 0, current.value)
    if (order.every((each, at) => each === current.order[at])) return
    setDrag({ ...current, order })
    if (current.mode === "keyboard") announce("moved", current.value, order)
  }

  const moveBy = (step: number) => {
    const current = drag
    if (current) moveTo(current.order.indexOf(current.value) + step)
  }

  const drop = () => {
    const current = drag
    if (!current) return
    setDrag(null)
    pointer.current = null
    announce("dropped", current.value, current.order)
    if (!sameOrder(current.order, value)) onValueChange(current.order)
  }

  const cancel = () => {
    const current = drag
    if (!current) return
    setDrag(null)
    pointer.current = null
    announce("cancelled", current.value, current.from)
  }

  /** Moves the item under the pointer to follow it, and re-orders past each neighbour's middle. */
  const follow = () => {
    const current = drag
    const grab = pointer.current
    const host = list.current
    if (!current || !grab || !host) return
    const element = items.current.get(current.value)
    if (!element) return
    // The item's top in the list's own coordinates, which offsetTop is measured in. It is
    // drawn within the list however far or fast the pointer goes, but ordered by where the
    // pointer really is, so a flick past either end still takes it to that end.
    const top = grab.clientY - host.getBoundingClientRect().top - host.clientTop - grab.grab
    const shown = Math.max(0, Math.min(host.clientHeight - element.offsetHeight, top))
    element.style.translate = `0 ${shown - element.offsetTop}px`
    const middle = top + element.offsetHeight / 2
    const others = current.order.filter((each) => each !== current.value)
    const index = others.filter((each) => {
      const other = items.current.get(each)
      return other ? other.offsetTop + other.offsetHeight / 2 < middle : false
    }).length
    moveTo(index)
  }

  // Keep the moved item under the pointer once React has put it in its new place.
  React.useLayoutEffect(() => {
    if (drag?.mode === "pointer") follow()
  })

  // The latest handlers, for the document listeners below, which outlive a render.
  const latest = React.useRef({ follow, drop, cancel })
  React.useLayoutEffect(() => {
    latest.current = { follow, drop, cancel }
  })

  // A pointer drag listens on the document, not the handle: moving the item re-inserts it,
  // which drops pointer capture, and a fast pointer then leaves the handle behind.
  const pointerDrag = drag?.mode === "pointer"
  React.useEffect(() => {
    if (!pointerDrag) return
    const mine = (event: PointerEvent) => event.pointerId === pointer.current?.id
    const onMove = (event: PointerEvent) => {
      if (!mine(event) || !pointer.current) return
      pointer.current.clientY = event.clientY
      latest.current.follow()
    }
    const onUp = (event: PointerEvent) => {
      // It glides from under the pointer into its place as the list settles.
      if (mine(event)) latest.current.drop()
    }
    const onCancel = (event: PointerEvent) => {
      if (mine(event)) latest.current.cancel()
    }
    document.addEventListener("pointermove", onMove)
    document.addEventListener("pointerup", onUp)
    document.addEventListener("pointercancel", onCancel)
    return () => {
      document.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerup", onUp)
      document.removeEventListener("pointercancel", onCancel)
    }
  }, [pointerDrag])

  const order = drag?.order ?? value
  const ordered = React.Children.toArray(children).toSorted(
    (a, b) => placeOf(a, order) - placeOf(b, order),
  )

  const context: SortableListContextValue = {
    drag,
    disabled,
    instructionsId,
    labels,
    items,
    pickUp,
    moveTo,
    moveBy,
    drop,
    cancel,
    grab: (item, pointerId, clientY, offset) => {
      pointer.current = { id: pointerId, clientY, grab: offset }
      pickUp(item, "pointer")
    },
  }

  return (
    <SortableListContext value={context}>
      <Glide list={list} active={drag?.value ?? null}>
        <ul
          ref={list}
          data-slot="sortable-list"
          data-dragging={drag ? drag.mode : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn("relative flex flex-col gap-2", className)}
          {...props}
        >
          {ordered}
        </ul>
      </Glide>
      <span id={instructionsId} hidden>
        {messages.instructions}
      </span>
      <span aria-live="assertive" aria-atomic className="sr-only">
        {announcement}
      </span>
    </SortableListContext>
  )
}

type SortableItemProps = Omit<React.ComponentProps<"li">, "className" | "value"> & {
  className?: string
  /** This item's value in the list's `value`. */
  value: string
  /** What the item is called in announcements and on its handle: "Autumn catalogue". */
  label?: string
  disabled?: boolean
}

const SortableItemContext = React.createContext<{
  value: string
  label: string
  disabled: boolean
} | null>(null)

/**
 * One row of a SortableList, a bordered card-coloured surface. While moved
 * it lifts on the overlay elevation above the rest; let go, it glides into its
 * place.
 */
function SortableItem({
  className,
  value,
  label,
  disabled = false,
  style,
  ...props
}: SortableItemProps) {
  const listContext = useSortableList("SortableItem")
  const { labels, items } = listContext
  const name = label ?? value
  React.useEffect(() => {
    labels.current.set(value, name)
  }, [labels, value, name])
  const ref = React.useCallback(
    (element: HTMLLIElement | null) => {
      if (element) items.current.set(value, element)
      else items.current.delete(value)
    },
    [items, value],
  )
  const moving = listContext.drag?.value === value ? listContext.drag.mode : undefined
  const item = React.useMemo(
    () => ({ value, label: name, disabled: disabled || listContext.disabled }),
    [value, name, disabled, listContext.disabled],
  )
  return (
    <SortableItemContext value={item}>
      <li
        ref={ref}
        data-slot="sortable-item"
        data-value={value}
        data-dragging={moving}
        data-disabled={item.disabled ? "" : undefined}
        className={cn(
          "relative flex min-w-0 items-center gap-3 rounded-sortable-item border bg-card px-3 py-2.5 text-sm text-card-foreground",
          // Neighbours glide aside at the base duration; reduced motion moves them at once.
          "transition-[translate,box-shadow,border-color] duration-base ease-standard in-data-[motion=reduced]:transition-[box-shadow,border-color] motion-reduce:transition-[box-shadow,border-color]",
          "data-dragging:z-10 data-dragging:border-control data-dragging:shadow-overlay",
          "data-[dragging=pointer]:transition-[box-shadow,border-color]",
          "data-disabled:opacity-60",
          className,
        )}
        style={style}
        {...props}
      />
    </SortableItemContext>
  )
}

type SortableHandleProps = Omit<React.ComponentProps<"button">, "className"> & {
  className?: string
}

/**
 * The grip that moves its item, by pointer or keyboard. It is a button named
 * "Move" and the item's label, described by the keyboard instructions. Pass
 * children to replace the grip icon.
 */
function SortableHandle({
  className,
  children,
  onKeyDown,
  onPointerDown,
  onBlur,
  ...props
}: SortableHandleProps) {
  const listContext = useSortableList("SortableHandle")
  const item = React.useContext(SortableItemContext)
  if (!item) throw new Error("SortableHandle must be inside a SortableItem.")
  const own = React.useRef<HTMLButtonElement>(null)
  const moving = listContext.drag?.value === item.value

  // Moving an item re-orders the DOM, which can take focus off its handle: give it back.
  React.useLayoutEffect(() => {
    if (moving && listContext.drag?.mode === "keyboard" && document.activeElement !== own.current)
      own.current?.focus({ preventScroll: true })
  })

  return (
    <button
      ref={own}
      type="button"
      data-slot="sortable-handle"
      aria-label={`Move ${item.label}`}
      aria-describedby={listContext.instructionsId}
      aria-pressed={moving}
      disabled={item.disabled}
      className={cn(
        "-ms-1 flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-sortable-handle text-muted-foreground outline-none",
        "focus-ring transition-[color,background-color] duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
        "in-data-[dragging=pointer]:cursor-grabbing aria-pressed:bg-accent aria-pressed:text-accent-foreground",
        "disabled:cursor-not-allowed disabled:hover:bg-transparent",
        "[&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || item.disabled) return
        const drag = listContext.drag
        if (!drag) {
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault()
            listContext.pickUp(item.value, "keyboard")
          }
          return
        }
        if (drag.value !== item.value) return
        const moves: Record<string, () => void> = {
          ArrowUp: () => listContext.moveBy(-1),
          ArrowDown: () => listContext.moveBy(1),
          Home: () => listContext.moveTo(0),
          End: () => listContext.moveTo(drag.order.length),
          " ": listContext.drop,
          Enter: listContext.drop,
          Escape: listContext.cancel,
        }
        const action = moves[event.key]
        if (!action) return
        event.preventDefault()
        action()
      }}
      onBlur={(event) => {
        onBlur?.(event)
        // Leaving a picked-up item by Tab drops it where it is.
        if (listContext.drag?.mode === "keyboard" && moving && event.relatedTarget)
          listContext.drop()
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.defaultPrevented || item.disabled || event.button !== 0) return
        const element = listContext.items.current.get(item.value)
        if (!element) return
        event.preventDefault()
        listContext.grab(
          item.value,
          event.pointerId,
          event.clientY,
          event.clientY - element.getBoundingClientRect().top,
        )
      }}
      {...props}
    >
      {children ?? <GripVerticalIcon aria-hidden />}
    </button>
  )
}

export {
  SortableHandle,
  SortableItem,
  SortableList,
  type SortableHandleProps,
  type SortableItemProps,
  type SortableListProps,
}
