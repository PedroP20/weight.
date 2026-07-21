"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Exercise } from "@/db/schema";
import { Dumbbell, Target, Info } from "lucide-react";

interface ExerciseSheetProps {
  exercise: Exercise | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ExerciseSheet({ exercise, isOpen, onClose }: ExerciseSheetProps) {
  if (!exercise) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="rounded-t-3xl bg-white p-6 max-h-[85vh] overflow-y-auto">
        <SheetHeader className="text-left mb-6">
          <div className="inline-block px-3 py-1 bg-[#E0E330]/30 text-[#010100] text-xs font-bold rounded-full mb-2 w-fit">
            {exercise.muscleGroup}
          </div>
          <SheetTitle className="text-2xl font-black text-[#010100] flex items-center gap-2">
            {exercise.name}
          </SheetTitle>
          {exercise.equipment && (
            <SheetDescription className="flex items-center gap-1 font-medium text-gray-500">
              <Dumbbell className="w-4 h-4 text-[#652F8D]" /> Equipamento: {exercise.equipment}
            </SheetDescription>
          )}
        </SheetHeader>

        <div className="space-y-4 text-sm text-gray-700">
          {exercise.description && (
            <div className="bg-[#F7F4F9] p-4 rounded-2xl border border-gray-100">
              <h4 className="font-bold text-[#010100] flex items-center gap-2 mb-1">
                <Info className="w-4 h-4 text-[#652F8D]" /> Execução
              </h4>
              <p className="leading-relaxed">{exercise.description}</p>
            </div>
          )}

          {exercise.tips && (
            <div className="bg-[#F7F4F9] p-4 rounded-2xl border border-gray-100">
              <h4 className="font-bold text-[#010100] flex items-center gap-2 mb-1">
                <Target className="w-4 h-4 text-[#E0E330]" /> Dica de Ouro
              </h4>
              <p className="leading-relaxed font-medium">{exercise.tips}</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}