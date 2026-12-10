import { CalendarPickerModal } from "@/components/CalendarPickerModal"
import { useTheme } from "@/context/ThemeContext"
import {
  EventItem,
  ExpenseCategory,
  ExpenseInput,
  ExpenseItem,
} from "@/types/planner"
import { formatShortDate, toDateKey } from "@/utils/date"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import * as ImagePicker from "expo-image-picker"
import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native"

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Venue",
  "Catering",
  "Decor",
  "Travel",
  "Entertainment",
  "Other",
]

interface ExpenseFormModalProps {
  visible: boolean
  events: EventItem[]
  defaultEventId?: string
  initialExpense?: ExpenseItem | null
  onClose: () => void
  onSubmit: (data: ExpenseInput) => Promise<void>
}

export const ExpenseFormModal = ({
  visible,
  events,
  defaultEventId,
  initialExpense,
  onClose,
  onSubmit,
}: ExpenseFormModalProps) => {
  const { isDark } = useTheme()
  const [eventId, setEventId] = useState("")
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<ExpenseCategory>("Catering")
  const [date, setDate] = useState(toDateKey(new Date()))
  const [notes, setNotes] = useState("")
  const [receiptUri, setReceiptUri] = useState<string | null>(null)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!visible) return
    if (initialExpense) {
      setEventId(initialExpense.eventId)
      setTitle(initialExpense.title)
      setAmount(String(initialExpense.amount))
      setCategory(initialExpense.category)
      setDate(initialExpense.date)
      setNotes(initialExpense.notes)
      setReceiptUri(initialExpense.receiptUri || null)
    } else {
      setEventId(defaultEventId || events[0]?.id || "")
      setTitle("")
      setAmount("")
      setCategory("Catering")
      setDate(toDateKey(new Date()))
      setNotes("")
      setReceiptUri(null)
    }
  }, [visible, initialExpense, defaultEventId, events])

  const pickReceipt = async (fromCamera: boolean) => {
    try {
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync()
        if (!perm.granted) {
          Alert.alert("Permission Required", "Camera access is needed to snap a receipt.")
          return
        }
        const res = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          quality: 0.7,
        })
        if (!res.canceled && res.assets[0]?.uri) {
          setReceiptUri(res.assets[0].uri)
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if (!perm.granted) {
          Alert.alert("Permission Required", "Photo library access is needed to attach a receipt.")
          return
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 0.7,
        })
        if (!res.canceled && res.assets[0]?.uri) {
          setReceiptUri(res.assets[0].uri)
        }
      }
    } catch {
      Alert.alert("Image Error", "Could not attach receipt image.")
    }
  }

  const handleSave = async () => {
    if (!eventId) {
      Alert.alert("Select Event", "Please create or select an event first.")
      return
    }
    if (!title.trim()) {
      Alert.alert("Missing Item", "Please enter an expense description.")
      return
    }
    const parsedAmount = Number(amount)
    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid expense amount.")
      return
    }

    setSaving(true)
    try {
      await onSubmit({
        eventId,
        title: title.trim(),
        amount: parsedAmount,
        category,
        date,
        notes: notes.trim(),
        receiptUri,
      })
      onClose()
    } catch (err) {
      Alert.alert(
        "Save Failed",
        err instanceof Error ? err.message : "Could not save expense."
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
              {initialExpense ? "Edit Expense" : "Log Expense"}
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
            <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Event *
            </Text>
            {events.length === 0 ? (
              <Text className="mb-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                Create an event first before logging expenses.
              </Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-4"
              >
                <View className="flex-row gap-2">
                  {events.map((ev) => {
                    const active = ev.id === eventId
                    return (
                      <Pressable
                        key={ev.id}
                        onPress={() => setEventId(ev.id)}
                        className={`rounded-xl px-3.5 py-2 ${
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
                          {ev.title}
                        </Text>
                      </Pressable>
                    )
                  })}
                </View>
              </ScrollView>
            )}

            <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Expense Title *
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Sound System Deposit"
              placeholderTextColor="#94A3B8"
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Amount *
            </Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="e.g. 12500"
              placeholderTextColor="#94A3B8"
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Category
            </Text>
            <View className="mb-4 flex-row flex-wrap gap-2">
              {EXPENSE_CATEGORIES.map((cat) => {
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
              Expense Date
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
              Notes
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Vendor name or payment method"
              placeholderTextColor="#94A3B8"
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Receipt Photo (Optional)
            </Text>
            <View className="mb-4 flex-row gap-2.5">
              <Pressable
                onPress={() => pickReceipt(true)}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-3 dark:border-slate-700 dark:bg-slate-800"
              >
                <MaterialIcons
                  name="photo-camera"
                  size={18}
                  color={isDark ? "#5EEAD4" : "#0F766E"}
                />
                <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Camera
                </Text>
              </Pressable>
              <Pressable
                onPress={() => pickReceipt(false)}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-3 dark:border-slate-700 dark:bg-slate-800"
              >
                <MaterialIcons
                  name="photo-library"
                  size={18}
                  color={isDark ? "#5EEAD4" : "#0F766E"}
                />
                <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Gallery
                </Text>
              </Pressable>
            </View>

            {receiptUri ? (
              <View className="mb-5 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                <Image
                  source={{ uri: receiptUri }}
                  className="h-40 w-full"
                  resizeMode="cover"
                />
                <Pressable
                  onPress={() => setReceiptUri(null)}
                  className="items-center bg-rose-50 py-2 dark:bg-rose-950/60"
                >
                  <Text className="text-xs font-semibold text-rose-600 dark:text-rose-300">
                    Remove Receipt
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <Pressable
              onPress={handleSave}
              disabled={saving || events.length === 0}
              className={`items-center rounded-2xl py-4 ${
                events.length === 0
                  ? "bg-slate-300 dark:bg-slate-700"
                  : "bg-teal-600 active:bg-teal-700"
              }`}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-base font-bold text-white">
                  {initialExpense ? "Save Expense" : "Add Expense"}
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>

      <CalendarPickerModal
        visible={calendarOpen}
        value={date}
        title="Pick Expense Date"
        onSelect={setDate}
        onClose={() => setCalendarOpen(false)}
      />
    </Modal>
  )
}
