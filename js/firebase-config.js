// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDjk_iFb0H-mENz8BiZ_OGihwcf5DeE4LM",
  authDomain: "campus-trade-a503d.firebaseapp.com",
  projectId: "campus-trade-a503d",
  storageBucket: "campus-trade-a503d.firebasestorage.app",
  messagingSenderId: "311969538189",
  appId: "1:311969538189:web:1ecefe06ca33211c4c82c4"
};

firebase.initializeApp(firebaseConfig);
const db   = firebase.firestore();
const auth = firebase.auth();
