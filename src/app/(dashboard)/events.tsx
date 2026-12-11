import { BudgetProgressBar } from "@/components/BudgetProgressBar"
import { EventFormModal } from "@/components/EventFormModal"
import { usePlanner } from "@/context/PlannerContext"
import { useTheme } from "@/context/ThemeContext"
import { EventItem } from "@/types/planner"
import { formatMoney, getBudgetStatus } from "@/utils/currency"
import { formatCountdownLabel, formatShortDate } from "@/utils/date"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useRouter } from "expo-router"
import { useCallback, useMemo, useState } from "react"
import {
  Alert,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native"

type FilterTab = "all" | "upcoming" | "over" | "completed"

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "upcoming", label: "Upcoming" },
  { key: "over", label: "Over Budget" },
  { key: "completed", label: "Completed" },
]

const EventsScreen = () => {
  const router = useRouter()
  const { isDark, currency } = useTheme()
  const { events, spentByEvent, addEvent, editEvent, removeEvent } =
    usePlanner()

  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<FilterTab>("all")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null)

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase()
    return events.filter((item) => {
      const spent = spentByEvent[item.id] || 0
      const isOver = spent > item.budget
      if (filter === "upcoming" && item.status === "completed") return false
      if (filter === "completed" && item.status !== "completed") return false
      if (filter === "over" && !isOver) return false

      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.venue.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [events, spentByEvent, search, filter])

  const confirmDelete = useCallback(
    (item: EventItem) => {
      Alert.alert(
        "Delete Event",
        `Delete "${item.title}" and its linked expenses?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => {
              removeEvent(item)
            },
          },
        ]
      )
    },
    [removeEvent]
  )

  const toggleStatus = useCallback(
    (item: EventItem) => {
      const nextStatus = item.status === "completed" ? "upcoming" : "completed"
      editEvent(item.id, { status: nextStatus }, item)
    },
    [editEvent]
  )

  const renderEventCard = useCallback(
    ({ item }: { item: EventItem }) => {
      const spent = spentByEvent[item.id] || 0
      const remaining = item.budget - spent
      const status = getBudgetStatus(item.budget, spent)
      const isCompleted = item.status === "completed"

      return (
        <Pressable
          onPress={() => router.push(`/event/${item.id}`)}
          className="mb-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <View className="mb-2 flex-row items-start justify-between">
            <View className="flex-1 pr-2">
              <View className="mb-1 flex-row items-center gap-2">
                <View className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                  <Text className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {item.category}
                  </Text>
                </View>
                {status.level === "over" ? (
                  <View className="rounded-md bg-rose-50 px-2 py-0.5 dark:bg-rose-950/60">
                    <Text className="text-[11px] font-bold text-rose-600 dark:text-rose-300">
                      Over Budget
                    </Text>
                  </View>
                ) : isCompleted ? (
                  <View className="rounded-md bg-emerald-50 px-2 py-0.5 dark:bg-emerald-950/60">
                    <Text className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      Completed
                    </Text>
                  </View>
                ) : null}
              </View>

              <Text
                className={`text-base font-bold ${
                  isCompleted
                    ? "text-slate-400 line-through dark:text-slate-500"
                    : "text-slate-900 dark:text-white"
                }`}
              >
                {item.title}
              </Text>
              <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {formatShortDate(item.date)} ({formatCountdownLabel(item.date)})
                {item.venue ? ` • ${item.venue}` : ""}
              </Text>
            </View>

            <View className="flex-row gap-1">
              <Pressable
                onPress={() => toggleStatus(item)}
                className="h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800"
              >
                <MaterialIcons
                  name={isCompleted ? "replay" : "check-circle-outline"}
                  size={18}
                  color={isCompleted ? "#10B981" : isDark ? "#CBD5E1" : "#475569"}
                />
              </Pressable>
              <Pressable
                onPress={() => {
                  setEditingEvent(item)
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

          <BudgetProgressBar budget={item.budget} spent={spent} />

          <View className="mt-2.5 flex-row items-center justify-between">
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              {formatMoney(spent, currency)} / {formatMoney(item.budget, currency)}
            </Text>
            <Text
              className={`text-xs font-bold ${
                remaining < 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-teal-700 dark:text-teal-400"
              }`}
            >
              {remaining < 0
                ? `${formatMoney(Math.abs(remaining), currency)} over`
                : `${formatMoney(remaining, currency)} left`}
            </Text>
          </View>
        </Pressable>
      )
    },
    [spentByEvent, currency, isDark, router, toggleStatus, confirmDelete]
  )

  return (
    <View className="flex-1 bg-slate-50 px-5 pt-4 dark:bg-slate-950">
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Events
        </Text>
        <Pressable
          onPress={() => {
            setEditingEvent(null)
            setModalOpen(true)
          }}
          className="flex-row items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2"
        >
          <MaterialIcons name="add" size={18} color="#FFFFFF" />
          <Text className="text-xs font-bold text-white">Add Event</Text>
        </Pressable>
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
          placeholder="Search events, venues, or categories"
          placeholderTextColor="#94A3B8"
          className="ml-2 flex-1 py-2.5 text-sm text-slate-900 dark:text-white"
        />
        {search ? (
          <Pressable onPress={() => setSearch("")}>
            <MaterialIcons name="close" size={18} color="#94A3B8" />
          </Pressable>
        ) : null}
      </View>

      <View className="mb-4 flex-row gap-2">
        {FILTER_TABS.map((tab) => {
          const active = tab.key === filter
          return (
            <Pressable
              key={tab.key}
              onPress={() => setFilter(tab.key)}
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
                {tab.label}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.id}
        renderItem={renderEventCard}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-16">
            <MaterialIcons
              name="event-note"
              size={40}
              color={isDark ? "#475569" : "#94A3B8"}
            />
            <Text className="mt-3 text-base font-bold text-slate-700 dark:text-slate-300">
              No matching events
            </Text>
            <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
              Tap &quot;Add Event&quot; to create a budgeted event.
            </Text>
          </View>
        }
      />

      <EventFormModal
        visible={modalOpen}
        initialEvent={editingEvent}
        onClose={() => {
          setModalOpen(false)
          setEditingEvent(null)
        }}
        onSubmit={async (data) => {
          if (editingEvent) {
            await editEvent(editingEvent.id, data, editingEvent)
          } else {
            await addEvent(data)
          }
        }}
      />
    </View>
  )
}

export default EventsScreen
