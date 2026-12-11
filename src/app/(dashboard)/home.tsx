import { BudgetProgressBar } from "@/components/BudgetProgressBar"
import { EventFormModal } from "@/components/EventFormModal"
import { ExpenseFormModal } from "@/components/ExpenseFormModal"
import { useAuth } from "@/context/AuthContext"
import { usePlanner } from "@/context/PlannerContext"
import { useTheme } from "@/context/ThemeContext"
import { formatMoney, getBudgetStatus } from "@/utils/currency"
import {
  formatCountdownLabel,
  formatShortDate,
  getDaysUntil,
  getGreeting,
} from "@/utils/date"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useRouter } from "expo-router"
import { useMemo, useState } from "react"
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native"

const HomeScreen = () => {
  const router = useRouter()
  const { displayName } = useAuth()
  const { isDark, currency } = useTheme()
  const {
    events,
    expenses,
    spentByEvent,
    addEvent,
    addExpense,
  } = usePlanner()

  const [eventModalOpen, setEventModalOpen] = useState(false)
  const [expenseModalOpen, setExpenseModalOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)

  const summary = useMemo(() => {
    const activeEvents = events.filter((e) => e.status !== "completed")
    const totalBudget = activeEvents.reduce((sum, e) => sum + e.budget, 0)
    const totalSpent = activeEvents.reduce(
      (sum, e) => sum + (spentByEvent[e.id] || 0),
      0
    )
    const overBudgetEvents = activeEvents.filter(
      (e) => (spentByEvent[e.id] || 0) > e.budget
    )
    const warningEvents = activeEvents.filter((e) => {
      const spent = spentByEvent[e.id] || 0
      return e.budget > 0 && spent <= e.budget && spent / e.budget >= 0.8
    })
    const upcomingSoon = activeEvents.filter((e) => {
      const diff = getDaysUntil(e.date)
      return diff >= 0 && diff <= 3
    })

    const nextEvent =
      activeEvents.find((e) => getDaysUntil(e.date) >= 0) || activeEvents[0] || null

    return {
      activeCount: activeEvents.length,
      totalBudget,
      totalSpent,
      remaining: totalBudget - totalSpent,
      overBudgetEvents,
      warningEvents,
      upcomingSoon,
      nextEvent,
      alertCount: overBudgetEvents.length + upcomingSoon.length,
    }
  }, [events, spentByEvent])

  const recentExpenses = useMemo(() => expenses.slice(0, 5), [expenses])

  const eventNameById = useMemo(() => {
    const map: Record<string, string> = {}
    events.forEach((e) => {
      map[e.id] = e.title
    })
    return map
  }, [events])

  const overallStatus = getBudgetStatus(summary.totalBudget, summary.totalSpent)

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
        className="px-5 pt-4"
      >
        <View className="mb-5 flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {getGreeting()}
            </Text>
            <Text
              numberOfLines={1}
              className="text-2xl font-extrabold text-slate-900 dark:text-white"
            >
              {displayName}
            </Text>
          </View>

          <Pressable
            onPress={() => setAlertsOpen(true)}
            className="relative h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <MaterialIcons
              name="notifications-none"
              size={22}
              color={isDark ? "#E2E8F0" : "#0F172A"}
            />
            {summary.alertCount > 0 ? (
              <View className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-500" />
            ) : null}
          </Pressable>
        </View>

        <View className="mb-5 rounded-3xl bg-teal-700 p-5 dark:bg-teal-900">
          <View className="mb-1 flex-row items-center justify-between">
            <Text className="text-xs font-semibold uppercase tracking-wider text-teal-100">
              Active Event Budgets ({summary.activeCount})
            </Text>
            <View className="rounded-full bg-white/20 px-2.5 py-0.5">
              <Text className="text-xs font-bold text-white">
                {overallStatus.percent}% used
              </Text>
            </View>
          </View>

          <Text className="mt-1 text-3xl font-extrabold text-white">
            {formatMoney(summary.remaining, currency)}
          </Text>
          <Text className="mb-4 text-xs text-teal-100">
            Remaining across active events
          </Text>

          <BudgetProgressBar
            budget={summary.totalBudget}
            spent={summary.totalSpent}
            height={10}
          />

          <View className="mt-4 flex-row justify-between border-t border-white/15 pt-3">
            <View>
              <Text className="text-xs text-teal-100">Total Planned</Text>
              <Text className="text-sm font-bold text-white">
                {formatMoney(summary.totalBudget, currency)}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-xs text-teal-100">Total Spent</Text>
              <Text className="text-sm font-bold text-white">
                {formatMoney(summary.totalSpent, currency)}
              </Text>
            </View>
          </View>
        </View>

        {summary.overBudgetEvents.length > 0 ? (
          <Pressable
            onPress={() => router.push("/(dashboard)/events")}
            className="mb-5 flex-row items-center rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 dark:border-rose-900/60 dark:bg-rose-950/40"
          >
            <MaterialIcons name="warning-amber" size={22} color="#EF4444" />
            <View className="ml-3 flex-1">
              <Text className="text-sm font-bold text-rose-800 dark:text-rose-200">
                Budget Exceeded
              </Text>
              <Text className="text-xs text-rose-600 dark:text-rose-300">
                {summary.overBudgetEvents.length} event
                {summary.overBudgetEvents.length > 1 ? "s are" : " is"} over
                planned budget
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color="#EF4444" />
          </Pressable>
        ) : null}

        <View className="mb-6 flex-row gap-3">
          <Pressable
            onPress={() => setEventModalOpen(true)}
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5 dark:bg-teal-600"
          >
            <MaterialIcons name="add-circle-outline" size={20} color="#FFFFFF" />
            <Text className="text-sm font-bold text-white">New Event</Text>
          </Pressable>

          <Pressable
            onPress={() => setExpenseModalOpen(true)}
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-3.5 dark:border-slate-800 dark:bg-slate-900"
          >
            <MaterialIcons
              name="receipt-long"
              size={20}
              color={isDark ? "#5EEAD4" : "#0F766E"}
            />
            <Text className="text-sm font-bold text-slate-800 dark:text-white">
              Log Expense
            </Text>
          </Pressable>
        </View>

        <Text className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          Next Event
        </Text>
        {summary.nextEvent ? (
          <Pressable
            onPress={() => router.push(`/event/${summary.nextEvent!.id}`)}
            className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <View className="mb-2 flex-row items-start justify-between">
              <View className="flex-1 pr-2">
                <Text className="text-base font-bold text-slate-900 dark:text-white">
                  {summary.nextEvent.title}
                </Text>
                <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {formatShortDate(summary.nextEvent.date)}
                  {summary.nextEvent.venue
                    ? ` • ${summary.nextEvent.venue}`
                    : ""}
                </Text>
              </View>
              <View className="rounded-full bg-teal-50 px-3 py-1 dark:bg-teal-950/60">
                <Text className="text-xs font-bold text-teal-700 dark:text-teal-300">
                  {formatCountdownLabel(summary.nextEvent.date)}
                </Text>
              </View>
            </View>

            <BudgetProgressBar
              budget={summary.nextEvent.budget}
              spent={spentByEvent[summary.nextEvent.id] || 0}
            />

            <View className="mt-2.5 flex-row items-center justify-between">
              <Text className="text-xs text-slate-500 dark:text-slate-400">
                Spent{" "}
                <Text className="font-bold text-slate-800 dark:text-slate-200">
                  {formatMoney(
                    spentByEvent[summary.nextEvent.id] || 0,
                    currency
                  )}
                </Text>{" "}
                of {formatMoney(summary.nextEvent.budget, currency)}
              </Text>
              <Text className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                Manage →
              </Text>
            </View>
          </Pressable>
        ) : (
          <View className="mb-6 items-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
            <MaterialIcons
              name="event-available"
              size={32}
              color={isDark ? "#64748B" : "#94A3B8"}
            />
            <Text className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              No events planned yet
            </Text>
            <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
              Tap &quot;New Event&quot; to set your first event budget.
            </Text>
          </View>
        )}

        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-base font-bold text-slate-900 dark:text-white">
            Recent Expenses
          </Text>
          <Pressable onPress={() => router.push("/(dashboard)/expenses")}>
            <Text className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              See All
            </Text>
          </Pressable>
        </View>

        {recentExpenses.length === 0 ? (
          <View className="items-center rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              No expenses recorded yet.
            </Text>
          </View>
        ) : (
          <View className="gap-2.5">
            {recentExpenses.map((exp) => (
              <View
                key={exp.id}
                className="flex-row items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <View className="flex-1 pr-3">
                  <Text
                    numberOfLines={1}
                    className="text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {exp.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    className="text-xs text-slate-500 dark:text-slate-400"
                  >
                    {eventNameById[exp.eventId] || "Event"} • {exp.category}
                  </Text>
                </View>
                <Text className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatMoney(exp.amount, currency)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <EventFormModal
        visible={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        onSubmit={async (data) => {
          await addEvent(data)
        }}
      />

      <ExpenseFormModal
        visible={expenseModalOpen}
        events={events}
        onClose={() => setExpenseModalOpen(false)}
        onSubmit={async (data) => {
          await addExpense(data)
        }}
      />

      <Modal
        visible={alertsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAlertsOpen(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-5">
          <View className="w-full max-w-sm rounded-3xl bg-white p-5 dark:bg-slate-900">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-slate-900 dark:text-white">
                Budget & Event Alerts
              </Text>
              <Pressable onPress={() => setAlertsOpen(false)}>
                <MaterialIcons
                  name="close"
                  size={20}
                  color={isDark ? "#CBD5E1" : "#475569"}
                />
              </Pressable>
            </View>

            {summary.overBudgetEvents.length === 0 &&
            summary.warningEvents.length === 0 &&
            summary.upcomingSoon.length === 0 ? (
              <Text className="py-4 text-center text-sm text-slate-500 dark:text-slate-400">
                Everything is on track. No alerts right now.
              </Text>
            ) : (
              <View className="gap-2.5">
                {summary.overBudgetEvents.map((ev) => (
                  <View
                    key={`over-${ev.id}`}
                    className="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/50"
                  >
                    <Text className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      Over Budget: {ev.title}
                    </Text>
                    <Text className="mt-0.5 text-xs text-rose-600 dark:text-rose-200">
                      Spent {formatMoney(spentByEvent[ev.id] || 0, currency)} /{" "}
                      {formatMoney(ev.budget, currency)}
                    </Text>
                  </View>
                ))}
                {summary.warningEvents.map((ev) => (
                  <View
                    key={`warn-${ev.id}`}
                    className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/50"
                  >
                    <Text className="text-xs font-bold text-amber-800 dark:text-amber-300">
                      Near Budget Limit: {ev.title}
                    </Text>
                    <Text className="mt-0.5 text-xs text-amber-700 dark:text-amber-200">
                      Over 80% of planned budget used
                    </Text>
                  </View>
                ))}
                {summary.upcomingSoon.map((ev) => (
                  <View
                    key={`soon-${ev.id}`}
                    className="rounded-xl bg-teal-50 p-3 dark:bg-teal-950/50"
                  >
                    <Text className="text-xs font-bold text-teal-800 dark:text-teal-300">
                      Upcoming: {ev.title}
                    </Text>
                    <Text className="mt-0.5 text-xs text-teal-700 dark:text-teal-200">
                      {formatCountdownLabel(ev.date)} ({formatShortDate(ev.date)})
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  )
}

export default HomeScreen
