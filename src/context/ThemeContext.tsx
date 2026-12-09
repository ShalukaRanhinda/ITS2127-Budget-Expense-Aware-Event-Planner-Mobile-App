import { CurrencyCode } from "@/types/planner"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { colorScheme } from "nativewind"
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { useColorScheme } from "react-native"

export type ThemeMode = "system" | "light" | "dark"

const THEME_STORAGE_KEY = "eventwise_theme_mode"
const CURRENCY_STORAGE_KEY = "eventwise_currency"

interface ThemeContextValue {
  themeMode: ThemeMode
  isDark: boolean
  currency: CurrencyCode
  setThemeMode: (mode: ThemeMode) => Promise<void>
  setCurrency: (code: CurrencyCode) => Promise<void>
}

const ThemeContext = createContext<ThemeContextValue>({
  themeMode: "system",
  isDark: false,
  currency: "LKR",
  setThemeMode: async () => {},
  setCurrency: async () => {},
})

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemScheme = useColorScheme()
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system")
  const [currency, setCurrencyState] = useState<CurrencyCode>("LKR")

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(THEME_STORAGE_KEY),
      AsyncStorage.getItem(CURRENCY_STORAGE_KEY),
    ])
      .then(([savedTheme, savedCurrency]) => {
        if (
          savedTheme === "system" ||
          savedTheme === "light" ||
          savedTheme === "dark"
        ) {
          setThemeModeState(savedTheme)
          colorScheme.set(savedTheme)
        }
        if (
          savedCurrency === "LKR" ||
          savedCurrency === "USD" ||
          savedCurrency === "EUR" ||
          savedCurrency === "GBP"
        ) {
          setCurrencyState(savedCurrency)
        }
      })
      .catch(() => {})
  }, [])

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode)
    colorScheme.set(mode)
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode)
    } catch {}
  }, [])

  const setCurrency = useCallback(async (code: CurrencyCode) => {
    setCurrencyState(code)
    try {
      await AsyncStorage.setItem(CURRENCY_STORAGE_KEY, code)
    } catch {}
  }, [])

  const isDark =
    themeMode === "dark" || (themeMode === "system" && systemScheme === "dark")

  const value = useMemo(
    () => ({ themeMode, isDark, currency, setThemeMode, setCurrency }),
    [themeMode, isDark, currency, setThemeMode, setCurrency]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
