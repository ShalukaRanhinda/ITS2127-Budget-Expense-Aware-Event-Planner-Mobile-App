import {
  createContext,
  ReactNode,
  useCallback,
  useMemo,
  useState,
} from "react"
import { ActivityIndicator, Modal, View } from "react-native"

interface LoaderContextValue {
  isLoading: boolean
  showLoader: () => void
  hideLoader: () => void
}

export const LoaderContext = createContext<LoaderContextValue>({
  isLoading: false,
  showLoader: () => {},
  hideLoader: () => {},
})

export const LoaderProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false)

  const showLoader = useCallback(() => setIsLoading(true), [])
  const hideLoader = useCallback(() => setIsLoading(false), [])

  const value = useMemo(
    () => ({ isLoading, showLoader, hideLoader }),
    [isLoading, showLoader, hideLoader]
  )

  return (
    <LoaderContext.Provider value={value}>
      {children}
      <Modal transparent animationType="fade" visible={isLoading}>
        <View className="flex-1 items-center justify-center bg-black/40">
          <View className="rounded-2xl bg-white p-5 dark:bg-slate-800">
            <ActivityIndicator size="large" color="#0F766E" />
          </View>
        </View>
      </Modal>
    </LoaderContext.Provider>
  )
}
