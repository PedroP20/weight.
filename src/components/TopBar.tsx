"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface TopBarProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
}

export function TopBar({ title, subtitle, showBack = false }: TopBarProps) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-3 pb-4 mb-4 border-b border-gray-200/60 pt-2">
      {showBack && (
        <button
          type="button"
          onClick={() => router.back()}
          className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-[#010100] hover:bg-gray-100 transition-colors shadow-xs cursor-pointer active:scale-95 shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}
      <div>
        <h1 className="text-2xl font-black text-[#010100] leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 font-medium">{subtitle}</p>}
      </div>
    </div>
  );
}