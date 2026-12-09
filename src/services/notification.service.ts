import { parseDateKey } from "@/utils/date"
import AsyncStorage from "@react-native-async-storage/async-storage"
import * as Device from "expo-device"
import * as Notifications from "expo-notifications"
import { Platform } from "react-native"

const NOTIF_PREF_KEY = "eventwise_notifications_enabled"

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export const getNotificationsEnabled = async (): Promise<boolean> => {
  try {
    const val = await AsyncStorage.getItem(NOTIF_PREF_KEY)
    return val === null ? true : val === "true"
  } catch {
    return true
  }
}

export const setNotificationsEnabled = async (
  enabled: boolean
): Promise<void> => {
  await AsyncStorage.setItem(NOTIF_PREF_KEY, String(enabled))
}

export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (Platform.OS === "web" || !Device.isDevice) return false

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("event-reminders", {
      name: "Event Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    })
  }

  const existing = await Notifications.getPermissionsAsync()
  if (existing.status === "granted") return true

  const asked = await Notifications.requestPermissionsAsync()
  return asked.status === "granted"
}

export const scheduleEventReminder = async (
  eventTitle: string,
  eventDate: string
): Promise<string | null> => {
  try {
    const enabled = await getNotificationsEnabled()
    if (!enabled) return null

    const allowed = await requestNotificationPermissions()
    if (!allowed) return null

    const target = parseDateKey(eventDate)
    target.setDate(target.getDate() - 1)
    target.setHours(9, 0, 0, 0)

    if (target.getTime() <= Date.now()) {
      return null
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Upcoming Event Tomorrow",
        body: `${eventTitle} is scheduled for tomorrow. Check your budget & expenses.`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: target,
        channelId: Platform.OS === "android" ? "event-reminders" : undefined,
      },
    })
    return id
  } catch {
    return null
  }
}

export const cancelScheduledReminder = async (
  notificationId?: string | null
): Promise<void> => {
  if (!notificationId || Platform.OS === "web") return
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId)
  } catch {
    // Ignore already dismissed or expired notification ids
  }
}
