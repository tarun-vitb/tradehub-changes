/**
 * Firebase Configuration (Modular v9+)
 * Environment-safe initialization using Vite's import.meta.env
 * 
 * ⚠️ SECURITY: Never commit .env files with real credentials
 * Use .env.local for development (git-ignored)
 * Use CI/CD secrets for production deployment
 */

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Validate required environment variables
const requiredEnv = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
];

requiredEnv.forEach((env) => {
  if (!import.meta.env[env]) {
    console.warn(`⚠️ Missing environment variable: ${env}`);
  }
});

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Check if Firebase config is valid (all required fields present)
const hasValidConfig = firebaseConfig.apiKey && 
                       firebaseConfig.authDomain && 
                       firebaseConfig.projectId &&
                       firebaseConfig.storageBucket &&
                       firebaseConfig.messagingSenderId &&
                       firebaseConfig.appId;

// Initialize Firebase only if config is valid
let app = null;
let auth = null;
let db = null;
let storage = null;

if (hasValidConfig) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
  } catch (error) {
    console.error('Firebase initialization error:', error);
    console.warn('⚠️ Firebase features will not work until environment variables are configured. See .env.example');
  }
} else {
  console.warn('⚠️ Firebase environment variables not configured. App will run in demo mode with mock data.');
  console.warn('⚠️ To enable Firebase, create .env.local with your Firebase credentials. See README_FIREBASE.md');
}

// Export Firebase services (may be null if not initialized)
export { app, auth, db, storage };

// Initialize Analytics only if supported (not in SSR/Node.js environments)
let analytics = null;
if (app && typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { analytics };

// Optional: Enable offline persistence (useful for mobile-like experiences)
// ⚠️ Note: Enables local caching, but requires careful sync handling
// import { enableIndexedDbPersistence } from "firebase/firestore";
// enableIndexedDbPersistence(db).catch((err) => {
//   if (err.code === "failed-precondition") {
//     console.warn("Multiple tabs open, persistence disabled");
//   } else if (err.code === "unimplemented") {
//     console.warn("Browser doesn't support persistence");
//   }
// });