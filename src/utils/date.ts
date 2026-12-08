const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

export const toDateKey = (date: Date): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export const parseDateKey = (value: string): Date => {
  const parts = value.split("-").map(Number)
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    return new Date(parts[0], parts[1] - 1, parts[2], 9, 0, 0)
  }
  const fallback = new Date(value)
  return Number.isNaN(fallback.getTime()) ? new Date() : fallback
}

export const formatShortDate = (value: string): string => {
  const dt = parseDateKey(value)
  return `${MONTHS[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`
}

export const getDaysUntil = (value: string): number => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = parseDateKey(value)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export const formatCountdownLabel = (value: string): string => {
  const diff = getDaysUntil(value)
  if (diff < 0) {
    const daysAgo = Math.abs(diff)
    return daysAgo === 1 ? "Yesterday" : `${daysAgo}d ago`
  }
  if (diff === 0) return "Today"
  if (diff === 1) return "Tomorrow"
  return `In ${diff} days`
}

export const getGreeting = (): string => {
  const hour = new Date().getHours()
  if (hour < 12) return "Good Morning"
  if (hour < 17) return "Good Afternoon"
  return "Good Evening"
}
