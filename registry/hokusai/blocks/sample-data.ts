export interface Person {
  id: string
  name: string
  email: string
  role: "Owner" | "Admin" | "Editor" | "Viewer"
  title: string
  lastActive: string
}

/**
 * The sample content for the Hokusai blocks is Tidewater Press, a small print studio: realistic
 * names, numbers and dates, so a block reads like a product, not a mock. Replace it with your own
 * data; the blocks only need the shapes in this file.
 */
export const people: Person[] = [
  {
    id: "mika",
    name: "Mika Tanaka",
    email: "mika@tidewater.press",
    role: "Owner",
    title: "Studio lead",
    lastActive: "Active now",
  },
  {
    id: "ren",
    name: "Ren Okada",
    email: "ren@tidewater.press",
    role: "Admin",
    title: "Production manager",
    lastActive: "12 min ago",
  },
  {
    id: "ana",
    name: "Ana Ferreira",
    email: "ana@tidewater.press",
    role: "Editor",
    title: "Prepress",
    lastActive: "1 hr ago",
  },
  {
    id: "sol",
    name: "Sol Bianchi",
    email: "sol@tidewater.press",
    role: "Editor",
    title: "Press operator",
    lastActive: "Yesterday",
  },
  {
    id: "jun",
    name: "Jun Mori",
    email: "jun@tidewater.press",
    role: "Viewer",
    title: "Account manager",
    lastActive: "3 days ago",
  },
  {
    id: "lena",
    name: "Lena Park",
    email: "lena@tidewater.press",
    role: "Viewer",
    title: "Finishing",
    lastActive: "Last week",
  },
]

export const me = people[0]!

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export type RunStatus = "Scheduled" | "Proofing" | "On press" | "Finishing" | "Shipped" | "Delayed"

export interface Run {
  id: string
  name: string
  client: string
  status: RunStatus
  copies: number
  stock: string
  /** The due date as shown, such as "Dec 9". */
  due: string
  /** The same date in ISO form, for sorting and filtering. */
  dueOn: string
  value: number
  owner: string
}

export const runs: Run[] = [
  {
    id: "RUN-1042",
    name: "Autumn catalogue",
    client: "Kamakura Bindery",
    status: "On press",
    copies: 2400,
    stock: "Munken Pure 120gsm",
    due: "Dec 9",
    dueOn: "2026-12-09",
    value: 18420,
    owner: "ren",
  },
  {
    id: "RUN-1041",
    name: "Coastal atlas",
    client: "Kanagawa Freight",
    status: "Proofing",
    copies: 800,
    stock: "Arctic Volume 150gsm",
    due: "Dec 12",
    dueOn: "2026-12-12",
    value: 26900,
    owner: "ana",
  },
  {
    id: "RUN-1039",
    name: "Winter postcards",
    client: "Hokuto Offset",
    status: "Finishing",
    copies: 5000,
    stock: "Colorplan 350gsm",
    due: "Dec 6",
    dueOn: "2026-12-06",
    value: 4150,
    owner: "sol",
  },
  {
    id: "RUN-1038",
    name: "Annual report 2026",
    client: "Seto Ceramics",
    status: "Delayed",
    copies: 1200,
    stock: "Munken Lynx 130gsm",
    due: "Dec 4",
    dueOn: "2026-12-04",
    value: 15780,
    owner: "ren",
  },
  {
    id: "RUN-1036",
    name: "Harbour café menus",
    client: "Harbour Café",
    status: "Shipped",
    copies: 300,
    stock: "Colorplan 270gsm",
    due: "Nov 28",
    dueOn: "2026-11-28",
    value: 1260,
    owner: "sol",
  },
  {
    id: "RUN-1035",
    name: "Spring lookbook",
    client: "Mori Atelier",
    status: "Scheduled",
    copies: 1500,
    stock: "Arctic Volume 130gsm",
    due: "Jan 14",
    dueOn: "2027-01-14",
    value: 12300,
    owner: "ana",
  },
  {
    id: "RUN-1033",
    name: "Gallery invitations",
    client: "Kiyomizu Gallery",
    status: "Shipped",
    copies: 650,
    stock: "Colorplan 540gsm",
    due: "Nov 21",
    dueOn: "2026-11-21",
    value: 2890,
    owner: "mika",
  },
  {
    id: "RUN-1031",
    name: "Field guide reprint",
    client: "Kanagawa Freight",
    status: "Scheduled",
    copies: 3000,
    stock: "Munken Print 100gsm",
    due: "Jan 20",
    dueOn: "2027-01-20",
    value: 21450,
    owner: "ren",
  },
  {
    id: "RUN-1030",
    name: "Tea packaging sleeves",
    client: "Uji Tea House",
    status: "Proofing",
    copies: 8000,
    stock: "GF Smith Extract 300gsm",
    due: "Dec 18",
    dueOn: "2026-12-18",
    value: 9640,
    owner: "ana",
  },
  {
    id: "RUN-1028",
    name: "Poetry chapbook",
    client: "Lantern Books",
    status: "Shipped",
    copies: 400,
    stock: "Munken Pure 100gsm",
    due: "Nov 14",
    dueOn: "2026-11-14",
    value: 2240,
    owner: "mika",
  },
]

export const statusVariant: Record<
  RunStatus,
  "secondary" | "outline" | "success" | "warning" | "destructive" | "default"
> = {
  Scheduled: "outline",
  Proofing: "secondary",
  "On press": "default",
  Finishing: "secondary",
  Shipped: "success",
  Delayed: "destructive",
}

export const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value)

export const count = (value: number) => new Intl.NumberFormat("en-US").format(value)

export function personNamed(id: string): Person {
  return people.find((person) => person.id === id) ?? me
}
