import { CurrencyCode } from "@/types/planner"

const CURRENCY_PREFIX: Record<CurrencyCode, string> = {
  LKR: "Rs. ",
  USD: "$",
  EUR: "EUR ",
  GBP: "GBP ",
}

export const formatMoney = (amount: number, currency: CurrencyCode = "LKR"): string => {
  const safeValue = Number.isFinite(amount) ? amount : 0
  const absFormatted = Math.abs(safeValue).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  const prefix = CURRENCY_PREFIX[currency] || "Rs. "
  return safeValue < 0 ? `-${prefix}${absFormatted}` : `${prefix}${absFormatted}`
}

export const getBudgetStatus = (budget: number, spent: number) => {
  if (budget <= 0) {
    return { ratio: spent > 0 ? 1 : 0, percent: spent > 0 ? 100 : 0, level: "normal" as const }
  }
  const ratio = spent / budget
  const percent = Math.round(ratio * 100)
  if (ratio > 1) {
    return { ratio, percent, level: "over" as const }
  }
  if (ratio >= 0.8) {
    return { ratio, percent, level: "warning" as const }
  }
  return { ratio, percent, level: "normal" as const }
}
