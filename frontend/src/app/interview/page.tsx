"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

export default function InterviewLaunchRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const role = params.get("role")?.trim() || "";
      const topic = params.get("topic")?.trim() || params.get("focus")?.trim() || "";
      const nextParams = new URLSearchParams();
      if (role) nextParams.set("role", role);
      if (topic) nextParams.set("focus", topic);
      const qs = nextParams.toString();
      router.replace(qs ? `/upload?${qs}` : "/upload");
    } catch {
      router.replace("/upload");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-sans">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-3 text-xs font-extrabold text-slate-700">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center animate-pulse">
          <Sparkles className="w-4 h-4" />
        </div>
        <span>Preparing targeted mock interview setup...</span>
      </div>
    </div>
  );
}
