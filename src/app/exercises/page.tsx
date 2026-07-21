"use client";

import { useState, useEffect } from "react";
import { getExercises, createExercise } from "@/actions/workout-actions";
import { Exercise } from "@/db/schema";
import { ExerciseSheet } from "@/components/ExerciseSheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Search, Dumbbell, Plus, Check } from "lucide-react";
import { TopBar } from "@/components/TopBar";

export default function ExercisesPage() {
  const [exercisesList, setExercisesList] = useState<Exercise[]>([]);
  const [search, setSearch] = useState("");
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados do formulário de novo exercício
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("");
  const [equipment, setEquipment] = useState("");

  // 1. CORREÇÃO DO ERRO 1: Busca direta no useEffect sem função solta
  useEffect(() => {
    getExercises().then((data) => setExercisesList(data));
  }, []);

  // Função para salvar o novo exercício
  async function handleCreateExercise(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !muscleGroup) {
      toast.error("Preencha pelo menos o Nome e o Grupo Muscular!");
      return;
    }

    setIsSubmitting(true);
    const res = await createExercise({ name, muscleGroup, equipment });
    setIsSubmitting(false);

    if (res.success && res.exercise) {
      toast.success("Exercício cadastrado com sucesso! 💪");
      setExercisesList((prev) => [...prev, res.exercise!]);
      // Limpa os campos e fecha o modal
      setName("");
      setMuscleGroup("");
      setEquipment("");
      setIsDialogOpen(false);
    } else {
      toast.error(res.error);
    }
  }

  const filteredExercises = exercisesList.filter((ex) =>
    ex.name.toLowerCase().includes(search.toLowerCase()) ||
    ex.muscleGroup.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Cabeçalho com o Botão de Novo Exercício */}
      <div className="flex items-center justify-between">
        <TopBar title="Exercícios" subtitle="Sua enciclopédia pessoal." showBack={true} />

        {/* Modal (Dialog) de Cadastro Rápido */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {/* 2. CORREÇÃO DO ERRO 2: Estilizando o DialogTrigger diretamente sem asChild */}
          <DialogTrigger className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#652F8D] hover:bg-[#522572] text-white h-11 px-4 text-xs font-bold shadow-sm transition-colors cursor-pointer">
            <Plus className="w-4 h-4" /> Novo
          </DialogTrigger>

          <DialogContent className="bg-white rounded-3xl p-6 max-w-sm mx-auto border-0 shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-black text-[#010100] flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-[#652F8D]" /> Cadastrar Exercício
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleCreateExercise} className="space-y-4 pt-2">
              <div>
                <Label className="text-xs font-bold text-gray-500 uppercase">Nome do Exercício *</Label>
                <Input
                  placeholder="Ex: Supino Inclinado com Halter"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 h-11 rounded-xl font-bold text-[#010100]"
                />
              </div>

              <div>
                <Label className="text-xs font-bold text-gray-500 uppercase">Grupo Muscular *</Label>
                <Input
                  placeholder="Ex: Peito, Costas, Quadríceps..."
                  value={muscleGroup}
                  onChange={(e) => setMuscleGroup(e.target.value)}
                  className="mt-1 h-11 rounded-xl font-medium"
                />
              </div>

              <div>
                <Label className="text-xs font-bold text-gray-500 uppercase">Equipamento (Opcional)</Label>
                <Input
                  placeholder="Ex: Halteres, Banco Inclinado..."
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  className="mt-1 h-11 rounded-xl text-sm"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-2xl bg-[#E0E330] hover:bg-[#caced0] text-[#010100] font-black text-sm shadow-md mt-2 flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                {isSubmitting ? "Salvando..." : "Cadastrar Agora"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Barra de Busca rápida */}
      <div className="relative">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Buscar por nome ou músculo (ex: Peito)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-11 bg-white rounded-xl border-gray-200 shadow-sm focus-visible:ring-[#652F8D]"
        />
      </div>

      {/* Lista de Cards Minimalistas */}
      <div className="grid gap-3">
        {filteredExercises.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm space-y-3">
            <Dumbbell className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="font-bold text-gray-700 text-sm">Nenhum exercício encontrado</p>
            {/* 3. CORREÇÃO DO ERRO 3: Substituição das aspas por um destaque visual elegante em roxo */}
            <p className="text-xs text-gray-400">
              Clique no botão <span className="font-bold text-[#652F8D]">+ Novo</span> no topo para cadastrar seu primeiro aparelho!
            </p>
          </div>
        ) : (
          filteredExercises.map((exercise) => (
            <div
              key={exercise.id}
              onClick={() => setSelectedExercise(exercise)}
              className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-[#652F8D] transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F7F4F9] flex items-center justify-center text-[#652F8D]">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#010100]">{exercise.name}</h3>
                  <span className="text-xs text-gray-500 font-medium">{exercise.muscleGroup}</span>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 bg-[#F7F4F9] text-[#652F8D] rounded-lg">
                Ver mais
              </span>
            </div>
          ))
        )}
      </div>

      {/* Componente que desliza com os detalhes */}
      <ExerciseSheet
        exercise={selectedExercise}
        isOpen={!!selectedExercise}
        onClose={() => setSelectedExercise(null)}
      />
    </div>
  );
}