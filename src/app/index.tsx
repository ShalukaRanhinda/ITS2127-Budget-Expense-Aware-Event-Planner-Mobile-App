import { useAuth } from "@/context/AuthContext"
import { Redirect } from "expo-router"
import { ActivityIndicator, View } from "react-native"

const Index = () => {
  const { user, initializing } = useAuth()

  if (initializing) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950">
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    )
  }

  return user ? (
    <Redirect href="/(dashboard)/home" />
  ) : (
    <Redirect href="/(auth)/login" />
  )
}

export default Index
