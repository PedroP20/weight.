"use client";

import { useState, useEffect } from "react";
import { getWorkouts, deleteWorkout } from "@/actions/workout-actions";
import { Button } from "@/components/ui/button";
import { Dumbbell, Plus, BookOpen, Play, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWorkoutStore, WorkoutToStart } from "@/store/useWorkoutStore";
import { toast } from "sonner";
import { TopBar } from "@/components/TopBar";

interface WorkoutItem extends WorkoutToStart {
  division?: string | null;
}

export default function WorkoutsPage() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState<WorkoutItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const startWorkout = useWorkoutStore((state) => state.startWorkout);

  // 1. CORREÇÃO: Busca direta dentro do useEffect, sem chamar função externa!
  useEffect(() => {
    getWorkouts().then((data) => {
      setWorkouts(data as unknown as WorkoutItem[]);
      setIsLoading(false);
    });
  }, []);

  function handleStart(workout: WorkoutItem) {
    startWorkout({
      id: workout.id,
      name: workout.name,
      workoutExercises: workout.workoutExercises,
    });
    toast.success(`Iniciando ${workout.name}! 🔥`);
    router.push("/workout/live");
  }

  async function handleDelete(workoutId: string, workoutName: string, e: React.MouseEvent) {
    e.stopPropagation();
    
    if (confirm(`Tem certeza que deseja excluir a rotina "${workoutName}"? Essa ação não pode ser desfeita.`)) {
      const res = await deleteWorkout(workoutId);
      if (res.success) {
        toast.success("Rotina excluída com sucesso!");
        setWorkouts(workouts.filter((w) => w.id !== workoutId));
        router.refresh();
      } else {
        toast.error(res.error);
      }
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <TopBar title="Meus Treinos" subtitle="Gerencie suas rotinas e seus aparelhos." showBack={true} />

      <div className="grid grid-cols-2 gap-3">
        <Link href="/workouts/new" className="block">
          <Button className="w-full h-14 rounded-2xl bg-[#E0E330] hover:bg-[#d4d72d] text-[#010100] font-black text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all">
            <Plus className="w-4 h-4 stroke-[3]" /> Nova Rotina
          </Button>
        </Link>
        <Link href="/exercises" className="block">
          <Button className="w-full h-14 rounded-2xl bg-[#652F8D] hover:bg-[#522572] text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all">
            <BookOpen className="w-4 h-4" /> Ver Exercícios
          </Button>
        </Link>
      </div>

      <div className="space-y-3 pt-2">
        <h3 className="font-black text-lg text-[#010100] flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-[#652F8D]" /> Rotinas Cadastradas
        </h3>

        {isLoading ? (
          <p className="text-center text-gray-400 py-12 text-sm">Carregando suas rotinas...</p>
        ) : workouts.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm space-y-3">
            <Dumbbell className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="font-bold text-gray-700 text-sm">Nenhuma rotina criada ainda</p>
            <p className="text-xs text-gray-400">
              Clique no botão amarelo <span className="font-bold text-[#010100]">Nova Rotina</span> acima para montar seu primeiro treino!
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {workouts.map((workout) => (
              <div
                key={workout.id}
                onClick={() => handleStart(workout)}
                className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-[#652F8D] transition-all active:scale-[0.98] group relative overflow-hidden"
              >
                <div className="space-y-1">
                  {workout.division && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 bg-[#F7F4F9] text-[#652F8D] rounded-full uppercase tracking-wider">
                      {workout.division}
                    </span>
                  )}
                  <h4 className="text-lg font-black text-[#010100]">{workout.name}</h4>
                  <p className="text-xs text-gray-400 font-medium">
                    {workout.workoutExercises?.length || 0} exercícios na rotina
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleDelete(workout.id, workout.name, e)}
                    className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="w-12 h-12 rounded-2xl bg-[#E0E330] text-[#010100] flex items-center justify-center shadow-md">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}