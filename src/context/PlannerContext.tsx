import { useAuth } from "@/context/AuthContext"
import {
  cancelScheduledReminder,
  scheduleEventReminder,
} from "@/services/notification.service"
import {
  clearCompletedEventsRecords,
  createEventRecord,
  createExpenseRecord,
  deleteEventRecord,
  deleteExpenseRecord,
  subscribeUserEvents,
  subscribeUserExpenses,
  updateEventRecord,
  updateExpenseRecord,
} from "@/services/planner.service"
import {
  EventInput,
  EventItem,
  ExpenseInput,
  ExpenseItem,
} from "@/types/planner"
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

interface PlannerContextValue {
  events: EventItem[]
  expenses: ExpenseItem[]
  loading: boolean
  error: string | null
  spentByEvent: Record<string, number>
  addEvent: (input: EventInput) => Promise<EventItem | null>
  editEvent: (
    eventId: string,
    patch: Partial<EventInput>,
    current?: EventItem
  ) => Promise<void>
  removeEvent: (event: EventItem) => Promise<void>
  addExpense: (input: ExpenseInput) => Promise<ExpenseItem | null>
  editExpense: (
    expenseId: string,
    patch: Partial<ExpenseInput>
  ) => Promise<void>
  removeExpense: (expenseId: string) => Promise<void>
  clearCompletedEvents: () => Promise<number>
  clearError: () => void
}

const PlannerContext = createContext<PlannerContextValue>({
  events: [],
  expenses: [],
  loading: false,
  error: null,
  spentByEvent: {},
  addEvent: async () => null,
  editEvent: async () => {},
  removeEvent: async () => {},
  addExpense: async () => null,
  editExpense: async () => {},
  removeExpense: async () => {},
  clearCompletedEvents: async () => 0,
  clearError: () => {},
})

export const PlannerProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth()
  const [events, setEvents] = useState<EventItem[]>([])
  const [expenses, setExpenses] = useState<ExpenseItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.uid) {
      setEvents([])
      setExpenses([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    let eventsLoaded = false
    let expensesLoaded = false

    const markLoaded = () => {
      if (eventsLoaded && expensesLoaded) {
        setLoading(false)
      }
    }

    const unsubEvents = subscribeUserEvents(
      user.uid,
      (list) => {
        setEvents(list)
        eventsLoaded = true
        markLoaded()
      },
      (err) => {
        setError(err.message || "Failed to load events.")
        setLoading(false)
      }
    )

    const unsubExpenses = subscribeUserExpenses(
      user.uid,
      (list) => {
        setExpenses(list)
        expensesLoaded = true
        markLoaded()
      },
      (err) => {
        setError(err.message || "Failed to load expenses.")
        setLoading(false)
      }
    )

    return () => {
      unsubEvents()
      unsubExpenses()
    }
  }, [user?.uid])

  const spentByEvent = useMemo(() => {
    const totals: Record<string, number> = {}
    for (const item of expenses) {
      totals[item.eventId] = (totals[item.eventId] || 0) + item.amount
    }
    return totals
  }, [expenses])

  const addEvent = useCallback(
    async (input: EventInput) => {
      if (!user?.uid) return null
      setError(null)
      let notificationId: string | null = null
      if (input.reminderEnabled && input.status !== "completed") {
        notificationId = await scheduleEventReminder(input.title, input.date)
      }
      return createEventRecord(user.uid, input, notificationId)
    },
    [user?.uid]
  )

  const editEvent = useCallback(
    async (
      eventId: string,
      patch: Partial<EventInput>,
      current?: EventItem
    ) => {
      if (!user?.uid) return
      setError(null)

      let notificationId = current?.notificationId ?? null
      const nextReminder =
        patch.reminderEnabled ?? current?.reminderEnabled ?? false
      const nextStatus = patch.status ?? current?.status ?? "upcoming"
      const nextTitle = patch.title ?? current?.title ?? ""
      const nextDate = patch.date ?? current?.date ?? ""

      if (current?.notificationId) {
        await cancelScheduledReminder(current.notificationId)
        notificationId = null
      }
      if (nextReminder && nextStatus !== "completed" && nextTitle && nextDate) {
        notificationId = await scheduleEventReminder(nextTitle, nextDate)
      }

      await updateEventRecord(user.uid, eventId, { ...patch, notificationId })
    },
    [user?.uid]
  )

  const removeEvent = useCallback(
    async (event: EventItem) => {
      if (!user?.uid) return
      setError(null)
      if (event.notificationId) {
        await cancelScheduledReminder(event.notificationId)
      }
      await deleteEventRecord(user.uid, event.id)
    },
    [user?.uid]
  )

  const addExpense = useCallback(
    async (input: ExpenseInput) => {
      if (!user?.uid) return null
      setError(null)
      return createExpenseRecord(user.uid, input)
    },
    [user?.uid]
  )

  const editExpense = useCallback(
    async (expenseId: string, patch: Partial<ExpenseInput>) => {
      if (!user?.uid) return
      setError(null)
      await updateExpenseRecord(user.uid, expenseId, patch)
    },
    [user?.uid]
  )

  const removeExpense = useCallback(
    async (expenseId: string) => {
      if (!user?.uid) return
      setError(null)
      await deleteExpenseRecord(user.uid, expenseId)
    },
    [user?.uid]
  )

  const clearCompletedEvents = useCallback(async () => {
    if (!user?.uid) return 0
    const completed = events.filter((e) => e.status === "completed")
    if (completed.length === 0) return 0
    await Promise.all(
      completed.map((e) => cancelScheduledReminder(e.notificationId))
    )
    await clearCompletedEventsRecords(
      user.uid,
      completed.map((e) => e.id)
    )
    return completed.length
  }, [user?.uid, events])

  const clearError = useCallback(() => setError(null), [])

  const value = useMemo(
    () => ({
      events,
      expenses,
      loading,
      error,
      spentByEvent,
      addEvent,
      editEvent,
      removeEvent,
      addExpense,
      editExpense,
      removeExpense,
      clearCompletedEvents,
      clearError,
    }),
    [
      events,
      expenses,
      loading,
      error,
      spentByEvent,
      addEvent,
      editEvent,
      removeEvent,
      addExpense,
      editExpense,
      removeExpense,
      clearCompletedEvents,
      clearError,
    ]
  )

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  )
}

export const usePlanner = () => useContext(PlannerContext)
