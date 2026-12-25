import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);

// Auth is needed immediately on every page: the router cannot decide between
// the landing page and the dashboard until the auth state is known.
export const auth = getAuth(app);

/**
 * Firestore, loaded on first use.
 *
 * Nothing reads the database until someone is signed in, but a static import
 * here put the whole Firestore SDK on the critical path for anonymous visitors
 * to the landing page. Importing it lazily keeps it out of the entry chunk.
 * The promise is memoised, so the module is fetched and the instance created
 * exactly once however many calls race for it.
 */
let dbPromise = null;
export function getDb() {
  if (!dbPromise) {
    dbPromise = import("firebase/firestore").then(({ getFirestore }) => getFirestore(app));
  }
  return dbPromise;
}

/** The Firestore module itself, for callers that need its helpers. */
export function getFirestoreApi() {
  return import("firebase/firestore");
}
