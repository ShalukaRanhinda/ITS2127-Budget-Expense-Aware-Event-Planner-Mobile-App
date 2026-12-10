import { AuthProvider } from "@/context/AuthContext"
import { LoaderProvider } from "@/context/LoaderContext"
import { PlannerProvider } from "@/context/PlannerContext"
import { ThemeProvider, useTheme } from "@/context/ThemeContext"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import "./../global.css"

const AppShell = () => {
  const { isDark } = useTheme()

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <SafeAreaView
        style={{ flex: 1 }}
        className="flex-1 bg-slate-50 dark:bg-slate-950"
        edges={["top"]}
      >
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(dashboard)" />
          <Stack.Screen name="event/[id]" />
        </Stack>
      </SafeAreaView>
    </>
  )
}

const RootLayout = () => {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LoaderProvider>
          <AuthProvider>
            <PlannerProvider>
              <AppShell />
            </PlannerProvider>
          </AuthProvider>
        </LoaderProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}

export default RootLayout
