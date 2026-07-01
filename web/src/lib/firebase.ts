/**
 * Firebase Firestore initialization
 *
 * Setup:
 * 1. Create a Firebase project at https://console.firebase.google.com
 * 2. Enable Firestore Database (production mode, choose region)
 * 3. Add a Web app in Project Settings → General → Your apps
 * 4. Copy the firebaseConfig values below from the SDK setup snippet
 *
 * Environment variables required (add to .env.local / .env.production):
 *   NEXT_PUBLIC_FIREBASE_API_KEY
 *   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
 *   NEXT_PUBLIC_FIREBASE_PROJECT_ID
 *   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
 *   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
 *   NEXT_PUBLIC_FIREBASE_APP_ID
 */

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getFirestore,
  type Firestore,
  PersistentLocalCache,
  PersistentCache,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase app (singleton — only once)
const app: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]!;

// Initialize Firestore with persistent IndexedDB cache (offline support)
// PersistentLocalCache.newerCache() uses the most recent cache implementation
// with no size limit (CACHE_SIZE_UNLIMITED) for offline-first editing
const db: Firestore = getFirestore(app, {
  localCache: PersistentLocalCache.newerCache().withSettings({
    // @ts-expect-error - CACHE_SIZE_UNLIMITED is a valid cache size setting
    cacheSizeBytes: PersistentCache.CACHE_SIZE_UNLIMITED,
  }),
});

export { db, app };
