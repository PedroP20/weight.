"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWorkoutStore } from "@/store/useWorkoutStore";
import { saveWorkoutSession } from "@/actions/workout-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Check, Plus, Clock } from "lucide-react";

export default function LiveWorkoutPage() {
  const router = useRouter();
  
  // Consumindo o estado e funções typadas da nossa Store
  const { 
    workoutId, 
    workoutName, 
    startTime, 
    exercises, 
    updateSet, 
    toggleSetComplete, 
    addSetToExercise, 
    removeSetFromExercise, 
    finishWorkout 
  } = useWorkoutStore();
  
  const [seconds, setSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cronômetro da sessão
  useEffect(() => {
    if (!startTime) return;
    const interval = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  // Se o usuário acessar a tela direto pela URL sem ter escolhido um treino antes
  if (!workoutId) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-xl font-bold text-[#010100]">Nenhum treino ativo no momento</h2>
        <p className="text-sm text-gray-500">Escolha uma rotina para começar a registrar.</p>
        <Button onClick={() => router.push("/workout/select")} className="bg-[#E0E330] text-[#010100] font-black rounded-xl">
          Selecionar Treino
        </Button>
      </div>
    );
  }

  // Formata os segundos em MM:SS
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Função disparada ao clicar em "Finalizar Treino"
  async function handleFinish() {
    setIsSubmitting(true);
    const endTime = Date.now();
    const durationMinutes = Math.round((endTime - (startTime || endTime)) / 60000);

    let totalVolume = 0;
    let totalSets = 0;

    // Calcula o volume total (Carga × Repetições) apenas das séries concluídas
    exercises.forEach((ex) => {
      ex.sets.forEach((set) => {
        if (set.isCompleted) {
          totalVolume += set.weight * set.reps;
          totalSets += 1;
        }
      });
    });

    const res = await saveWorkoutSession({
      workoutId: workoutId!,
      startTime: startTime || endTime,
      endTime,
      durationMinutes: durationMinutes > 0 ? durationMinutes : 1,
      totalVolume,
      totalExercises: exercises.length,
      totalSets,
      exercises,
    });

    setIsSubmitting(false);

    if (res.success) {
      toast.success("Treino finalizado com sucesso! 💪🔥");
      finishWorkout(); // Limpa o estado da store e o localStorage
      router.push("/");
    } else {
      toast.error(res.error);
    }
  }

  return (
    <div className="space-y-6 pb-24">
      {/* Cabeçalho Fixo (Sticky) com o Nome do Treino e o Cronômetro */}
      <div className="sticky top-0 bg-[#F7F4F9]/95 backdrop-blur-md pt-2 pb-4 z-40 border-b border-gray-200/50 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-[#652F8D] uppercase tracking-wider">Sessão em Andamento</span>
          <h1 className="text-xl font-black text-[#010100]">{workoutName}</h1>
        </div>
        <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-2xl shadow-sm border border-gray-100 text-xs font-bold text-[#010100]">
          <Clock className="w-3.5 h-3.5 text-[#652F8D]" />
          {formatTime(seconds)}
        </div>
      </div>

      {/* Lista de Cards dos Exercícios */}
      <div className="space-y-4">
        {exercises.map((exercise) => (
          <div key={exercise.exerciseId} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <div>
              <h3 className="font-black text-base text-[#010100]">{exercise.name}</h3>
              <span className="text-[11px] text-gray-400 font-medium">{exercise.muscleGroup}</span>
            </div>

            {/* Cabeçalho das Colunas */}
            <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1">
              <span className="col-span-2 text-center">Série</span>
              <span className="col-span-4 text-center">Carga (kg)</span>
              <span className="col-span-4 text-center">Reps</span>
              <span className="col-span-2 text-center">Check</span>
            </div>

            {/* Linhas das Séries */}
            <div className="space-y-2">
              {exercise.sets.map((set, setIndex) => (
                <div
                  key={setIndex}
                  className={`grid grid-cols-12 gap-2 items-center p-2 rounded-2xl transition-colors ${
                    set.isCompleted ? "bg-[#E0E330]/10 border border-[#E0E330]/30" : "bg-[#F7F4F9]/50"
                  }`}
                >
                  <span className="col-span-2 text-center font-bold text-xs text-gray-600">
                    #{set.setNumber}
                  </span>

                  <div className="col-span-4">
                    <Input
                      type="number"
                      value={set.weight || ""}
                      onChange={(e) => updateSet(exercise.exerciseId, setIndex, 'weight', Number(e.target.value))}
                      className="h-10 text-center font-bold bg-white rounded-xl border-gray-200 text-sm focus-visible:ring-[#652F8D]"
                      placeholder="0"
                    />
                  </div>

                  <div className="col-span-4">
                    <Input
                      type="number"
                      value={set.reps || ""}
                      onChange={(e) => updateSet(exercise.exerciseId, setIndex, 'reps', Number(e.target.value))}
                      className="h-10 text-center font-bold bg-white rounded-xl border-gray-200 text-sm focus-visible:ring-[#652F8D]"
                      placeholder="0"
                    />
                  </div>

                  <div className="col-span-2 flex items-center justify-center gap-1">
                    {/* Botão de Check Animado com Framer Motion */}
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={() => toggleSetComplete(exercise.exerciseId, setIndex)}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                        set.isCompleted
                          ? "bg-[#E0E330] text-[#010100] shadow-sm"
                          : "bg-white text-gray-300 border border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>

            {/* Ações de Série do Exercício */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => addSetToExercise(exercise.exerciseId)}
                className="text-xs font-bold text-[#652F8D] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar Série
              </button>
              {exercise.sets.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSetFromExercise(exercise.exerciseId, exercise.sets.length - 1)}
                  className="text-xs font-medium text-gray-400 hover:text-red-500"
                >
                  Remover última
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Botão Global de Finalizar Treino */}
      <div className="pt-4">
        <Button
          onClick={handleFinish}
          disabled={isSubmitting}
          className="w-full h-14 rounded-2xl bg-[#652F8D] hover:bg-[#522572] text-white font-black text-base shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5 stroke-[3]" />
          {isSubmitting ? "Salvando no Banco..." : "Finalizar Treino"}
        </Button>
      </div>
    </div>
  );
}