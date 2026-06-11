"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<"coach" | "client">("coach");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // التحويل التلقائي بناءً على دور المستخدم (كوتش أو مشترك)
    if (role === "coach") {
      router.push("/coach");
    } else {
      router.push("/client");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-6 text-white" dir="rtl">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-zinc-900 p-8 border border-zinc-800 shadow-xl">
        
        {/* اللوجو والعنوان */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.3)]">
            FROM FAT 2 FIT
          </h1>
          <p className="mt-2 text-sm text-zinc-400">منصة التدريب والمتابعة الذكية</p>
        </div>

        {/* أزرار اختيار نوع المستخدم */}
        <div className="flex gap-4 p-1 bg-zinc-950 rounded-lg border border-zinc-800">
          <button
            type="button"
            onClick={() => setRole("coach")}
            className={`flex-1 py-2 text-center text-sm font-medium rounded-md transition-all ${
              role === "coach" ? "bg-sky-500 text-zinc-950 font-bold shadow-lg" : "text-zinc-400 hover:text-white"
            }`}
          >
            أنا كوتش (Coach)
          </button>
          <button
            type="button"
            onClick={() => setRole("client")}
            className={`flex-1 py-2 text-center text-sm font-medium rounded-md transition-all ${
              role === "client" ? "bg-sky-500 text-zinc-950 font-bold shadow-lg" : "text-zinc-400 hover:text-white"
            }`}
          >
            أنا مشترك (Client)
          </button>
        </div>

        {/* فورمة تسجيل الدخول */}
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">البريد الإلكتروني</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-sky-400 transition-colors text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">كلمة المرور</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-sky-400 transition-colors text-left"
            />
          </div>

          {/* زر تسجيل الدخول */}
          <button
            type="submit"
            className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-zinc-950 font-bold rounded-lg transition-colors shadow-lg shadow-sky-500/20"
          >
            تسجيل الدخول كـ {role === "coach" ? "كوتش" : "مشترك"}
          </button>
        </form>

      </div>
    </div>
  );
}