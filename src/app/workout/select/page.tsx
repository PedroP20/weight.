"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getWorkouts } from "@/actions/workout-actions";
import { useWorkoutStore, WorkoutToStart } from "@/store/useWorkoutStore";
import { Button } from "@/components/ui/button";
import { Dumbbell, Play, Plus } from "lucide-react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";

export default function SelectWorkoutPage() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState<WorkoutToStart[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const startWorkout = useWorkoutStore((state) => state.startWorkout);

  useEffect(() => {
    getWorkouts().then((data) => {
      // Como a tipagem de retorno do Drizzle é compatível, fazemos um cast seguro
      setWorkouts(data as unknown as WorkoutToStart[]);
      setIsLoading(false);
    });
  }, []);

  function handleStart(workout: WorkoutToStart) {
    startWorkout(workout);
    router.push("/workout/live");
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <TopBar title="Iniciar Treino" subtitle="Escolha sua rotina para hoje." showBack={true} />
        <Link href="/workouts/new">
          <Button className="bg-[#652F8D] hover:bg-[#522572] text-white rounded-2xl h-11 px-4 text-xs font-bold flex items-center gap-1.5 shadow-sm">
            <Plus className="w-4 h-4" /> Novo Treino
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <p className="text-center text-gray-400 py-12 text-sm">Carregando treinos...</p>
      ) : workouts.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm space-y-3">
          <Dumbbell className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="font-bold text-gray-700">Nenhum treino cadastrado</p>
          <p className="text-xs text-gray-400">Crie sua primeira rotina para começar a treinar.</p>
          <Link href="/workouts/new">
            <Button className="mt-2 bg-[#E0E330] text-[#010100] font-black hover:bg-[#d0d328] rounded-xl">
              Criar Treino Agora
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {workouts.map((workout) => (
            <div
              key={workout.id}
              onClick={() => handleStart(workout)}
              className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-[#652F8D] transition-all active:scale-[0.98]"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-black text-[#010100]">{workout.name}</h3>
                <p className="text-xs text-gray-400 font-medium">
                  {workout.workoutExercises?.length || 0} exercícios na rotina
                </p>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-[#E0E330] text-[#010100] flex items-center justify-center shadow-md">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}