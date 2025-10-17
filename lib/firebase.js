import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB5viQGWrTsuAdOEM21MhmrX4RPq8kHVNs",
  authDomain: "budgetbuddy-a428a.firebaseapp.com",
  projectId: "budgetbuddy-a428a",
  storageBucket: "budgetbuddy-a428a.firebasestorage.app",
  messagingSenderId: "840681785965",
  appId: "1:840681785965:web:e442b0041de93725ab8d64",
  measurementId: "G-VZ9DN2NY8G"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);

export default app;