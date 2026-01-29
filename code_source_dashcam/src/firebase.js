// POINT DU BARÈME : Configuration Firebase (Architecture PaaS)
// Ce fichier configure Firebase Firestore et Storage pour le stockage des données

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from 'firebase/firestore';
// Storage désactivé - utilisation de Firestore uniquement (plan gratuit)
// import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDIGCjhh2bxQQuzbNTeqD5-W94PNtcAjEI",
  authDomain: "dashcam-projet.firebaseapp.com",
  projectId: "dashcam-projet",
  storageBucket: "dashcam-projet.firebasestorage.app",
  messagingSenderId: "658710940482",
  appId: "1:658710940482:web:e0edb6357b513d29b456db",
  measurementId: "G-RBV6BS56YD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics (optionnel, pour les statistiques)
const analytics = getAnalytics(app);

// POINT DU BARÈME : Initialisation Firestore (Base de données)
export const db = getFirestore(app);

// POINT DU BARÈME : Firebase Storage désactivé - Utilisation de Firestore uniquement (gratuit)
// Les images sont stockées en base64 dans Firestore au lieu de Storage
// export const storage = getStorage(app); // Désactivé - plan gratuit

export default app;

