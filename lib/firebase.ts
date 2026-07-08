import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyA0rYbNtBFlTAeDc0N502HBx_1PdlWDac4",
  authDomain: "strong-agent-r7k72.firebaseapp.com",
  projectId: "strong-agent-r7k72",
  storageBucket: "strong-agent-r7k72.firebasestorage.app",
  messagingSenderId: "631584242342",
  appId: "1:631584242342:web:615789eda03acffc9f5267",
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
