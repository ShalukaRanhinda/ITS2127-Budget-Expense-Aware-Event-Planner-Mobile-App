import { useAuth } from "@/context/AuthContext"
import { Redirect, Stack } from "expo-router"

const AuthLayout = () => {
  const { user, initializing } = useAuth()

  if (!initializing && user) {
    return <Redirect href="/(dashboard)/home" />
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  )
}

export default AuthLayout
