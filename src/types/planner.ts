export type EventCategory =
  | "Birthday"
  | "Wedding"
  | "Trip"
  | "Meetup"
  | "Workshop"
  | "Other"

export type EventStatus = "upcoming" | "completed"

export type ExpenseCategory =
  | "Venue"
  | "Catering"
  | "Decor"
  | "Travel"
  | "Entertainment"
  | "Other"

export type CurrencyCode = "LKR" | "USD" | "EUR" | "GBP"

export interface EventItem {
  id: string
  userId: string
  title: string
  category: EventCategory
  date: string
  venue: string
  budget: number
  notes: string
  status: EventStatus
  reminderEnabled: boolean
  notificationId?: string | null
  createdAt: number
  updatedAt: number
}

export interface ExpenseItem {
  id: string
  userId: string
  eventId: string
  title: string
  amount: number
  category: ExpenseCategory
  date: string
  notes: string
  receiptUri?: string | null
  createdAt: number
  updatedAt: number
}

export interface EventInput {
  title: string
  category: EventCategory
  date: string
  venue: string
  budget: number
  notes: string
  status?: EventStatus
  reminderEnabled?: boolean
}

export interface ExpenseInput {
  eventId: string
  title: string
  amount: number
  category: ExpenseCategory
  date: string
  notes: string
  receiptUri?: string | null
}

export interface UserSession {
  uid: string
  email: string
  displayName: string
  photoURL?: string | null
  isLocal?: boolean
}
