import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyAaLyGjo7ebcNTug5nHfdX4Bcjxp1vWEqE",
  authDomain: "reuni-kelas.firebaseapp.com",
  projectId: "reuni-kelas",
  storageBucket: "reuni-kelas.firebasestorage.app",
  messagingSenderId: "642096186801",
  appId: "1:642096186801:web:1ca5c368649c5b59eb2990",
  measurementId: "G-5KPJLTZ24H"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firestore
export const db = getFirestore(app)
