import { useAuth } from "@/context/AuthContext"
import { usePlanner } from "@/context/PlannerContext"
import { ThemeMode, useTheme } from "@/context/ThemeContext"
import { sendPasswordReset } from "@/services/auth.service"
import {
  getNotificationsEnabled,
  requestNotificationPermissions,
  setNotificationsEnabled,
} from "@/services/notification.service"
import { CurrencyCode } from "@/types/planner"
import { formatMoney } from "@/utils/currency"
import { getReadableError } from "@/utils/error"
import AsyncStorage from "@react-native-async-storage/async-storage"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import * as ImagePicker from "expo-image-picker"
import { useRouter } from "expo-router"
import { useEffect, useMemo, useState } from "react"
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native"

const THEME_OPTIONS: { key: ThemeMode; label: string }[] = [
  { key: "system", label: "Auto" },
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
]

const CURRENCIES: CurrencyCode[] = ["LKR", "USD", "EUR", "GBP"]

const ProfileScreen = () => {
  const router = useRouter()
  const { user, displayName, isFirebaseMode, updateName, logout } = useAuth()
  const { themeMode, isDark, currency, setThemeMode, setCurrency } = useTheme()
  const { events, expenses, clearCompletedEvents } = usePlanner()

  const [avatarUri, setAvatarUri] = useState<string | null>(null)
  const [notifEnabled, setNotifEnabled] = useState(true)
  const [editNameOpen, setEditNameOpen] = useState(false)
  const [nameDraft, setNameDraft] = useState(displayName)

  const avatarKey = user?.uid ? `eventwise_avatar_${user.uid}` : null

  useEffect(() => {
    setNameDraft(displayName)
  }, [displayName])

  useEffect(() => {
    if (!avatarKey) return
    AsyncStorage.getItem(avatarKey)
      .then((uri) => {
        if (uri) setAvatarUri(uri)
      })
      .catch(() => {})
    getNotificationsEnabled().then(setNotifEnabled)
  }, [avatarKey])

  const stats = useMemo(() => {
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0)
    const completedCount = events.filter((e) => e.status === "completed").length
    return {
      totalEvents: events.length,
      completedCount,
      totalSpent,
      expenseCount: expenses.length,
    }
  }, [events, expenses])

  const pickAvatar = async (fromCamera: boolean) => {
    try {
      const perm = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (!perm.granted) {
        Alert.alert("Permission Required", "Please allow camera or photo access.")
        return
      }

      const res = fromCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
          })

      if (!res.canceled && res.assets[0]?.uri) {
        const uri = res.assets[0].uri
        setAvatarUri(uri)
        if (avatarKey) {
          await AsyncStorage.setItem(avatarKey, uri)
        }
      }
    } catch {
      Alert.alert("Error", "Could not update profile photo.")
    }
  }

  const handleAvatarPress = () => {
    Alert.alert("Profile Photo", "Choose an option", [
      { text: "Take Photo", onPress: () => pickAvatar(true) },
      { text: "Choose from Gallery", onPress: () => pickAvatar(false) },
      { text: "Cancel", style: "cancel" },
    ])
  }

  const handleToggleNotif = async (next: boolean) => {
    if (next) {
      await requestNotificationPermissions()
    }
    setNotifEnabled(next)
    await setNotificationsEnabled(next)
  }

  const handleSaveName = async () => {
    if (!nameDraft.trim()) {
      Alert.alert("Invalid Name", "Name cannot be empty.")
      return
    }
    try {
      await updateName(nameDraft.trim())
      setEditNameOpen(false)
    } catch (err) {
      Alert.alert("Update Failed", getReadableError(err))
    }
  }

  const handleClearCompleted = () => {
    if (stats.completedCount === 0) {
      Alert.alert("Nothing to Clear", "You have no completed events.")
      return
    }
    Alert.alert(
      "Clear Completed Events",
      `Remove ${stats.completedCount} completed event(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            await clearCompletedEvents()
          },
        },
      ]
    )
  }

  const handleResetPassword = async () => {
    if (!user?.email) return
    try {
      await sendPasswordReset(user.email)
      Alert.alert("Email Sent", `Password reset email sent to ${user.email}.`)
    } catch (err) {
      Alert.alert("Reset Unavailable", getReadableError(err))
    }
  }

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout()
          router.replace("/(auth)/login")
        },
      },
    ])
  }

  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <ScrollView
      className="flex-1 bg-slate-50 px-5 pt-4 dark:bg-slate-950"
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <Text className="mb-5 text-2xl font-extrabold text-slate-900 dark:text-white">
        Profile
      </Text>

      <View className="mb-5 items-center rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <Pressable onPress={handleAvatarPress} className="relative mb-3">
          {avatarUri ? (
            <Image
              source={{ uri: avatarUri }}
              className="h-20 w-20 rounded-full"
            />
          ) : (
            <View className="h-20 w-20 items-center justify-center rounded-full bg-teal-600">
              <Text className="text-2xl font-extrabold text-white">
                {initials || "EW"}
              </Text>
            </View>
          )}
          <View className="absolute bottom-0 right-0 h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-900 dark:border-slate-900 dark:bg-teal-500">
            <MaterialIcons name="camera-alt" size={14} color="#FFFFFF" />
          </View>
        </Pressable>

        <View className="flex-row items-center gap-2">
          <Text className="text-lg font-bold text-slate-900 dark:text-white">
            {displayName}
          </Text>
          <Pressable onPress={() => setEditNameOpen(true)}>
            <MaterialIcons
              name="edit"
              size={16}
              color={isDark ? "#5EEAD4" : "#0F766E"}
            />
          </Pressable>
        </View>
        <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {user?.email}
        </Text>

        <View className="mt-4 w-full flex-row justify-around border-t border-slate-100 pt-4 dark:border-slate-800">
          <View className="items-center">
            <Text className="text-lg font-extrabold text-slate-900 dark:text-white">
              {stats.totalEvents}
            </Text>
            <Text className="text-[11px] text-slate-500 dark:text-slate-400">
              Events
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-lg font-extrabold text-slate-900 dark:text-white">
              {stats.expenseCount}
            </Text>
            <Text className="text-[11px] text-slate-500 dark:text-slate-400">
              Expenses
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-lg font-extrabold text-teal-700 dark:text-teal-400">
              {formatMoney(stats.totalSpent, currency)}
            </Text>
            <Text className="text-[11px] text-slate-500 dark:text-slate-400">
              Total Spent
            </Text>
          </View>
        </View>
      </View>

      <View className="mb-5 rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <Text className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Preferences
        </Text>

        <Text className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          Currency
        </Text>
        <View className="mb-4 flex-row gap-2">
          {CURRENCIES.map((code) => {
            const active = code === currency
            return (
              <Pressable
                key={code}
                onPress={() => setCurrency(code)}
                className={`flex-1 items-center rounded-xl py-2 ${
                  active
                    ? "bg-teal-600"
                    : "bg-slate-100 dark:bg-slate-800"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active ? "text-white" : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {code}
                </Text>
              </Pressable>
            )
          })}
        </View>

        <Text className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          Appearance
        </Text>
        <View className="mb-4 flex-row gap-2">
          {THEME_OPTIONS.map((opt) => {
            const active = opt.key === themeMode
            return (
              <Pressable
                key={opt.key}
                onPress={() => setThemeMode(opt.key)}
                className={`flex-1 items-center rounded-xl py-2 ${
                  active
                    ? "bg-teal-600"
                    : "bg-slate-100 dark:bg-slate-800"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active ? "text-white" : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {opt.label}
                </Text>
              </Pressable>
            )
          })}
        </View>

        <View className="flex-row items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <View>
            <Text className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Event Reminders
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Local notifications before events
            </Text>
          </View>
          <Switch
            value={notifEnabled}
            onValueChange={handleToggleNotif}
            trackColor={{ false: "#CBD5E1", true: "#14B8A6" }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View className="mb-5 rounded-3xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        {isFirebaseMode ? (
          <Pressable
            onPress={handleResetPassword}
            className="flex-row items-center justify-between px-3 py-3.5"
          >
            <View className="flex-row items-center gap-3">
              <MaterialIcons
                name="lock-reset"
                size={20}
                color={isDark ? "#CBD5E1" : "#475569"}
              />
              <Text className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Send Password Reset Email
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color="#94A3B8" />
          </Pressable>
        ) : null}

        <Pressable
          onPress={handleClearCompleted}
          className="flex-row items-center justify-between px-3 py-3.5"
        >
          <View className="flex-row items-center gap-3">
            <MaterialIcons
              name="cleaning-services"
              size={20}
              color={isDark ? "#CBD5E1" : "#475569"}
            />
            <Text className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Clear Completed Events ({stats.completedCount})
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={20} color="#94A3B8" />
        </Pressable>
      </View>

      <Pressable
        onPress={handleLogout}
        className="flex-row items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 py-4 dark:border-rose-900/60 dark:bg-rose-950/40"
      >
        <MaterialIcons name="logout" size={20} color="#EF4444" />
        <Text className="text-sm font-bold text-rose-600 dark:text-rose-300">
          Sign Out
        </Text>
      </Pressable>

      <Modal
        visible={editNameOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setEditNameOpen(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-5">
          <View className="w-full max-w-sm rounded-3xl bg-white p-5 dark:bg-slate-900">
            <Text className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
              Edit Display Name
            </Text>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Your name"
              placeholderTextColor="#94A3B8"
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <View className="flex-row gap-2.5">
              <Pressable
                onPress={() => setEditNameOpen(false)}
                className="flex-1 items-center rounded-xl bg-slate-100 py-3 dark:bg-slate-800"
              >
                <Text className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSaveName}
                className="flex-1 items-center rounded-xl bg-teal-600 py-3"
              >
                <Text className="text-sm font-bold text-white">Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

export default ProfileScreen
