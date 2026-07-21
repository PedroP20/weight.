"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";

interface SortableExerciseItemProps {
  id: string;
  name: string;
  muscleGroup: string;
  onRemove: (id: string) => void;
}

export function SortableExerciseItem({ id, name, muscleGroup, onRemove }: SortableExerciseItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white p-3.5 rounded-2xl border flex items-center justify-between shadow-sm transition-shadow ${
        isDragging ? "border-[#652F8D] shadow-md opacity-90 scale-105" : "border-gray-100"
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Alça que o usuário segura com o dedo para arrastar */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="text-gray-400 hover:text-[#010100] cursor-grab active:cursor-grabbing p-1 -ml-1 touch-none"
        >
          <GripVertical className="w-5 h-5" />
        </button>
        <div>
          <h4 className="font-bold text-sm text-[#010100]">{name}</h4>
          <p className="text-[11px] text-gray-500 font-medium">{muscleGroup}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onRemove(id)}
        className="text-gray-400 hover:text-red-500 p-1.5 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}