import { db, isFirebaseConfigured } from "@/services/firebase"
import {
  EventInput,
  EventItem,
  ExpenseInput,
  ExpenseItem,
} from "@/types/planner"
import AsyncStorage from "@react-native-async-storage/async-storage"
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore"

const eventsStorageKey = (uid: string) => `eventwise_events_${uid}`
const expensesStorageKey = (uid: string) => `eventwise_expenses_${uid}`

const eventSubscribers = new Map<string, Set<(items: EventItem[]) => void>>()
const expenseSubscribers = new Map<string, Set<(items: ExpenseItem[]) => void>>()

const sortEvents = (items: EventItem[]) =>
  [...items].sort((a, b) => a.date.localeCompare(b.date))

const sortExpenses = (items: ExpenseItem[]) =>
  [...items].sort((a, b) => b.createdAt - a.createdAt)

const readLocalList = async <T>(key: string): Promise<T[]> => {
  const raw = await AsyncStorage.getItem(key)
  if (!raw) return []
  try {
    return JSON.parse(raw) as T[]
  } catch {
    return []
  }
}

const notifyLocalEvents = (uid: string, items: EventItem[]) => {
  const sorted = sortEvents(items)
  eventSubscribers.get(uid)?.forEach((cb) => cb(sorted))
}

const notifyLocalExpenses = (uid: string, items: ExpenseItem[]) => {
  const sorted = sortExpenses(items)
  expenseSubscribers.get(uid)?.forEach((cb) => cb(sorted))
}

export const subscribeUserEvents = (
  uid: string,
  onData: (items: EventItem[]) => void,
  onError?: (err: Error) => void
): (() => void) => {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, "events"), where("userId", "==", uid))
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<EventItem, "id">),
        }))
        onData(sortEvents(list))
      },
      (err) => onError?.(err)
    )
  }

  if (!eventSubscribers.has(uid)) {
    eventSubscribers.set(uid, new Set())
  }
  eventSubscribers.get(uid)?.add(onData)

  readLocalList<EventItem>(eventsStorageKey(uid))
    .then((items) => onData(sortEvents(items)))
    .catch((err) => onError?.(err as Error))

  return () => {
    eventSubscribers.get(uid)?.delete(onData)
  }
}

export const subscribeUserExpenses = (
  uid: string,
  onData: (items: ExpenseItem[]) => void,
  onError?: (err: Error) => void
): (() => void) => {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, "expenses"), where("userId", "==", uid))
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ExpenseItem, "id">),
        }))
        onData(sortExpenses(list))
      },
      (err) => onError?.(err)
    )
  }

  if (!expenseSubscribers.has(uid)) {
    expenseSubscribers.set(uid, new Set())
  }
  expenseSubscribers.get(uid)?.add(onData)

  readLocalList<ExpenseItem>(expensesStorageKey(uid))
    .then((items) => onData(sortExpenses(items)))
    .catch((err) => onError?.(err as Error))

  return () => {
    expenseSubscribers.get(uid)?.delete(onData)
  }
}

export const createEventRecord = async (
  uid: string,
  input: EventInput,
  notificationId?: string | null
): Promise<EventItem> => {
  const now = Date.now()
  const payload: Omit<EventItem, "id"> = {
    userId: uid,
    title: input.title.trim(),
    category: input.category,
    date: input.date,
    venue: input.venue.trim(),
    budget: Number(input.budget) || 0,
    notes: input.notes.trim(),
    status: input.status || "upcoming",
    reminderEnabled: Boolean(input.reminderEnabled),
    notificationId: notificationId || null,
    createdAt: now,
    updatedAt: now,
  }

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, "events"), payload)
    return { id: ref.id, ...payload }
  }

  const existing = await readLocalList<EventItem>(eventsStorageKey(uid))
  const created: EventItem = { id: `evt_${now}`, ...payload }
  const next = [...existing, created]
  await AsyncStorage.setItem(eventsStorageKey(uid), JSON.stringify(next))
  notifyLocalEvents(uid, next)
  return created
}

export const updateEventRecord = async (
  uid: string,
  eventId: string,
  patch: Partial<EventInput> & { notificationId?: string | null }
): Promise<void> => {
  const updates: Record<string, unknown> = { updatedAt: Date.now() }
  if (patch.title !== undefined) updates.title = patch.title.trim()
  if (patch.category !== undefined) updates.category = patch.category
  if (patch.date !== undefined) updates.date = patch.date
  if (patch.venue !== undefined) updates.venue = patch.venue.trim()
  if (patch.budget !== undefined) updates.budget = Number(patch.budget) || 0
  if (patch.notes !== undefined) updates.notes = patch.notes.trim()
  if (patch.status !== undefined) updates.status = patch.status
  if (patch.reminderEnabled !== undefined) {
    updates.reminderEnabled = patch.reminderEnabled
  }
  if (patch.notificationId !== undefined) {
    updates.notificationId = patch.notificationId
  }

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, "events", eventId), updates)
    return
  }

  const existing = await readLocalList<EventItem>(eventsStorageKey(uid))
  const next = existing.map((item) =>
    item.id === eventId ? { ...item, ...updates } : item
  )
  await AsyncStorage.setItem(eventsStorageKey(uid), JSON.stringify(next))
  notifyLocalEvents(uid, next)
}

