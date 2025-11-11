// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';
import { getAnalytics } from "firebase/analytics";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD0KIGROb12pP40Ewf8CkNmCoy3aYxreWg",
  authDomain: "team-5521c.firebaseapp.com",
  databaseURL: "https://team-5521c-default-rtdb.firebaseio.com",
  projectId: "team-5521c",
  storageBucket: "team-5521c.firebasestorage.app",
  messagingSenderId: "1000646065117",
  appId: "1:1000646065117:web:ffe5d66a5027ce063fd434",
  measurementId: "G-41SW3XHH38"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);


// Get references to Firebase services that the app uses
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);