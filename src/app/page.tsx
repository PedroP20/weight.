"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getDashboardSummary,
  DashboardSummary,
} from "@/actions/dashboard-actions";
import { getWorkouts } from "@/actions/workout-actions";
import { useWorkoutStore, WorkoutToStart } from "@/store/useWorkoutStore";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  Flame,
  Play,
  Dumbbell,
  Trophy,
  Calendar,
  ArrowRight,
  Activity,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function HomePage() {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [allWorkouts, setAllWorkouts] = useState<WorkoutToStart[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const startWorkout = useWorkoutStore((state) => state.startWorkout);

  useEffect(() => {
    Promise.all([getDashboardSummary(), getWorkouts()]).then(
      ([sumData, workoutsData]) => {
        setSummary(sumData);
        setAllWorkouts(workoutsData as unknown as WorkoutToStart[]);
        setIsLoading(false);
      },
    );
  }, []);

  function handleQuickStart(workoutId: string) {
    const targetWorkout = allWorkouts.find((w) => w.id === workoutId);
    if (targetWorkout) {
      startWorkout(targetWorkout);
      toast.success(`Iniciando ${targetWorkout.name}! 🔥`);
      router.push("/workout/live");
    } else {
      router.push("/workout/select");
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black tracking-wider uppercase text-[#652F8D]">
            Bem-vindo de volta
          </span>
          <h1 className="text-3xl font-black text-[#010100]">Weight.</h1>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-[#652F8D]/10 flex items-center justify-center text-[#652F8D]">
          <Activity className="w-6 h-6 stroke-[2.5]" />
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-xs text-gray-400 font-medium">
          Carregando seu progresso...
        </div>
      ) : (
        <>
          {/* Banner de Sequência (Streak) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#010100] text-white p-6 rounded-3xl shadow-lg relative overflow-hidden flex items-center justify-between"
          >
            <div className="space-y-1 z-10">
              <div className="flex items-center gap-1.5 text-[#E0E330] text-xs font-black uppercase tracking-wide">
                <Flame className="w-4 h-4 fill-current" /> Consistência
              </div>
              <h2 className="text-2xl font-black">
                {summary?.streak || 0} {summary?.streak === 1 ? "dia" : "dias"}{" "}
                seguidos
              </h2>
              <p className="text-xs text-gray-400 font-medium">
                {(summary?.streak ?? 0) > 0
                  ? "Excelente! Mantenha o foco para não quebrar a série."
                  : "Treine hoje para iniciar uma nova sequência!"}
              </p>
            </div>
            <div className="w-16 h-16 rounded-full bg-[#E0E330]/20 flex items-center justify-center text-[#E0E330] z-10 font-black text-xl">
              🔥
            </div>
            {/* Efeito de brilho ao fundo */}
            <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-[#652F8D]/40 rounded-full blur-2xl" />
          </motion.div>

          {/* Botão de Ação Rápida de Alto Contraste (#E0E330) */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Sugestão para Hoje
            </span>
            {summary?.nextWorkout ? (
              <motion.div whileTap={{ scale: 0.98 }}>
                <Button
                  onClick={() => handleQuickStart(summary.nextWorkout!.id)}
                  className="w-full h-20 rounded-3xl bg-[#E0E330] hover:bg-[#d4d72d] text-[#010100] p-5 shadow-md flex items-center justify-between border border-[#E0E330]/50 transition-all"
                >
                  <div className="text-left space-y-0.5">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-[#010100] text-[#E0E330] rounded-full">
                      {summary.nextWorkout.division || "Próximo Treino"}
                    </span>
                    <h3 className="text-lg font-black block mt-1">
                      🚀 Iniciar: {summary.nextWorkout.name}
                    </h3>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#010100] text-[#E0E330] flex items-center justify-center shadow-sm">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </div>
                </Button>
              </motion.div>
            ) : (
              <Link href="/workouts/new" className="block">
                <Button className="w-full h-16 rounded-3xl bg-[#E0E330] text-[#010100] font-black text-sm shadow-md hover:bg-[#d4d72d] flex items-center justify-center gap-2">
                  <Dumbbell className="w-5 h-5" /> Criar Meu Primeiro Treino
                </Button>
              </Link>
            )}
          </div>

          {/* Grid de Resumo Semanal e Último Treino */}
          <div className="grid grid-cols-2 gap-3">
            {/* Card Volume Semanal */}
            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-[10px] font-bold uppercase">
                  Volume Semanal
                </span>
                <Trophy className="w-4 h-4 text-[#652F8D]" />
              </div>
              <p className="text-xl font-black text-[#010100]">
                {summary?.weeklyVolume || 0}{" "}
                <span className="text-xs font-normal">kg</span>
              </p>
              <span className="text-[11px] font-medium text-gray-400 block">
                {summary?.weeklySessionsCount || 0} treinos concluídos
              </span>
            </div>

            {/* Card Último Treino */}
            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-[10px] font-bold uppercase">
                  Último Treino
                </span>
                <Calendar className="w-4 h-4 text-[#E0E330]" />
              </div>
              {summary?.lastSession ? (
                <>
                  <p className="text-sm font-black text-[#010100] truncate">
                    {summary.lastSession.workoutName}
                  </p>
                  <span className="text-[11px] font-medium text-gray-400 block">
                    {summary.lastSession.date} • {summary.lastSession.volume} kg
                  </span>
                </>
              ) : (
                <p className="text-xs font-bold text-gray-400 py-2">
                  Nenhum registro
                </p>
              )}
            </div>
          </div>

          {/* Atalhos Rápidos para Rotinas */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-[#010100]">
                Minhas Rotinas
              </h3>
              <Link
                href="/workout/select"
                className="text-xs font-bold text-[#652F8D] flex items-center gap-0.5 hover:underline"
              >
                Ver todas <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {allWorkouts.slice(0, 3).map((w) => (
                <div
                  key={w.id}
                  onClick={() => handleQuickStart(w.id)}
                  className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-[#652F8D] transition-all active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F7F4F9] flex items-center justify-center text-[#652F8D]">
                      <Dumbbell className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#010100]">
                        {w.name}
                      </h4>
                      <span className="text-[11px] text-gray-400 font-medium">
                        {w.workoutExercises?.length || 0} exercícios
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#652F8D] bg-[#F7F4F9] px-3 py-1 rounded-lg">
                    Treinar
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
