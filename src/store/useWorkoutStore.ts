import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 1. Tipagem estrita de uma série individual
export interface ActiveSet {
  setNumber: number;
  weight: number;
  reps: number;
  isCompleted: boolean;
}

// 2. Tipagem de um exercício dentro do treino ativo
export interface ActiveExercise {
  exerciseId: string;
  name: string;
  muscleGroup: string;
  sets: ActiveSet[];
}

// 3. Tipagem dos dados que chegam do banco quando selecionamos um treino
export interface WorkoutExercisePayload {
  exerciseId: string;
  exercises: {
    id: string;
    name: string;
    muscleGroup: string;
  } | null;
}

export interface WorkoutToStart {
  id: string;
  name: string;
  workoutExercises: WorkoutExercisePayload[];
}

// 4. Tipagem geral do estado da nossa Store
interface ActiveWorkoutState {
  workoutId: string | null;
  workoutName: string;
  startTime: number | null;
  exercises: ActiveExercise[];
  
  // Ações disponíveis
  startWorkout: (workout: WorkoutToStart) => void;
  updateSet: (exerciseId: string, setIndex: number, field: 'weight' | 'reps', value: number) => void;
  toggleSetComplete: (exerciseId: string, setIndex: number) => void;
  addSetToExercise: (exerciseId: string) => void;
  removeSetFromExercise: (exerciseId: string, setIndex: number) => void;
  finishWorkout: () => void;
}

export const useWorkoutStore = create<ActiveWorkoutState>()(
  persist(
    (set) => ({
      workoutId: null,
      workoutName: '',
      startTime: null,
      exercises: [],

      // Inicia um treino criando 3 séries padrão para cada exercício da rotina
      startWorkout: (workout) => {
        const initialExercises: ActiveExercise[] = workout.workoutExercises
          .filter((item) => item.exercises !== null)
          .map((item) => ({
            exerciseId: item.exerciseId,
            name: item.exercises!.name,
            muscleGroup: item.exercises!.muscleGroup,
            sets: [
              { setNumber: 1, weight: 0, reps: 0, isCompleted: false },
              { setNumber: 2, weight: 0, reps: 0, isCompleted: false },
              { setNumber: 3, weight: 0, reps: 0, isCompleted: false },
            ],
          }));

        set({
          workoutId: workout.id,
          workoutName: workout.name,
          startTime: Date.now(),
          exercises: initialExercises,
        });
      },

      // Atualiza o peso ou repetições de uma série específica
      updateSet: (exerciseId, setIndex, field, value) => {
        set((state) => {
          const updatedExercises = state.exercises.map((ex) => {
            if (ex.exerciseId === exerciseId) {
              const updatedSets = [...ex.sets];
              updatedSets[setIndex] = { ...updatedSets[setIndex], [field]: value };
              return { ...ex, sets: updatedSets };
            }
            return ex;
          });
          return { exercises: updatedExercises };
        });
      },

      // Marca ou desmarca o botão de "concluído" da série
      toggleSetComplete: (exerciseId, setIndex) => {
        set((state) => {
          const updatedExercises = state.exercises.map((ex) => {
            if (ex.exerciseId === exerciseId) {
              const updatedSets = [...ex.sets];
              updatedSets[setIndex] = {
                ...updatedSets[setIndex],
                isCompleted: !updatedSets[setIndex].isCompleted,
              };
              return { ...ex, sets: updatedSets };
            }
            return ex;
          });
          return { exercises: updatedExercises };
        });
      },

      // Adicina mais uma série ao exercício, copiando a carga da série anterior
      addSetToExercise: (exerciseId) => {
        set((state) => {
          const updatedExercises = state.exercises.map((ex) => {
            if (ex.exerciseId === exerciseId) {
              const lastSet = ex.sets[ex.sets.length - 1];
              const newSet: ActiveSet = {
                setNumber: ex.sets.length + 1,
                weight: lastSet ? lastSet.weight : 0,
                reps: lastSet ? lastSet.reps : 0,
                isCompleted: false,
              };
              return { ...ex, sets: [...ex.sets, newSet] };
            }
            return ex;
          });
          return { exercises: updatedExercises };
        });
      },

      // Remove uma série e reorganiza a numeração das restantes
      removeSetFromExercise: (exerciseId, setIndex) => {
        set((state) => {
          const updatedExercises = state.exercises.map((ex) => {
            if (ex.exerciseId === exerciseId) {
              const updatedSets = ex.sets
                .filter((_, idx) => idx !== setIndex)
                .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
              return { ...ex, sets: updatedSets };
            }
            return ex;
          });
          return { exercises: updatedExercises };
        });
      },

      // Limpa a store ao finalizar o treino
      finishWorkout: () => {
        set({ workoutId: null, workoutName: '', startTime: null, exercises: [] });
      },
    }),
    { name: 'gym-active-workout' } // Nome da chave onde os dados ficam salvos no localStorage
  )
);