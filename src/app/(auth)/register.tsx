import { useTheme } from "@/context/ThemeContext"
import { useLoader } from "@/hooks/useLoader"
import { registerUser } from "@/services/auth.service"
import { getReadableError } from "@/utils/error"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { Link, useRouter } from "expo-router"
import { useState } from "react"
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native"

const RegisterScreen = () => {
  const router = useRouter()
  const { isDark } = useTheme()
  const { showLoader, hideLoader } = useLoader()

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const handleRegister = async () => {
    setErrorMsg("")
    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name.")
      return
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.")
      return
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.")
      return
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.")
      return
    }

    showLoader()
    try {
      await registerUser(fullName, email, password)
      router.replace("/(dashboard)/home")
    } catch (err) {
      setErrorMsg(getReadableError(err, "Registration failed. Please try again."))
    } finally {
      hideLoader()
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-slate-50 dark:bg-slate-950"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        keyboardShouldPersistTaps="handled"
        className="px-6 py-8"
      >
        <View className="mb-6 items-center">
          <View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl bg-teal-600">
            <MaterialIcons name="event-available" size={28} color="#FFFFFF" />
          </View>
          <Text className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Create Your Account
          </Text>
          <Text className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
            Start tracking event budgets and receipts
          </Text>
        </View>

        <View className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          {errorMsg ? (
            <View className="mb-4 rounded-xl bg-rose-50 px-4 py-3 dark:bg-rose-950/50">
              <Text className="text-xs font-semibold text-rose-600 dark:text-rose-300">
                {errorMsg}
              </Text>
            </View>
          ) : null}

          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Full Name
          </Text>
          <View className="mb-4 flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-slate-800">
            <MaterialIcons
              name="person-outline"
              size={20}
              color={isDark ? "#94A3B8" : "#64748B"}
            />
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Shaluka Ranhinda"
              placeholderTextColor="#94A3B8"
              className="ml-2.5 flex-1 py-3.5 text-base text-slate-900 dark:text-white"
            />
          </View>

          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Email Address
          </Text>
          <View className="mb-4 flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-slate-800">
            <MaterialIcons
              name="mail-outline"
              size={20}
              color={isDark ? "#94A3B8" : "#64748B"}
            />
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@example.com"
              placeholderTextColor="#94A3B8"
              className="ml-2.5 flex-1 py-3.5 text-base text-slate-900 dark:text-white"
            />
          </View>

          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Password
          </Text>
          <View className="mb-4 flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-slate-800">
            <MaterialIcons
              name="lock-outline"
              size={20}
              color={isDark ? "#94A3B8" : "#64748B"}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholder="At least 6 characters"
              placeholderTextColor="#94A3B8"
              className="ml-2.5 flex-1 py-3.5 text-base text-slate-900 dark:text-white"
            />
            <Pressable onPress={() => setShowPassword((prev) => !prev)}>
              <MaterialIcons
                name={showPassword ? "visibility-off" : "visibility"}
                size={20}
                color={isDark ? "#94A3B8" : "#64748B"}
              />
            </Pressable>
          </View>

          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Confirm Password
          </Text>
          <View className="mb-6 flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-slate-800">
            <MaterialIcons
              name="lock-outline"
              size={20}
              color={isDark ? "#94A3B8" : "#64748B"}
            />
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
              placeholder="Re-enter password"
              placeholderTextColor="#94A3B8"
              className="ml-2.5 flex-1 py-3.5 text-base text-slate-900 dark:text-white"
            />
          </View>

          <Pressable
            onPress={handleRegister}
            className="items-center rounded-2xl bg-teal-600 py-4 active:bg-teal-700"
          >
            <Text className="text-base font-bold text-white">Sign Up</Text>
          </Pressable>

          <View className="mt-5 flex-row items-center justify-center">
            <Text className="text-sm text-slate-500 dark:text-slate-400">
              Already have an account?{" "}
            </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text className="text-sm font-bold text-teal-700 dark:text-teal-400">
                  Sign In
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default RegisterScreen
