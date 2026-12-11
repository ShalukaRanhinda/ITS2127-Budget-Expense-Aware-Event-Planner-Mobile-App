import { useAuth } from "@/context/AuthContext"
import { useTheme } from "@/context/ThemeContext"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { Redirect, Tabs } from "expo-router"
import { ColorValue, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const TabIcon = ({
  name,
  color,
  focused,
  isDark,
}: {
  name: React.ComponentProps<typeof MaterialIcons>["name"]
  color: ColorValue
  focused: boolean
  isDark: boolean
}) => {
  const iconColor =
    typeof color === "string"
      ? color
      : focused
        ? isDark
          ? "#5EEAD4"
          : "#0F766E"
        : isDark
          ? "#64748B"
          : "#94A3B8"

  return (
    <View
      style={{
        width: 48,
        height: 30,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: focused
          ? isDark
            ? "rgba(20, 184, 166, 0.22)"
            : "#CCFBF1"
          : "transparent",
      }}
    >
      <MaterialIcons name={name} size={22} color={iconColor} />
    </View>
  )
}

const DashboardLayout = () => {
  const { user, initializing } = useAuth()
  const { isDark } = useTheme()
  const insets = useSafeAreaInsets()

  if (!initializing && !user) {
    return <Redirect href="/(auth)/login" />
  }

  const bottomPadding = Math.max(insets.bottom, 10)

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? "#5EEAD4" : "#0F766E",
        tabBarInactiveTintColor: isDark ? "#64748B" : "#94A3B8",
        tabBarStyle: {
          backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
          borderTopColor: isDark ? "#1E293B" : "#E2E8F0",
          borderTopWidth: 1,
          height: 64 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 6,
          elevation: 8,
        },
        tabBarIconStyle: {
          width: 52,
          height: 32,
          marginBottom: 2,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Overview",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="dashboard"
              color={color}
              focused={focused}
              isDark={isDark}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="events"
        options={{
          title: "Events",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="event"
              color={color}
              focused={focused}
              isDark={isDark}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          title: "Expenses",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="receipt-long"
              color={color}
              focused={focused}
              isDark={isDark}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="person"
              color={color}
              focused={focused}
              isDark={isDark}
            />
          ),
        }}
      />
    </Tabs>
  )
}

export default DashboardLayout
