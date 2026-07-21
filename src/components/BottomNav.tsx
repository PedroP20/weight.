"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Dumbbell, Activity, History, BarChart2 } from "lucide-react"; // 
import { motion } from "framer-motion"; // [cite: 40, 62]

// Define as rotas principais e seus respectivos ícones 
const navItems = [
  { name: "Início", href: "/", icon: Home },
  { name: "Treinos", href: "/workouts", icon: Dumbbell },
  { name: "Treinar", href: "/workout/live", icon: Activity, isSpecial: true },
  { name: "Histórico", href: "/history", icon: History },
  { name: "Evolução", href: "/analytics", icon: BarChart2 },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-t border-gray-200 px-4 py-2">
      <ul className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <li key={item.href} className="relative">
              <Link
                href={item.href}
                className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-colors ${
                  isActive ? "text-[#652F8D]" : "text-gray-400 hover:text-gray-600"
                }`} // [cite: 38]
              >
                {/* Indicador animado com Framer Motion para a aba ativa [cite: 62] */}
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-[#652F8D]/10 rounded-xl -z-10" // [cite: 38]
                    transition={{ type: "spring", stiffness: 380, damping: 30 }} // [cite: 30, 32, 62]
                  />
                )}

                {/* Destaque especial para o botão de "Treinar" (Sessão Ativa) */}
                {item.isSpecial ? (
                  <div className="flex items-center justify-center w-12 h-12 bg-[#E0E330] text-[#010100] rounded-full shadow-md transform -translate-y-2">
                    <Icon className="w-6 h-6 stroke-[2.5]" />
                  </div>
                ) : (
                  <>
                    <Icon className="w-6 h-6" />
                    <span className="text-[10px] font-medium mt-1">{item.name}</span>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}