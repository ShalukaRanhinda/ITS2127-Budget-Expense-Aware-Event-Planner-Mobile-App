import AsyncStorage from "@react-native-async-storage/async-storage"
import { getApp, getApps, initializeApp } from "firebase/app"
import {
  Auth,
  getAuth,
  // @ts-ignore: getReactNativePersistence exists in Firebase RN bundle
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth"
import {
  Firestore,
  getFirestore,
  initializeFirestore,
} from "firebase/firestore"
import { Platform } from "react-native"

const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY || ""
const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || ""

export const isFirebaseConfigured = Boolean(
  apiKey &&
    projectId &&
    !apiKey.includes("your_firebase") &&
    !projectId.includes("your_project")
)

const firebaseConfig = {
  apiKey,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "",
}

let auth: Auth | null = null
let db: Firestore | null = null

if (isFirebaseConfigured) {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()

  auth =
    Platform.OS === "web"
      ? getAuth(app)
      : (() => {
          try {
            return initializeAuth(app, {
              persistence: getReactNativePersistence(AsyncStorage),
            })
          } catch {
            return getAuth(app)
          }
        })()

  try {
    db = initializeFirestore(app, {
      experimentalForceLongPolling: true,
    })
  } catch {
    db = getFirestore(app)
  }
}

export { auth, db }
