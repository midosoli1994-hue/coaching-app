import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// الـ Config الحقيقية بتاعتك من الصورة d95e29.png
const firebaseConfig = {
  apiKey: "AIzaSyCwWfNxPbd9TkpFdGhWMYb0-hhvnULLjv8",
  authDomain: "from-fat-2-fit.firebaseapp.com",
  projectId: "from-fat-2-fit",
  storageBucket: "from-fat-2-fit.firebasestorage.app",
  messagingSenderId: "971670796275",
  appId: "1:971670796275:web:4e2d13233ed2766c774486",
  measurementId: "G-NNG6F6DYLX"
};

// تشغيل الفايربيز
const app = initializeApp(firebaseConfig);

// تصدير الخدمات علشان نستخدمها في الصفحات
export const db = getFirestore(app);
export const auth = getAuth(app);