// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

// Firebase Config
const firebaseConfig = {

  apiKey: "AIzaSyALpM6ckd74ydDf04rF1ZUm1UQoeP2uQb8",

  authDomain: "ty-project-7b588.firebaseapp.com",

  projectId: "ty-project-7b588",

  storageBucket: "ty-project-7b588.firebasestorage.app",

  messagingSenderId: "651023813627",

  appId: "1:651023813627:web:d7d9cf7acbebb580d2595e"

};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export
export const auth = getAuth(app);
export const db = getFirestore(app);