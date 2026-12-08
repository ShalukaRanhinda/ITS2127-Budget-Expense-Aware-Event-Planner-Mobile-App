import { auth, isFirebaseConfigured } from "@/services/firebase"
import { UserSession } from "@/types/planner"
import AsyncStorage from "@react-native-async-storage/async-storage"
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth"

const USERS_KEY = "eventwise_local_users"
const SESSION_KEY = "eventwise_local_session"

interface StoredLocalUser {
  uid: string
  email: string
  password: string
  displayName: string
  photoURL?: string | null
}

type AuthListener = (session: UserSession | null) => void
const localListeners = new Set<AuthListener>()

const emitLocalAuth = (session: UserSession | null) => {
  localListeners.forEach((cb) => cb(session))
}

const getLocalUsers = async (): Promise<StoredLocalUser[]> => {
  const raw = await AsyncStorage.getItem(USERS_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as StoredLocalUser[]
  } catch {
    return []
  }
}

const saveLocalUsers = async (users: StoredLocalUser[]) => {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users))
}

const toSession = (user: StoredLocalUser): UserSession => ({
  uid: user.uid,
  email: user.email,
  displayName: user.displayName,
  photoURL: user.photoURL || null,
  isLocal: true,
})

export const subscribeAuth = (callback: AuthListener): (() => void) => {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (usr) => {
      if (!usr) {
        callback(null)
        return
      }
      callback({
        uid: usr.uid,
        email: usr.email || "",
        displayName:
          usr.displayName?.trim() || usr.email?.split("@")[0] || "Planner",
        photoURL: usr.photoURL || null,
        isLocal: false,
      })
    })
  }

  localListeners.add(callback)
  AsyncStorage.getItem(SESSION_KEY)
    .then((raw) => {
      if (!raw) {
        callback(null)
        return
      }
      callback(JSON.parse(raw) as UserSession)
    })
    .catch(() => callback(null))

  return () => {
    localListeners.delete(callback)
  }
}

export const loginUser = async (
  email: string,
  password: string
): Promise<UserSession> => {
  const cleanEmail = email.trim().toLowerCase()
  if (isFirebaseConfigured && auth) {
    const res = await signInWithEmailAndPassword(auth, cleanEmail, password)
    return {
      uid: res.user.uid,
      email: res.user.email || cleanEmail,
      displayName:
        res.user.displayName?.trim() || cleanEmail.split("@")[0] || "Planner",
      photoURL: res.user.photoURL || null,
      isLocal: false,
    }
  }

  const users = await getLocalUsers()
  const match = users.find((u) => u.email === cleanEmail)
  if (!match || match.password !== password) {
    throw new Error("Invalid email or password.")
  }
  const session = toSession(match)
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session))
  emitLocalAuth(session)
  return session
}

export const registerUser = async (
  fullName: string,
  email: string,
  password: string
): Promise<UserSession> => {
  const cleanEmail = email.trim().toLowerCase()
  const cleanName = fullName.trim()

  if (isFirebaseConfigured && auth) {
    const res = await createUserWithEmailAndPassword(auth, cleanEmail, password)
    if (cleanName) {
      await updateProfile(res.user, { displayName: cleanName })
    }
    return {
      uid: res.user.uid,
      email: res.user.email || cleanEmail,
      displayName: cleanName || cleanEmail.split("@")[0] || "Planner",
      photoURL: res.user.photoURL || null,
      isLocal: false,
    }
  }

  const users = await getLocalUsers()
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error("An account with this email already exists.")
  }

  const newUser: StoredLocalUser = {
    uid: `local_${Date.now()}`,
    email: cleanEmail,
    password,
    displayName: cleanName || cleanEmail.split("@")[0] || "Planner",
    photoURL: null,
  }
  await saveLocalUsers([...users, newUser])
  const session = toSession(newUser)
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session))
  emitLocalAuth(session)
  return session
}

export const updateUserDisplayName = async (
  uid: string,
  displayName: string
): Promise<void> => {
  const cleanName = displayName.trim()
  if (!cleanName) return

  if (isFirebaseConfigured && auth?.currentUser) {
    await updateProfile(auth.currentUser, { displayName: cleanName })
    return
  }

  const users = await getLocalUsers()
  const updatedUsers = users.map((u) =>
    u.uid === uid ? { ...u, displayName: cleanName } : u
  )
  await saveLocalUsers(updatedUsers)

  const rawSession = await AsyncStorage.getItem(SESSION_KEY)
  if (rawSession) {
    const parsed = JSON.parse(rawSession) as UserSession
    const next = { ...parsed, displayName: cleanName }
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next))
    emitLocalAuth(next)
  }
}

export const sendPasswordReset = async (email: string): Promise<void> => {
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase())
    return
  }
  throw new Error("Password reset email requires Firebase configuration.")
}

export const logoutUser = async (): Promise<void> => {
  if (isFirebaseConfigured && auth) {
    await signOut(auth)
    return
  }
  await AsyncStorage.removeItem(SESSION_KEY)
  emitLocalAuth(null)
}
