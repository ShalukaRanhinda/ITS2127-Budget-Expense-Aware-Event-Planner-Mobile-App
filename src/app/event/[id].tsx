import { BudgetProgressBar } from "@/components/BudgetProgressBar"
import { EventFormModal } from "@/components/EventFormModal"
import { ExpenseFormModal } from "@/components/ExpenseFormModal"
import { usePlanner } from "@/context/PlannerContext"
import { useTheme } from "@/context/ThemeContext"
import { ExpenseItem } from "@/types/planner"
import { formatMoney, getBudgetStatus } from "@/utils/currency"
import { formatCountdownLabel, formatShortDate } from "@/utils/date"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useCallback, useMemo, useState } from "react"
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  Share,
  Text,
  View,
} from "react-native"

const EventDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { isDark, currency } = useTheme()
  const {
    events,
    expenses,
    editEvent,
    addExpense,
    editExpense,
    removeExpense,
  } = usePlanner()

  const [eventModalOpen, setEventModalOpen] = useState(false)
  const [expenseModalOpen, setExpenseModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null)
  const [previewReceipt, setPreviewReceipt] = useState<string | null>(null)

  const event = useMemo(
    () => events.find((e) => e.id === id) || null,
    [events, id]
  )

  const eventExpenses = useMemo(
    () => expenses.filter((ex) => ex.eventId === id),
    [expenses, id]
  )

  const totalSpent = useMemo(
    () => eventExpenses.reduce((sum, ex) => sum + ex.amount, 0),
    [eventExpenses]
  )

  const handleShare = async () => {
    if (!event) return
    const remaining = event.budget - totalSpent
    const lines = eventExpenses.map(
      (ex) => `- ${ex.title} (${ex.category}): ${formatMoney(ex.amount, currency)}`
    )
    const msg = [
      `EventWise Budget Summary: ${event.title}`,
      `Date: ${formatShortDate(event.date)}`,
      event.venue ? `Venue: ${event.venue}` : "",
      `Planned Budget: ${formatMoney(event.budget, currency)}`,
      `Total Spent: ${formatMoney(totalSpent, currency)}`,
      `Remaining: ${formatMoney(remaining, currency)}`,
      "",
      "Expenses:",
      ...(lines.length > 0 ? lines : ["No expenses recorded yet."]),
    ]
      .filter(Boolean)
      .join("\n")

    try {
      await Share.share({ message: msg })
    } catch {}
  }

  const confirmDeleteExpense = useCallback(
    (item: ExpenseItem) => {
      Alert.alert("Delete Expense", `Remove "${item.title}"?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            removeExpense(item.id)
          },
        },
      ])
    },
    [removeExpense]
  )

  if (!event) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
        <Text className="text-base font-bold text-slate-800 dark:text-slate-200">
          Event not found
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-4 rounded-xl bg-teal-600 px-5 py-2.5"
        >
          <Text className="text-sm font-bold text-white">Go Back</Text>
        </Pressable>
      </View>
    )
  }

  const remaining = event.budget - totalSpent
  const status = getBudgetStatus(event.budget, totalSpent)

  return (
    <View className="flex-1 bg-slate-50 px-5 pt-3 dark:bg-slate-950">
      <View className="mb-4 flex-row items-center justify-between">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        >
          <MaterialIcons
            name="arrow-back"
            size={20}
            color={isDark ? "#E2E8F0" : "#0F172A"}
          />
        </Pressable>

        <View className="flex-row gap-2">
          <Pressable
            onPress={handleShare}
            className="h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <MaterialIcons
              name="share"
              size={18}
              color={isDark ? "#CBD5E1" : "#475569"}
            />
          </Pressable>
          <Pressable
            onPress={() => setEventModalOpen(true)}
            className="h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <MaterialIcons
              name="edit"
              size={18}
              color={isDark ? "#CBD5E1" : "#475569"}
            />
          </Pressable>
        </View>
      </View>

      <View className="mb-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <View className="mb-1 flex-row items-center justify-between">
          <View className="rounded-md bg-teal-50 px-2.5 py-0.5 dark:bg-teal-950/60">
            <Text className="text-xs font-semibold text-teal-700 dark:text-teal-300">
              {event.category}
            </Text>
          </View>
          <Text className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {formatCountdownLabel(event.date)}
          </Text>
        </View>

        <Text className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
          {event.title}
        </Text>
        <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {formatShortDate(event.date)}
          {event.venue ? ` • ${event.venue}` : ""}
        </Text>
        {event.notes ? (
          <Text className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            {event.notes}
          </Text>
        ) : null}

        <View className="mt-4">
          <BudgetProgressBar
            budget={event.budget}
            spent={totalSpent}
            height={10}
          />
        </View>

        <View className="mt-3 flex-row justify-between">
          <View>
            <Text className="text-[11px] text-slate-400">Budget</Text>
            <Text className="text-sm font-bold text-slate-900 dark:text-white">
              {formatMoney(event.budget, currency)}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-[11px] text-slate-400">Spent ({status.percent}%)</Text>
            <Text className="text-sm font-bold text-slate-900 dark:text-white">
              {formatMoney(totalSpent, currency)}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-[11px] text-slate-400">
              {remaining < 0 ? "Over By" : "Remaining"}
            </Text>
            <Text
              className={`text-sm font-extrabold ${
                remaining < 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-teal-700 dark:text-teal-400"
              }`}
            >
              {formatMoney(Math.abs(remaining), currency)}
            </Text>
          </View>
        </View>
      </View>

      <View className="mb-3 flex-row items-center justify-between">
        <Text className="text-base font-bold text-slate-900 dark:text-white">
          Event Expenses ({eventExpenses.length})
        </Text>
        <Pressable
          onPress={() => {
            setEditingExpense(null)
            setExpenseModalOpen(true)
          }}
          className="flex-row items-center gap-1 rounded-xl bg-teal-600 px-3.5 py-2"
        >
          <MaterialIcons name="add" size={18} color="#FFFFFF" />
          <Text className="text-xs font-bold text-white">Add Expense</Text>
        </Pressable>
      </View>

      <FlatList
        data={eventExpenses}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        renderItem={({ item }) => (
          <View className="mb-2.5 flex-row items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <View className="flex-1 pr-3">
              <Text className="text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </Text>
              <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {item.category} • {formatShortDate(item.date)}
              </Text>
            </View>

            <View className="items-end">
              <Text className="text-sm font-extrabold text-slate-900 dark:text-white">
                {formatMoney(item.amount, currency)}
              </Text>
              <View className="mt-1.5 flex-row gap-1">
                {item.receiptUri ? (
                  <Pressable
                    onPress={() => setPreviewReceipt(item.receiptUri || null)}
                    className="h-7 w-7 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/50"
                  >
                    <MaterialIcons
                      name="receipt"
                      size={15}
                      color={isDark ? "#5EEAD4" : "#0F766E"}
                    />
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => {
                    setEditingExpense(item)
                    setExpenseModalOpen(true)
                  }}
                  className="h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800"
                >
                  <MaterialIcons
                    name="edit"
                    size={15}
                    color={isDark ? "#CBD5E1" : "#475569"}
                  />
                </Pressable>
                <Pressable
                  onPress={() => confirmDeleteExpense(item)}
                  className="h-7 w-7 items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-950/50"
                >
                  <MaterialIcons name="delete-outline" size={16} color="#EF4444" />
                </Pressable>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center py-12">
            <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              No expenses logged for this event yet.
            </Text>
          </View>
        }
      />

      <EventFormModal
        visible={eventModalOpen}
        initialEvent={event}
        onClose={() => setEventModalOpen(false)}
        onSubmit={async (data) => {
          await editEvent(event.id, data, event)
        }}
      />

      <ExpenseFormModal
        visible={expenseModalOpen}
        events={events}
        defaultEventId={event.id}
        initialExpense={editingExpense}
        onClose={() => {
          setExpenseModalOpen(false)
          setEditingExpense(null)
        }}
        onSubmit={async (data) => {
          if (editingExpense) {
            await editExpense(editingExpense.id, data)
          } else {
            await addExpense(data)
          }
        }}
      />

      <Modal
        visible={Boolean(previewReceipt)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewReceipt(null)}
      >
        <View className="flex-1 items-center justify-center bg-black/80 px-5">
          <View className="w-full max-w-sm overflow-hidden rounded-3xl bg-white dark:bg-slate-900">
            {previewReceipt ? (
              <Image
                source={{ uri: previewReceipt }}
                className="h-96 w-full"
                resizeMode="contain"
              />
            ) : null}
            <Pressable
              onPress={() => setPreviewReceipt(null)}
              className="items-center bg-teal-600 py-3.5"
            >
              <Text className="text-sm font-bold text-white">Close Receipt</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  )
}

export default EventDetailScreen
