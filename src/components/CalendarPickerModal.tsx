import { useTheme } from "@/context/ThemeContext"
import { parseDateKey, toDateKey } from "@/utils/date"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useEffect, useMemo, useState } from "react"
import { Modal, Pressable, Text, View } from "react-native"

interface CalendarPickerModalProps {
  visible: boolean
  value: string
  title?: string
  onSelect: (dateKey: string) => void
  onClose: () => void
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

export const CalendarPickerModal = ({
  visible,
  value,
  title = "Select Date",
  onSelect,
  onClose,
}: CalendarPickerModalProps) => {
  const { isDark } = useTheme()
  const initialDate = useMemo(() => parseDateKey(value), [value])
  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())

  useEffect(() => {
    if (visible) {
      const dt = parseDateKey(value)
      setViewYear(dt.getFullYear())
      setViewMonth(dt.getMonth())
    }
  }, [visible, value])

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay()
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate()
    const cells: (number | null)[] = []
    for (let i = 0; i < firstDay; i += 1) cells.push(null)
    for (let d = 1; d <= totalDays; d += 1) cells.push(d)
    while (cells.length % 7 !== 0) cells.push(null)
    return cells
  }, [viewYear, viewMonth])

  const changeMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(next.getFullYear())
    setViewMonth(next.getMonth())
  }

  const todayKey = toDateKey(new Date())

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50 px-5">
        <View className="w-full max-w-sm rounded-3xl bg-white p-5 dark:bg-slate-900">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </Text>
            <Pressable
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <MaterialIcons
                name="close"
                size={18}
                color={isDark ? "#CBD5E1" : "#475569"}
              />
            </Pressable>
          </View>

          <View className="mb-3 flex-row items-center justify-between rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800">
            <Pressable onPress={() => changeMonth(-1)} className="p-1">
              <MaterialIcons
                name="chevron-left"
                size={24}
                color={isDark ? "#F8FAFC" : "#0F172A"}
              />
            </Pressable>
            <Text className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </Text>
            <Pressable onPress={() => changeMonth(1)} className="p-1">
              <MaterialIcons
                name="chevron-right"
                size={24}
                color={isDark ? "#F8FAFC" : "#0F172A"}
              />
            </Pressable>
          </View>

          <View className="mb-2 flex-row">
            {WEEKDAYS.map((day) => (
              <View key={day} className="flex-1 items-center py-1">
                <Text className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                  {day}
                </Text>
              </View>
            ))}
          </View>

          <View className="flex-row flex-wrap">
            {days.map((day, idx) => {
              if (day === null) {
                return <View key={`empty-${idx}`} className="h-10 w-[14.28%]" />
              }
              const cellKey = `${viewYear}-${String(viewMonth + 1).padStart(
                2,
                "0"
              )}-${String(day).padStart(2, "0")}`
              const isSelected = cellKey === value
              const isToday = cellKey === todayKey

              return (
                <Pressable
                  key={cellKey}
                  onPress={() => {
                    onSelect(cellKey)
                    onClose()
                  }}
                  className={`h-10 w-[14.28%] items-center justify-center rounded-full ${
                    isSelected
                      ? "bg-teal-600"
                      : isToday
                        ? "border border-teal-500"
                        : ""
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      isSelected
                        ? "text-white"
                        : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {day}
                  </Text>
                </Pressable>
              )
            })}
          </View>

          <Pressable
            onPress={() => {
              onSelect(todayKey)
              onClose()
            }}
            className="mt-4 items-center rounded-xl bg-teal-50 py-2.5 dark:bg-teal-950/50"
          >
            <Text className="text-sm font-semibold text-teal-700 dark:text-teal-300">
              Jump to Today
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}
