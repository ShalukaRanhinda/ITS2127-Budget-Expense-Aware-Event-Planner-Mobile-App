import { useLoader } from "@/hooks/useLoader"
import {
  logoutUser,
  subscribeAuth,
  updateUserDisplayName,
} from "@/services/auth.service"
import { isFirebaseConfigured } from "@/services/firebase"
import { UserSession } from "@/types/planner"
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

interface AuthContextValue {
  user: UserSession | null
  displayName: string
  initializing: boolean
  isFirebaseMode: boolean
  updateName: (name: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  displayName: "Planner",
  initializing: true,
  isFirebaseMode: false,
  updateName: async () => {},
  logout: async () => {},
})

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { showLoader, hideLoader } = useLoader()
  const [user, setUser] = useState<UserSession | null>(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    let active = true
    const unsubscribe = subscribeAuth((session) => {
      if (!active) return
      setUser(session)
      setInitializing(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const updateName = useCallback(
    async (name: string) => {
      if (!user) return
      await updateUserDisplayName(user.uid, name)
      setUser((prev) => (prev ? { ...prev, displayName: name.trim() } : prev))
    },
    [user]
  )

  const logout = useCallback(async () => {
    showLoader()
    try {
      await logoutUser()
      setUser(null)
    } finally {
      hideLoader()
    }
  }, [showLoader, hideLoader])

  const displayName = user?.displayName || "Planner"

  const value = useMemo(
    () => ({
      user,
      displayName,
      initializing,
      isFirebaseMode: isFirebaseConfigured,
      updateName,
      logout,
    }),
    [user, displayName, initializing, updateName, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
