
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDMb9DfOeCXW8Jx6jChbo4yDnoqvY2p74A",
  authDomain: "studypulse-7012b.firebaseapp.com",
  projectId: "studypulse-7012b",
  storageBucket: "studypulse-7012b.firebasestorage.app",
  messagingSenderId: "305845323568",
  appId: "1:305845323568:web:a5f9c7a7d80778677a2af5",
  measurementId: "G-RK2NTE0D9H",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
