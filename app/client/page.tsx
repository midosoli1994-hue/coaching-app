"use client";

import { useState, useEffect } from "react";
import { db, auth } from "../firebase"; 
import { collection, addDoc, query, orderBy, onSnapshot, doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function ClientDashboard() {
  const [dietMeals, setDietMeals] = useState<string[]>(["جاري تحميل خطتك الغذائية..."]);
  const [workoutExercises, setWorkoutExercises] = useState<string[]>(["جاري تحميل تمارينك..."]);
  const [calories, setCalories] = useState("0");
  const [workoutName, setWorkoutName] = useState("يوم راحة");
  const [clientFoodLog, setClientFoodLog] = useState("");
  const [weight, setWeight] = useState("");
  const [chestSize, setChestSize] = useState("");
  const [armSize, setArmSize] = useState("");
  const [waistSize, setWaistSize] = useState("");
  const [thighSize, setThighSize] = useState("");
  const [base64Image, setBase64Image] = useState(""); 
  const [progressLog, setProgressLog] = useState<any[]>([]);
  const [userData, setUserData] = useState({ name: "البطل", phone: "" });

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const uData = userDoc.data() as any;
          setUserData({ name: uData.name, phone: uData.phone });
          onSnapshot(doc(db, "plans", uData.name), (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              if (data.meals) setDietMeals(data.meals);
              if (data.calories) setCalories(data.calories);
              if (data.exercises) setWorkoutExercises(data.exercises);
              if (data.workoutName) setWorkoutName(data.workoutName);
            }
          });
        }
      }
    });
    const progressQuery = query(collection(db, "weights"), orderBy("createdAt", "desc"));
    const unsubProgress = onSnapshot(progressQuery, (snapshot) => {
      const logData = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setProgressLog(logData);
    });
    return () => { unsubscribeAuth(); unsubProgress(); };
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setBase64Image(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleLogFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientFoodLog.trim()) return;
    try {
      const formattedDate = new Date().toLocaleDateString("ar-EG", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
      await addDoc(collection(db, "foodLogs"), {
        playerName: userData.name, playerPhone: userData.phone, date: formattedDate, foodEaten: clientFoodLog, createdAt: new Date()
      });
      setClientFoodLog("");
      alert("تم إرسال تحديث أكلك للكوتش بنجاح! 🍎🔥");
    } catch (error) { alert("حدث خطأ أثناء إرسال تحديث الأكل"); }
  };

  const handleLogProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    try {
      const formattedDate = new Date().toLocaleDateString("ar-EG", { day: "numeric", month: "long" });
      await addDoc(collection(db, "weights"), {
        playerName: userData.name, playerPhone: userData.phone, date: formattedDate, w: `${weight} كجم`,
        chest: chestSize ? `${chestSize} سم` : "—", arm: armSize ? `${armSize} سم` : "—",
        waist: waistSize ? `${waistSize} سم` : "—", thigh: thighSize ? `${thighSize} سم` : "—",
        photo: base64Image || "لا يوجد صورة", createdAt: new Date(),
      });
      setWeight(""); setChestSize(""); setArmSize(""); setWaistSize(""); setThighSize(""); setBase64Image("");
      alert("عاش يا بطل! تم إرسال التحديث بنجاح 🔥");
    } catch (error) { alert("حدث خطأ أثناء حفظ التحديث."); }
  };

  return (
    <div className="flex min-h-screen bg-zinc-950 text-white font-sans" dir="rtl">
      <div className="max-w-5xl w-full mx-auto p-6 space-y-8">
        <header className="flex justify-between items-center border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold">عاش يا بطل ({userData.name}) 👋</h1>
            <p className="text-zinc-400 text-sm mt-1">رقم الهاتف: {userData.phone}</p>
          </div>
          <a href="/" className="text-sm px-4 py-2 bg-zinc-900 border border-zinc-800 hover:text-red-400 rounded-lg transition-colors">تسجيل الخروج</a>
        </header>

        {/* خطة الكوتش */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 shadow-lg">
            <h2 className="text-lg font-bold text-sky-400 mb-4">📋 خطة الوجبات ({calories} كالوري)</h2>
            <ul className="space-y-3 text-sm">{dietMeals.map((meal, i) => <li key={i} className="bg-zinc-950 p-3 rounded border border-zinc-800/50 text-zinc-200">{meal}</li>)}</ul>
          </div>
          <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 shadow-lg">
            <h2 className="text-lg font-bold text-sky-400 mb-4">💪 تمارينك الحالية ({workoutName})</h2>
            <ul className="space-y-3 text-sm">{workoutExercises.map((ex, i) => <li key={i} className="bg-zinc-950 p-3 rounded border border-zinc-800/50 text-zinc-200">{ex}</li>)}</ul>
          </div>
        </div>

        {/* مكتبة التمارين المدمجة */}
        <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
          <h2 className="text-lg font-bold text-sky-400 mb-4 border-b border-zinc-800 pb-2">🎥 مكتبة التمارين</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { title: "Core & Abs", url: "https://www.youtube.com/playlist?list=PLRBI3HVWgK4OaRgJQFk3y_7sOqmDzqemE" },
              { title: "Shoulders", url: "https://www.youtube.com/playlist?list=PLRBI3HVWgK4Pk8fh2VVba19e89xhRlD1f" },
              { title: "Legs", url: "https://youtube.com/playlist?list=PLRBI3HVWgK4OnDIppJE7V9gX2cPtEQFUw&si=Fc4GsmBqBsVnIhcI" },
              { title: "Arms", url: "https://youtube.com/playlist?list=PLRBI3HVWgK4OGb89d9IJAf7sCxQrvt5ir&si=dIQpQctAFufVuFRG" },
              { title: "Chest", url: "https://youtube.com/playlist?list=PLRBI3HVWgK4Mi2KT2i4Q49fE9BqFJhi_4&si=fOpDqcL01cGSD3WX" },
              { title: "Back", url: "https://youtube.com/playlist?list=PLRBI3HVWgK4OZOkCpRaTFLZW56VEl6Xqu&si=YWVST8k58oxmB9b1" }
            ].map((item, i) => (
              <a key={i} href={item.url} target="_blank" className="bg-zinc-950 p-3 rounded border border-zinc-800 hover:border-sky-500 text-center text-xs font-bold transition-all">
                {item.title} ↗
              </a>
            ))}
          </div>
        </div>

        {/* سكشن التحديثات */}
        <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 shadow-lg">
          <h3 className="text-base font-bold mb-3 text-amber-400">🍎 تحديث الأكل اليومي</h3>
          <form onSubmit={handleLogFood} className="flex gap-2">
            <input value={clientFoodLog} onChange={(e) => setClientFoodLog(e.target.value)} className="flex-1 p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm" placeholder="اكتب وجباتك..." />
            <button type="submit" className="px-6 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold rounded-lg text-sm">إرسال</button>
          </form>
        </div>

        {/* سكشن المقاسات والأرشيف (نفس اللي عندك) */}
        {/* ... (باقي كود المقاسات والأرشيف) ... */}
      </div>
    </div>
  );
}