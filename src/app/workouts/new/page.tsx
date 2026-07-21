"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { getExercises, createWorkout } from "@/actions/workout-actions";
import { Exercise } from "@/db/schema";
import { SortableExerciseItem } from "@/components/SortableExerciseItem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TopBar } from "@/components/TopBar";
import { toast } from "sonner";
import { Plus, Check, Dumbbell } from "lucide-react";

// 1. CORREÇÃO: Removemos o .default() para não dar conflito de tipagem no Zod
const workoutSchema = z.object({
  name: z.string().min(2, "Dê um nome para o seu treino (ex: Treino A - Peito)"),
  division: z.string().optional(),
  color: z.string(),
});

type WorkoutFormValues = z.infer<typeof workoutSchema>;

export default function NewWorkoutPage() {
  const router = useRouter();
  const [availableExercises, setAvailableExercises] = useState<Exercise[]>([]);
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 2. CORREÇÃO: Passamos o valor padrão da cor diretamente no useForm!
  const { register, handleSubmit, formState: { errors } } = useForm<WorkoutFormValues>({
    resolver: zodResolver(workoutSchema),
    defaultValues: {
      name: "",
      division: "",
      color: "#E0E330",
    },
  });

  useEffect(() => {
    getExercises().then((data) => setAvailableExercises(data));
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSelectedExercises((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  function addExercise(exercise: Exercise) {
    if (!selectedExercises.some((item) => item.id === exercise.id)) {
      setSelectedExercises([...selectedExercises, exercise]);
      toast.success(`${exercise.name} adicionado ao treino!`);
    } else {
      toast.info("Este exercício já está na sua lista.");
    }
  }

  function removeExercise(id: string) {
    setSelectedExercises(selectedExercises.filter((item) => item.id !== id));
  }

  // 3. CORREÇÃO: Tipagem explícita com SubmitHandler para blindar o onSubmit
  const onSubmit: SubmitHandler<WorkoutFormValues> = async (data) => {
    if (selectedExercises.length === 0) {
      toast.error("Adicione pelo menos 1 exercício para salvar o treino!");
      return;
    }

    setIsSubmitting(true);
    const payload = {
      ...data,
      selectedExercises: selectedExercises.map((ex, idx) => ({
        exerciseId: ex.id,
        order: idx + 1,
      })),
    };

    const res = await createWorkout(payload);
    setIsSubmitting(false);

    if (res.success) {
      toast.success("Treino salvo com sucesso! 🚀");
      router.push("/workouts");
      router.refresh(); // 👈 ESSA LINHA MÁGICA OBRIGA O NEXT.JS A RECARREGAR A LISTA DO BANCO!
    } else {
      toast.error(res.error || "Erro ao salvar o treino.");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Barra superior com botão de voltar integrada */}
      <TopBar title="Novo Treino" subtitle="Monte sua rotina e organize a ordem." showBack={true} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Campos Principais */}
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div>
            <Label htmlFor="name" className="text-xs font-bold uppercase text-gray-500">Nome do Treino</Label>
            <Input
              id="name"
              placeholder="Ex: Treino A - Peito e Tríceps"
              {...register("name")}
              className="mt-1 font-bold text-[#010100] h-11 rounded-xl"
            />
            {errors.name && <span className="text-xs text-red-500 mt-1">{errors.name.message}</span>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="division" className="text-xs font-bold uppercase text-gray-500">Divisão (Opcional)</Label>
              <Input
                id="division"
                placeholder="Ex: Push / Pull"
                {...register("division")}
                className="mt-1 h-11 rounded-xl text-sm"
              />
            </div>
            <div>
              <Label htmlFor="color" className="text-xs font-bold uppercase text-gray-500">Cor de Destaque</Label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  id="color"
                  {...register("color")}
                  className="w-11 h-11 rounded-xl border-0 cursor-pointer p-0 bg-transparent"
                />
                <span className="text-xs font-medium text-gray-400">Escolha uma cor</span>
              </div>
            </div>
          </div>
        </div>

        {/* Área do Drag-and-Drop */}
        <div className="space-y-3">
          <h3 className="font-black text-lg text-[#010100] flex items-center justify-between">
            <span>Exercícios na Rotina ({selectedExercises.length})</span>
            <span className="text-[11px] font-normal text-gray-400">Segure e arraste para reordenar</span>
          </h3>

          {selectedExercises.length === 0 ? (
            <div className="bg-white/50 border-2 border-dashed border-gray-200 rounded-3xl p-8 text-center">
              <Dumbbell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-gray-500">Seu treino está vazio</p>
              <p className="text-xs text-gray-400 mt-1">Toque nos exercícios abaixo para adicionar à sua rotina.</p>
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={selectedExercises.map((e) => e.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2.5">
                  {selectedExercises.map((exercise) => (
                    <SortableExerciseItem
                      key={exercise.id}
                      id={exercise.id}
                      name={exercise.name}
                      muscleGroup={exercise.muscleGroup}
                      onRemove={removeExercise}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>

        {/* Catálogo Para Adicionar Rápido */}
        <div className="space-y-3 pt-2">
          <h3 className="font-black text-lg text-[#010100]">Adicionar Exercício</h3>
          <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto p-1">
            {availableExercises.map((exercise) => (
              <div
                key={exercise.id}
                onClick={() => addExercise(exercise)}
                className="bg-white px-4 py-3 rounded-2xl border border-gray-100 flex items-center justify-between cursor-pointer hover:border-[#E0E330] transition-all active:scale-[0.98]"
              >
                <div>
                  <h4 className="font-bold text-sm text-[#010100]">{exercise.name}</h4>
                  <span className="text-[11px] text-gray-400 font-medium">{exercise.muscleGroup}</span>
                </div>
                <button type="button" className="w-8 h-8 rounded-xl bg-[#F7F4F9] flex items-center justify-center text-[#010100] hover:bg-[#E0E330] transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Botão de Salvar de Alto Contraste */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-14 rounded-2xl bg-[#E0E330] hover:bg-[#caced0] text-[#010100] font-black text-base shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5 stroke-[3]" />
          {isSubmitting ? "Salvando Treino..." : "Salvar Treino"}
        </Button>
      </form>
    </div>
  );
}