"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  CACHE_SIZE_UNLIMITED,
  connectFirestoreEmulator,
  getFirestore,
  persistentLocalCache,
  type Firestore,
} from "firebase/firestore";
import {
  connectAuthEmulator,
  getAuth,
  type Auth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

const auth: Auth = getAuth(app);

const db: Firestore = getFirestore(app, {
  localCache: persistentLocalCache(),
  cacheSizeBytes: CACHE_SIZE_UNLIMITED,
});

let emulatorsConnected = false;

function connectEmulators(): void {
  if (emulatorsConnected || typeof window === "undefined") return;

  const { hostname } = window.location;
  const useEmulators =
    process.env.NEXT_PUBLIC_FIREBASE_USE_EMULATORS === "true" ||
    hostname === "localhost" ||
    hostname === "127.0.0.1";

  if (!useEmulators) return;

  try {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
  } catch (_error) {
    // Already connected or auth emulator unavailable.
  }

  try {
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  } catch (_error) {
    // Already connected or firestore emulator unavailable.
  }

  emulatorsConnected = true;
}

connectEmulators();

export { app, auth, db };
