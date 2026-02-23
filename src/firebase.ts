// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyABEG_zKiM5OItx6lyA79N3vwNRObRg6jI",
    authDomain: "ftrack-c40d6.firebaseapp.com",
    projectId: "ftrack-c40d6",
    storageBucket: "ftrack-c40d6.firebasestorage.app",
    messagingSenderId: "808820417012",
    appId: "1:808820417012:web:8bb0c694289aba6fb919a1",
    measurementId: "G-SE5RNW15FY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider, analytics };
