import { useTheme } from "@/context/ThemeContext"
import { getBudgetStatus } from "@/utils/currency"
import { View } from "react-native"

interface BudgetProgressBarProps {
  budget: number
  spent: number
  height?: number
}

export const BudgetProgressBar = ({
  budget,
  spent,
  height = 8,
}: BudgetProgressBarProps) => {
  const { isDark } = useTheme()
  const { ratio, level } = getBudgetStatus(budget, spent)
  const widthPct = Math.min(Math.round(ratio * 100), 100)

  const fillColor =
    level === "over"
      ? "#EF4444"
      : level === "warning"
        ? "#F59E0B"
        : "#0D9488"

  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: isDark ? "#1E293B" : "#E2E8F0",
        overflow: "hidden",
      }}
    >
      <View
        style={{
          height: "100%",
          width: `${widthPct}%`,
          borderRadius: height / 2,
          backgroundColor: fillColor,
        }}
      />
    </View>
  )
}
