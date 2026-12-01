
import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";

import { getAuth } from
    "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

import { getFirestore } from
    "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";    

const firebaseConfig = {
    apiKey: "AIzaSyD2a2t7rCL9AMfooZ730m-He5Wnde7ddrc",
    authDomain: "smartvehicle-babc2.firebaseapp.com",
    projectId: "smartvehicle-babc2",
    storageBucket: "smartvehicle-babc2.firebasestorage.app",
    messagingSenderId: "196776274072",
    appId: "1:196776274072:web:839bd5a519fe3d8dcd48ed",
    measurementId: "G-MP8PQPT093"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);