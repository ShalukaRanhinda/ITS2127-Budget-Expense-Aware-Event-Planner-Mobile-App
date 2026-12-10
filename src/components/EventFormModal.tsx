import { CalendarPickerModal } from "@/components/CalendarPickerModal"
import { useTheme } from "@/context/ThemeContext"
import { EventCategory, EventInput, EventItem } from "@/types/planner"
import { formatShortDate, toDateKey } from "@/utils/date"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native"

const CATEGORIES: EventCategory[] = [
  "Birthday",
  "Wedding",
  "Trip",
  "Meetup",
  "Workshop",
  "Other",
]

interface EventFormModalProps {
  visible: boolean
  initialEvent?: EventItem | null
  onClose: () => void
  onSubmit: (data: EventInput) => Promise<void>
}

export const EventFormModal = ({
  visible,
  initialEvent,
  onClose,
  onSubmit,
}: EventFormModalProps) => {
  const { isDark } = useTheme()
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState<EventCategory>("Meetup")
  const [date, setDate] = useState(toDateKey(new Date()))
  const [venue, setVenue] = useState("")
  const [budget, setBudget] = useState("")
  const [notes, setNotes] = useState("")
  const [reminderEnabled, setReminderEnabled] = useState(true)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!visible) return
    if (initialEvent) {
      setTitle(initialEvent.title)
      setCategory(initialEvent.category)
      setDate(initialEvent.date)
      setVenue(initialEvent.venue)
      setBudget(String(initialEvent.budget))
      setNotes(initialEvent.notes)
      setReminderEnabled(initialEvent.reminderEnabled)
    } else {
      setTitle("")
      setCategory("Meetup")
      setDate(toDateKey(new Date()))
      setVenue("")
      setBudget("")
      setNotes("")
      setReminderEnabled(true)
    }
  }, [visible, initialEvent])

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Missing Title", "Please enter an event name.")
      return
    }
    const parsedBudget = Number(budget)
    if (!budget.trim() || Number.isNaN(parsedBudget) || parsedBudget <= 0) {
      Alert.alert("Invalid Budget", "Please enter a valid budget amount.")
      return
    }

    setSaving(true)
    try {
      await onSubmit({
        title: title.trim(),
        category,
        date,
        venue: venue.trim(),
        budget: parsedBudget,
        notes: notes.trim(),
        status: initialEvent?.status || "upcoming",
        reminderEnabled,
      })
      onClose()
    } catch (err) {
      Alert.alert(
        "Save Failed",
        err instanceof Error ? err.message : "Could not save event."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end bg-black/50"
      >
        <View className="max-h-[90%] rounded-t-3xl bg-white px-5 pb-8 pt-5 dark:bg-slate-900">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-xl font-bold text-slate-900 dark:text-white">
              {initialEvent ? "Edit Event" : "New Event"}
            </Text>
            <Pressable
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <MaterialIcons
                name="close"
                size={20}
                color={isDark ? "#CBD5E1" : "#475569"}
              />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Event Name *
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Annual Tech Meetup"
              placeholderTextColor="#94A3B8"
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Planned Budget *
            </Text>
            <TextInput
              value={budget}
              onChangeText={setBudget}
              keyboardType="numeric"
              placeholder="e.g. 50000"
              placeholderTextColor="#94A3B8"
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Category
            </Text>
            <View className="mb-4 flex-row flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = cat === category
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    className={`rounded-full px-3.5 py-2 ${
                      active
                        ? "bg-teal-600"
                        : "bg-slate-100 dark:bg-slate-800"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        active
                          ? "text-white"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                )
              })}
            </View>

            <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Event Date
            </Text>
            <Pressable
              onPress={() => setCalendarOpen(true)}
              className="mb-4 flex-row items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800"
            >
              <Text className="text-base text-slate-900 dark:text-white">
                {formatShortDate(date)}
              </Text>
              <MaterialIcons
                name="calendar-today"
                size={20}
                color={isDark ? "#5EEAD4" : "#0F766E"}
              />
            </Pressable>

            <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Venue
            </Text>
            <TextInput
              value={venue}
              onChangeText={setVenue}
              placeholder="e.g. Galle Face Hotel / Online"
              placeholderTextColor="#94A3B8"
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Notes
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Guest count, vendor contacts, or budget notes"
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              className="mb-4 min-h-[84px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <View className="mb-6 flex-row items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800">
              <View className="flex-1 pr-3">
                <Text className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Day-Before Reminder
                </Text>
                <Text className="text-xs text-slate-500 dark:text-slate-400">
                  Notify 1 day before event at 9:00 AM
                </Text>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={setReminderEnabled}
                trackColor={{ false: "#CBD5E1", true: "#14B8A6" }}
                thumbColor="#FFFFFF"
              />
            </View>

            <Pressable
              onPress={handleSave}
              disabled={saving}
              className="items-center rounded-2xl bg-teal-600 py-4 active:bg-teal-700"
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-base font-bold text-white">
                  {initialEvent ? "Save Changes" : "Create Event"}
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>

      <CalendarPickerModal
        visible={calendarOpen}
        value={date}
        title="Pick Event Date"
        onSelect={setDate}
        onClose={() => setCalendarOpen(false)}
      />
    </Modal>
  )
}