export const deleteEventRecord = async (
  uid: string,
  eventId: string
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, "events", eventId))
    return
  }

  const events = await readLocalList<EventItem>(eventsStorageKey(uid))
  const nextEvents = events.filter((e) => e.id !== eventId)
  await AsyncStorage.setItem(eventsStorageKey(uid), JSON.stringify(nextEvents))
  notifyLocalEvents(uid, nextEvents)

  const expenses = await readLocalList<ExpenseItem>(expensesStorageKey(uid))
  const nextExpenses = expenses.filter((ex) => ex.eventId !== eventId)
  await AsyncStorage.setItem(
    expensesStorageKey(uid),
    JSON.stringify(nextExpenses)
  )
  notifyLocalExpenses(uid, nextExpenses)
}

export const createExpenseRecord = async (
  uid: string,
  input: ExpenseInput
): Promise<ExpenseItem> => {
  const now = Date.now()
  const payload: Omit<ExpenseItem, "id"> = {
    userId: uid,
    eventId: input.eventId,
    title: input.title.trim(),
    amount: Number(input.amount) || 0,
    category: input.category,
    date: input.date,
    notes: input.notes.trim(),
    receiptUri: input.receiptUri || null,
    createdAt: now,
    updatedAt: now,
  }

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, "expenses"), payload)
    return { id: ref.id, ...payload }
  }

  const existing = await readLocalList<ExpenseItem>(expensesStorageKey(uid))
  const created: ExpenseItem = { id: `exp_${now}`, ...payload }
  const next = [...existing, created]
  await AsyncStorage.setItem(expensesStorageKey(uid), JSON.stringify(next))
  notifyLocalExpenses(uid, next)
  return created
}

export const updateExpenseRecord = async (
  uid: string,
  expenseId: string,
  patch: Partial<ExpenseInput>
): Promise<void> => {
  const updates: Record<string, unknown> = { updatedAt: Date.now() }
  if (patch.eventId !== undefined) updates.eventId = patch.eventId
  if (patch.title !== undefined) updates.title = patch.title.trim()
  if (patch.amount !== undefined) updates.amount = Number(patch.amount) || 0
  if (patch.category !== undefined) updates.category = patch.category
  if (patch.date !== undefined) updates.date = patch.date
  if (patch.notes !== undefined) updates.notes = patch.notes.trim()
  if (patch.receiptUri !== undefined) updates.receiptUri = patch.receiptUri

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, "expenses", expenseId), updates)
    return
  }

  const existing = await readLocalList<ExpenseItem>(expensesStorageKey(uid))
  const next = existing.map((item) =>
    item.id === expenseId ? { ...item, ...updates } : item
  )
  await AsyncStorage.setItem(expensesStorageKey(uid), JSON.stringify(next))
  notifyLocalExpenses(uid, next)
}

export const deleteExpenseRecord = async (
  uid: string,
  expenseId: string
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, "expenses", expenseId))
    return
  }

  const existing = await readLocalList<ExpenseItem>(expensesStorageKey(uid))
  const next = existing.filter((item) => item.id !== expenseId)
  await AsyncStorage.setItem(expensesStorageKey(uid), JSON.stringify(next))
  notifyLocalExpenses(uid, next)
}

export const clearCompletedEventsRecords = async (
  uid: string,
  completedIds: string[]
): Promise<void> => {
  if (completedIds.length === 0) return

  if (isFirebaseConfigured && db) {
    const firestore = db
    const batch = writeBatch(firestore)
    completedIds.forEach((id) => {
      batch.delete(doc(firestore, "events", id))
    })
    await batch.commit()
    return
  }

  const completedSet = new Set(completedIds)
  const events = await readLocalList<EventItem>(eventsStorageKey(uid))
  const nextEvents = events.filter((e) => !completedSet.has(e.id))
  await AsyncStorage.setItem(eventsStorageKey(uid), JSON.stringify(nextEvents))
  notifyLocalEvents(uid, nextEvents)

  const expenses = await readLocalList<ExpenseItem>(expensesStorageKey(uid))
  const nextExpenses = expenses.filter((ex) => !completedSet.has(ex.eventId))
  await AsyncStorage.setItem(
    expensesStorageKey(uid),
    JSON.stringify(nextExpenses)
  )
  notifyLocalExpenses(uid, nextExpenses)
}
