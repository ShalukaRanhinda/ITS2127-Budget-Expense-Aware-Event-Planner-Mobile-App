export const getReadableError = (err: unknown, fallback = "Something went wrong."): string => {
  if (!err) return fallback
  if (typeof err === "string") return err

  const e = err as { code?: string; message?: string }
  switch (e.code) {
    case "auth/invalid-email":
      return "Please enter a valid email address."
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password."
    case "auth/email-already-in-use":
      return "An account with this email already exists."
    case "auth/weak-password":
      return "Password must be at least 6 characters."
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection."
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later."
    default:
      return e.message || fallback
  }
}
