"use client";

import { useState, useEffect } from "react";
import { db } from "../firebase";
import { doc, setDoc, collection, query, orderBy, onSnapshot } from "firebase/firestore";

export default function CoachDashboard() {
  const [selectedPlayer, setSelectedPlayer] = useState("أحمد علي");
  const [calories, setCalories] = useState("2200");
  const [workoutName, setWorkoutName] = useState("تمرين ظهر وباي");

  // المصفوفة المرنة للوجبات والتمارين (تكتبها وتعدلها مانيوال بالكامل)
  const [meals, setMeals] = useState<string[]>([
    "الوجبة 1: 4 بياض بيض + 50ج شوفان باللبن",
    "الوجبة 2: 200ج صدور دجاج + 150ج رز بسمتي + سلطة"
  ]);
  
  const [exercises, setExercises] = useState<string[]>([
    "تجميع ضهر عالي (Lat Pulldown) - 4 مجاميع × 12 تكرار"
  ]);

  const [liveWeights, setLiveWeights] = useState<any[]>([]);
  const [foodLogs, setFoodLogs] = useState<any[]>([]);
  
  // مصفوفة لتخزين أسماء اللاعبين الديناميكية لمنع الثبات
  const [playerNames, setPlayerNames] = useState<string[]>(["أحمد علي", "محمد مصطفى"]);

  // قراءة الأوزان والمقاسات والصور لايف واستخراج أسماء اللاعبين منها ديناميكياً
  useEffect(() => {
    const q = query(collection(db, "weights"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const weightsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLiveWeights(weightsData);

      // استخراج الأسماء الفريدة للاعبين اللي سجلوا تحديثات عشان تظهر في القائمة فوراً
      const names = weightsData.map((item: any) => item.playerName).filter(Boolean);
      const uniqueNames = Array.from(new Set(names));
      
      // لو فيه أسماء جديدة ضيفها للقائمة الافتراضية
      if (uniqueNames.length > 0) {
        setPlayerNames(uniqueNames);
        // اجعل الاختيار التلقائي هو أول لاعب في القائمة ديناميكياً
        if (!uniqueNames.includes(selectedPlayer)) {
          setSelectedPlayer(uniqueNames[0]);
        }
      }
    });
    return () => unsubscribe();
  }, [selectedPlayer]);

  // قراءة تقارير الأكل اليومية لايف
  useEffect(() => {
    const qFood = query(collection(db, "foodLogs"), orderBy("createdAt", "desc"));
    const unsubscribeFood = onSnapshot(qFood, (snapshot) => {
      const foodData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setFoodLogs(foodData);
    });
    return () => unsubscribeFood();
  }, []);

  // دالة لإضافة خانة وجبة جديدة مانيوال
  const addMealField = () => setMeals([...meals, ""]);
  
  // دالة لتحديث نص وجبة معينة أثناء الكتابة مانيوال
  const handleMealChange = (index: number, value: string) => {
    const updatedMeals = [...meals];
    updatedMeals[index] = value;
    setMeals(updatedMeals);
  };

  // دالة لحذف وجبة معينة
  const removeMealField = (index: number) => {
    setMeals(meals.filter((_, i) => i !== index));
  };

  // دالة لإضافة خانة تمرين جديدة مانيوال
  const addExerciseField = () => setExercises([...exercises, ""]);

  // دالة لتحديث نص تمرين معين مانيوال
  const handleExerciseChange = (index: number, value: string) => {
    const updatedExercises = [...exercises];
    updatedExercises[index] = value;
    setExercises(updatedExercises);
  };

  // دالة لحذف تمرين معين
  const removeExerciseField = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  // إرسال الخطة كاملة ومرنة للفايربيز
  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, "plans", selectedPlayer), {
        calories,
        meals: meals.filter(m => m.trim() !== ""), 
        workoutName,
        exercises: exercises.filter(ex => ex.trim() !== ""), 
        updatedAt: new Date(),
      });
      alert(`تم تحديث خطة البطل ${selectedPlayer} بنجاح وتحكم كامل! 🚀`);
    } catch (error) {
      alert("حدث خطأ أثناء إرسال البيانات.");
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-950 text-white font-sans" dir="rtl">
      <div className="max-w-7xl w-full mx-auto p-6 space-y-8">
        
        {/* الهيدر */}
        <header className="flex justify-between items-center border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-sky-400">مطبخ الكوتش - لوحة التحكم الكاملة 🎯</h1>
            <p className="text-zinc-400 text-sm mt-1">أضف، احذف، وعدل الجداول التدريبية والغذائية بحرية مطلقة</p>
          </div>
          <a href="/" className="text-sm px-4 py-2 bg-zinc-900 border border-zinc-800 hover:text-red-400 rounded-lg transition-colors">
            تسجيل الخروج
          </a>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* فورم تعديل الخطة المرن وبداخله تقارير الأكل */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 shadow-xl space-y-6">
              <h2 className="text-lg font-bold border-b border-zinc-800 pb-2 text-sky-400">✍️ برمجة خطة البطل</h2>
              
              <form onSubmit={handleUpdatePlan} className="space-y-6">
                {/* اختيار اللاعب والسعرات */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <label className="block text-xs text-zinc-400 mb-1">اللاعب المستهدف</label>
                    <select 
                      value={selectedPlayer}
                      onChange={(e) => setSelectedPlayer(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-sky-400 text-sm"
                    >
                      {playerNames.map((name, i) => (
                        <option key={i} value={name}>{name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">إجمالي السعرات (Calories)</label>
                    <input
                      type="number" value={calories} onChange={(e) => setCalories(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-sky-400 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">اسم يوم التمرين</label>
                    <input
                      type="text" value={workoutName} onChange={(e) => setWorkoutName(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-sky-400 text-sm"
                    />
                  </div>
                </div>

                {/* قسم إدارة الوجبات مانيوال */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-zinc-300">🍎 الوجبات الغذائية:</h3>
                    <button type="button" onClick={addMealField} className="text-xs px-2.5 py-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded hover:bg-sky-500/20 transition-colors">
                      + إضافة وجبة جديدة
                    </button>
                  </div>
                  {meals.map((meal, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <span className="text-xs text-zinc-500 w-14">وجبة {index + 1}</span>
                      <input
                        type="text" value={meal} onChange={(e) => handleMealChange(index, e.target.value)}
                        placeholder="اكتب مكونات الوجبة هنا..."
                        className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-400"
                      />
                      <button type="button" onClick={() => removeMealField(index)} className="p-2 text-zinc-500 hover:text-red-400 text-sm">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                {/* قسم إدارة التمارين مانيوال وبحرية كاملة */}
                <div className="space-y-3 border-t border-zinc-800/60 pt-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-zinc-300">💪 الجدول التدريبي (مانيوال):</h3>
                    <button type="button" onClick={addExerciseField} className="text-xs px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded hover:bg-emerald-500/20 transition-colors">
                      + إضافة تمرين جديد
                    </button>
                  </div>
                  {exercises.map((exercise, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <span className="text-xs text-zinc-500 w-14">تمرين {index + 1}</span>
                      <input
                        type="text" value={exercise} onChange={(e) => handleExerciseChange(index, e.target.value)}
                        placeholder="اكتب اسم التمرين، المجاميع، والتكرارات مانيوال..."
                        className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400"
                      />
                      <button type="button" onClick={() => removeExerciseField(index)} className="p-2 text-zinc-500 hover:text-red-400 text-sm">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <button type="submit" className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-zinc-950 font-bold rounded-lg transition-colors shadow-lg text-sm">
                  تحديث خطة البطل الحالية لايف ⚡
                </button>
              </form>
            </div>

            {/* تقارير الأكل اليومية من الأبطال */}
            <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 shadow-xl space-y-3">
              <h3 className="text-base font-bold text-amber-400 border-b border-zinc-800 pb-2">🥗 تقارير الأكل اليومية من الأبطال</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {foodLogs.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">لا توجد تقارير أكل مرسلة اليوم بعد.</p>
                ) : (
                  foodLogs.map((log) => (
                    <div key={log.id} className="bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                      <div className="flex justify-between text-xs text-zinc-400 mb-1">
                        <span className="font-bold text-white">{log.playerName} ({log.playerPhone || "بدون رقم"})</span>
                        <span>{log.date}</span>
                      </div>
                      <p className="text-xs text-zinc-300 bg-zinc-900/50 p-2 rounded border border-zinc-800/30 whitespace-pre-wrap">{log.foodEaten}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* شاشة متابعة الأوزان الحية المطور: يعرض الأوزان + القياسات + الـ 3 صور */}
          <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 shadow-xl lg:col-span-1 space-y-4">
            <h2 className="text-lg font-bold border-b border-zinc-800 pb-2 text-emerald-400">📈 تحديثات الأوزان والقياسات</h2>
            <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
              {liveWeights.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-8">في انتظار تسجيل الأوزان...</p>
              ) : (
                liveWeights.map((weightItem) => (
                  <div key={weightItem.id} className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-white">{weightItem.playerName || "أحمد علي"}</span>
                      <span className="text-xs text-zinc-500">{weightItem.date}</span>
                    </div>
                    
                    <div className="text-left">
                      <span className="inline-block text-xs font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                        {weightItem.w}
                      </span>
                    </div>

                    {/* عرض المقاسات إذا وجدت */}
                    {(weightItem.chest || weightItem.back || weightItem.waist) && (
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-zinc-900 p-2 rounded border border-zinc-800/40 text-zinc-400">
                        {weightItem.chest && <div>صدر: <span className="text-white font-bold">{weightItem.chest}</span></div>}
                        {weightItem.back && <div>ظهر: <span className="text-white font-bold">{weightItem.back}</span></div>}
                        {weightItem.armRight && <div>باي يمين: <span className="text-white font-bold">{weightItem.armRight}</span></div>}
                        {weightItem.armLeft && <div>باي يسار: <span className="text-white font-bold">{weightItem.armLeft}</span></div>}
                        {weightItem.waist && <div>خصر: <span className="text-white font-bold">{weightItem.waist}</span></div>}
                        {weightItem.thighRight && <div>فخذ يمين: <span className="text-white font-bold">{weightItem.thighRight}</span></div>}
                        {weightItem.thighLeft && <div>فخذ يسار: <span className="text-white font-bold">{weightItem.thighLeft}</span></div>}
                      </div>
                    )}

                    {/* عرض الـ 3 صور المرفوعة من الكلاينت تحت المقاسات مباشرة */}
                    <div className="grid grid-cols-3 gap-1 pt-1 border-t border-zinc-900">
                      {weightItem.photoFront && weightItem.photoFront !== "لا يوجد" && (
                        <div className="text-center">
                          <span className="text-[9px] text-zinc-500 block mb-0.5">أمامية</span>
                          <img src={weightItem.photoFront} alt="أمامية" className="w-full aspect-[3/4] object-cover rounded border border-zinc-800 h-16"/>
                        </div>
                      )}
                      {weightItem.photoSide && weightItem.photoSide !== "لا يوجد" && (
                        <div className="text-center">
                          <span className="text-[9px] text-zinc-500 block mb-0.5">جانبية</span>
                          <img src={weightItem.photoSide} alt="جانبية" className="w-full aspect-[3/4] object-cover rounded border border-zinc-800 h-16"/>
                        </div>
                      )}
                      {weightItem.photoBack && weightItem.photoBack !== "لا يوجد" && (
                        <div className="text-center">
                          <span className="text-[9px] text-zinc-500 block mb-0.5">خلفية</span>
                          <img src={weightItem.photoBack} alt="خلفية" className="w-full aspect-[3/4] object-cover rounded border border-zinc-800 h-16"/>
                        </div>
                      )}
                    </div>

                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}