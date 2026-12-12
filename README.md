# EventWise — Budget & Expense-Aware Event Planner

A cross-platform mobile application built with React Native, Expo, TypeScript, NativeWind, and Firebase for **ITS 2127 — Advanced Mobile Developer**.

---

## Overview

EventWise helps users plan upcoming events while tracking expenses against planned budgets in real time. Each event shows live budget utilization, remaining funds, over-budget warnings, and linked expense entries with optional receipt photos.

---

## Features

- **Authentication:** Email and password registration/login, password reset email support, auth-guarded routes, and persistent user sessions.
- **Overview Dashboard:** Active budget summary card, over-budget alerts, next upcoming event highlight, recent expenses, and an in-app alerts drawer.
- **Event Management (CRUD):** Create, edit, filter (`All`, `Upcoming`, `Over Budget`, `Completed`), search, complete, and delete events with an interactive calendar date picker.
- **Expense Ledger (CRUD):** Record expenses linked to specific events, filter by category (`Venue`, `Catering`, `Decor`, `Travel`, `Entertainment`, `Other`), and share formatted budget summaries.
- **Native Device Features:**
  - **Camera & Photo Library (`expo-image-picker`):** Attach receipt photos to expenses and set a profile picture.
  - **Local Notifications (`expo-notifications`):** Day-before event reminders configurable per event and globally in settings.
  - **System Share (`Share`):** Export and share an event or filtered expense report as text.
- **Preferences & Theme:** Supports `Auto`, `Light`, and `Dark` themes along with `LKR`, `USD`, `EUR`, and `GBP` currency formatting persisted via `AsyncStorage`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React Native, Expo SDK 58, Expo Router (Stack & Tabs) |
| Language | TypeScript |
| Styling & Icons | NativeWind (Tailwind CSS), Material Icons |
| State Management | React Context (`AuthContext`, `PlannerContext`, `ThemeContext`, `LoaderContext`) |
| Backend / Storage | Firebase Auth & Cloud Firestore (with AsyncStorage offline fallback) |
| Device APIs | `expo-image-picker`, `expo-notifications`, `AsyncStorage`, `Share` |
| Build Tooling | EAS Build (`com.shaluka.eventwise`, Android `.apk`) |

---

## Project Structure

```text
├── app.json
├── eas.json
├── firestore.rules
├── .env.example
└── src/
    ├── app/
    │   ├── _layout.tsx
    │   ├── index.tsx
    │   ├── (auth)/
    │   │   ├── _layout.tsx
    │   │   ├── login.tsx
    │   │   └── register.tsx
    │   ├── (dashboard)/
    │   │   ├── _layout.tsx
    │   │   ├── home.tsx
    │   │   ├── events.tsx
    │   │   ├── expenses.tsx
    │   │   └── profile.tsx
    │   └── event/
    │       └── [id].tsx
    ├── components/
    │   ├── BudgetProgressBar.tsx
    │   ├── CalendarPickerModal.tsx
    │   ├── EventFormModal.tsx
    │   └── ExpenseFormModal.tsx
    ├── context/
    │   ├── AuthContext.tsx
    │   ├── LoaderContext.tsx
    │   ├── PlannerContext.tsx
    │   └── ThemeContext.tsx
    ├── hooks/
    │   └── useLoader.ts
    ├── services/
    │   ├── auth.service.ts
    │   ├── firebase.ts
    │   ├── notification.service.ts
    │   └── planner.service.ts
    ├── types/
    │   └── planner.ts
    └── utils/
        ├── currency.ts
        ├── date.ts
        └── error.ts
```

---

## Getting Started

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/ShalukaRanhinda/ITS2127-Budget-Expense-Aware-Event-Planner-Mobile-App.git
cd ITS2127-Budget-Expense-Aware-Event-Planner-Mobile-App
npm install
```

### 2. Configure Firebase (Optional for Cloud Sync)

Create a `.env` file from `.env.example`:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key_here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

1. Enable **Email/Password** under **Authentication -> Sign-in method** in Firebase Console.
2. Create a **Cloud Firestore** database and apply the rules from `firestore.rules`.
3. If `.env` is not configured, the app automatically stores user sessions, events, and expenses locally using `AsyncStorage` so it can still be tested offline.

### 3. Run Locally

```bash
npx expo start
```

---

## Building the Android APK

1. Ensure you are logged in to Expo EAS (`npx eas-cli@latest login`).
2. Add your `EXPO_PUBLIC_FIREBASE_*` environment variables in EAS if using Firebase.
3. Build the Android APK using the preview profile:

```bash
npx eas-cli@latest build --platform android --profile preview
```

---

## Author

**Shaluka Ranhinda**
- Module: ITS 2127 — Advanced Mobile Developer
- GitHub: [@ShalukaRanhinda](https://github.com/ShalukaRanhinda)
