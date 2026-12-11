import { ExpenseFormModal } from "@/components/ExpenseFormModal"
import { usePlanner } from "@/context/PlannerContext"
import { useTheme } from "@/context/ThemeContext"
import { ExpenseCategory, ExpenseItem } from "@/types/planner"
import { formatMoney } from "@/utils/currency"
import { formatShortDate } from "@/utils/date"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useCallback, useMemo, useState } from "react"
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from "react-native"

const CATEGORY_FILTERS: ("All" | ExpenseCategory)[] = [
  "All",
  "Venue",
  "Catering",
  "Decor",
  "Travel",
  "Entertainment",
  "Other",
]

const ExpensesScreen = () => {
  const { isDark, currency } = useTheme()
  const { events, expenses, addExpense, editExpense, removeExpense } =
    usePlanner()

  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ExpenseCategory
  >("All")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null)
  const [previewReceipt, setPreviewReceipt] = useState<string | null>(null)

  const eventMap = useMemo(() => {
    const map: Record<string, string> = {}
    events.forEach((e) => {
      map[e.id] = e.title
    })
    return map
  }, [events])

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase()
    return expenses.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false
      }
      if (!q) return true
      const evName = (eventMap[item.eventId] || "").toLowerCase()
      return (
        item.title.toLowerCase().includes(q) ||
        evName.includes(q) ||
        item.notes.toLowerCase().includes(q)
      )
    })
  }, [expenses, selectedCategory, search, eventMap])

  const totalFiltered = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses]
  )

  const categorySummary = useMemo(() => {
    const totals: Record<string, number> = {}
    expenses.forEach((item) => {
      totals[item.category] = (totals[item.category] || 0) + item.amount
    })
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
  }, [expenses])

  const handleShareSummary = async () => {
    const lines = filteredExpenses.slice(0, 15).map((item) => {
      const evName = eventMap[item.eventId] || "Event"
      return `- ${item.title} (${evName}): ${formatMoney(item.amount, currency)}`
    })
    const message = [
      "EventWise Expense Report",
      `Filter: ${selectedCategory}`,
      `Total: ${formatMoney(totalFiltered, currency)}`,
      "",
      ...lines,
    ].join("\n")

    try {
      await Share.share({ message })
    } catch {}
  }

  const confirmDelete = useCallback(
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

  const renderExpense = useCallback(
    ({ item }: { item: ExpenseItem }) => (
      <View className="mb-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <View className="mb-1 flex-row items-center gap-2">
              <View className="rounded-md bg-teal-50 px-2 py-0.5 dark:bg-teal-950/60">
                <Text className="text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                  {item.category}
                </Text>
              </View>
              <Text className="text-[11px] text-slate-400 dark:text-slate-500">
                {formatShortDate(item.date)}
              </Text>
            </View>
            <Text className="text-base font-bold text-slate-900 dark:text-white">
              {item.title}
            </Text>
            <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {eventMap[item.eventId] || "Unassigned Event"}
            </Text>
            {item.notes ? (
              <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {item.notes}
              </Text>
            ) : null}
          </View>

          <View className="items-end">
            <Text className="text-base font-extrabold text-slate-900 dark:text-white">
              {formatMoney(item.amount, currency)}
            </Text>
            <View className="mt-2 flex-row gap-1.5">
              {item.receiptUri ? (
                <Pressable
                  onPress={() => setPreviewReceipt(item.receiptUri || null)}
                  className="h-8 w-8 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/50"
                >
                  <MaterialIcons
                    name="receipt"
                    size={17}
                    color={isDark ? "#5EEAD4" : "#0F766E"}
                  />
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => {
                  setEditingExpense(item)
                  setModalOpen(true)
                }}
                className="h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800"
              >
                <MaterialIcons
                  name="edit"
                  size={17}
                  color={isDark ? "#CBD5E1" : "#475569"}
                />
              </Pressable>
              <Pressable
                onPress={() => confirmDelete(item)}
                className="h-8 w-8 items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-950/50"
              >
                <MaterialIcons name="delete-outline" size={18} color="#EF4444" />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    ),
    [eventMap, currency, isDark, confirmDelete]
  )

  return (
    <View className="flex-1 bg-slate-50 px-5 pt-4 dark:bg-slate-950">
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Expenses
        </Text>
        <View className="flex-row gap-2">
          <Pressable
            onPress={handleShareSummary}
            className="h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <MaterialIcons
              name="share"
              size={18}
              color={isDark ? "#CBD5E1" : "#475569"}
            />
          </Pressable>
          <Pressable
            onPress={() => {
              setEditingExpense(null)
              setModalOpen(true)
            }}
            className="flex-row items-center gap-1 rounded-xl bg-teal-600 px-3.5 py-2"
          >
            <MaterialIcons name="add" size={18} color="#FFFFFF" />
            <Text className="text-xs font-bold text-white">Log</Text>
          </Pressable>
        </View>
      </View>

      <View className="mb-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Showing {filteredExpenses.length} expense
            {filteredExpenses.length === 1 ? "" : "s"}
          </Text>
          <Text className="text-base font-extrabold text-teal-700 dark:text-teal-400">
            {formatMoney(totalFiltered, currency)}
          </Text>
        </View>
        {categorySummary.length > 0 ? (
          <View className="mt-2.5 flex-row flex-wrap gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            {categorySummary.map(([cat, amt]) => (
              <View
                key={cat}
                className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800"
              >
                <Text className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  {cat}: {formatMoney(amt, currency)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <View className="mb-3 flex-row items-center rounded-xl border border-slate-200 bg-white px-3.5 dark:border-slate-800 dark:bg-slate-900">
        <MaterialIcons
          name="search"
          size={20}
          color={isDark ? "#64748B" : "#94A3B8"}
        />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search expenses or events"
          placeholderTextColor="#94A3B8"
          className="ml-2 flex-1 py-2.5 text-sm text-slate-900 dark:text-white"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mb-4 max-h-9"
      >
        <View className="flex-row gap-2">
          {CATEGORY_FILTERS.map((cat) => {
            const active = cat === selectedCategory
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 ${
                  active
                    ? "bg-teal-600"
                    : "border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {cat}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>

      <FlatList
        data={filteredExpenses}
        keyExtractor={(item) => item.id}
        renderItem={renderExpense}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-16">
            <MaterialIcons
              name="receipt-long"
              size={40}
              color={isDark ? "#475569" : "#94A3B8"}
            />
            <Text className="mt-3 text-base font-bold text-slate-700 dark:text-slate-300">
              No expenses found
            </Text>
            <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
              Tap &quot;Log&quot; to add an expense with an optional receipt photo.
            </Text>
          </View>
        }
      />

      <ExpenseFormModal
        visible={modalOpen}
        events={events}
        initialExpense={editingExpense}
        onClose={() => {
          setModalOpen(false)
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

export default ExpensesScreen
