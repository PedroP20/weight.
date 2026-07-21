"use server";

import { db } from "@/db";
import { exercises, workouts, workoutExercises, workoutSessions, setLogs } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { unstable_noStore as noStore } from "next/cache";

// --- TIPAGENS INFERIDAS DO DRIZZLE (ZERO ANY) ---
type NewWorkoutExercise = typeof workoutExercises.$inferInsert;
type NewSetLog = typeof setLogs.$inferInsert;

interface CreateWorkoutPayload {
  name: string;
  color: string;
  division?: string;
  notes?: string;
  selectedExercises: { exerciseId: string; order: number }[];
}

interface SaveSessionPayload {
  workoutId: string;
  startTime: number;
  endTime: number;
  durationMinutes: number;
  totalVolume: number;
  totalExercises: number;
  totalSets: number;
  exercises: {
    exerciseId: string;
    sets: { setNumber: number; weight: number; reps: number; isCompleted: boolean }[];
  }[];
}

// 1. BUSCAR TODOS OS EXERCÍCIOS CADASTRADOS NO BANCO
export async function getExercises() {
  try {
    const allExercises = await db.select().from(exercises);
    return allExercises;
  } catch (error) {
    console.error("Erro ao buscar exercícios:", error);
    return [];
  }
}

// 2. CRIAR UM NOVO TREINO E SALVAR A ORDEM DOS EXERCÍCIOS
export async function createWorkout(data: CreateWorkoutPayload) {
  try {
    // 1. Cria o treino na tabela principal
    const [newWorkout] = await db
      .insert(workouts)
      .values({
        name: data.name,
        color: data.color,
        division: data.division,
        notes: data.notes,
      })
      .returning();

    // 2. Se houver exercícios selecionados, insere na tabela de junção mantendo a ordem exata
    if (data.selectedExercises.length > 0) {
      const workoutExercisesData: NewWorkoutExercise[] = data.selectedExercises.map((item) => ({
        workoutId: newWorkout.id,
        exerciseId: item.exerciseId,
        order: item.order,
      }));

      await db.insert(workoutExercises).values(workoutExercisesData);
    }

    // Atualiza o cache do Next.js para exibir o novo treino na hora na tela
    revalidatePath("/", "layout");
    return { success: true, workoutId: newWorkout.id };
  } catch (error) {
    console.error("Erro ao criar treino:", error);
    return { success: false, error: "Erro ao salvar o treino no banco." };
  }
}

// 3. BUSCAR TODOS OS TREINOS COM SEUS RESPECTIVOS EXERCÍCIOS
export async function getWorkouts() {
  noStore();
  try {
    const allWorkouts = await db.query.workouts.findMany({
      with: {
        workoutExercises: {
          with: {
            exercises: true,
          },
          orderBy: [asc(workoutExercises.order)],
        },
      },
    });
    return allWorkouts;
  } catch (error) {
    console.error("Erro ao buscar treinos:", error);
    return [];
  }
}

// 4. SALVAR A SESSÃO CONCLUÍDA E O HISTÓRICO DE SÉRIES
export async function saveWorkoutSession(data: SaveSessionPayload) {
  try {
    // 1. Insere a sessão de treino principal
    const [session] = await db
      .insert(workoutSessions)
      .values({
        workoutId: data.workoutId,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        durationMinutes: data.durationMinutes,
        totalVolume: data.totalVolume.toString(),
        totalExercises: data.totalExercises,
        totalSets: data.totalSets,
        isCompleted: true,
      })
      .returning();

    // 2. Coleta apenas as séries que foram concluídas e que possuam repetições válidas
    const allSetsToInsert: NewSetLog[] = [];

    data.exercises.forEach((ex) => {
      ex.sets.forEach((set) => {
        if (set.isCompleted && set.reps > 0) {
          allSetsToInsert.push({
            sessionId: session.id,
            exerciseId: ex.exerciseId,
            setNumber: set.setNumber,
            weight: set.weight.toString(),
            reps: set.reps,
            isCompleted: true,
          });
        }
      });
    });

    // 3. Envia o histórico de repetições em lote (batch insert) para o Supabase
    if (allSetsToInsert.length > 0) {
      await db.insert(setLogs).values(allSetsToInsert);
    }

    // 4. Atualiza o cache de todas as telas que dependem de histórico ou estatísticas
    revalidatePath("/");
    revalidatePath("/history");
    revalidatePath("/analytics");

    return { success: true };
  } catch (error) {
    console.error("Erro ao salvar sessão de treino:", error);
    return { success: false, error: "Erro ao registrar o treino no banco." };
  }
}

export async function createExercise(data: {
  name: string;
  muscleGroup: string;
  equipment?: string;
  description?: string;
  tips?: string;
}) {
  try {
    const [newExercise] = await db
      .insert(exercises)
      .values({
        name: data.name,
        muscleGroup: data.muscleGroup,
        equipment: data.equipment || null,
        description: data.description || null,
        tips: data.tips || null,
      })
      .returning();

    // Atualiza o cache das páginas para o novo exercício aparecer na hora!
    revalidatePath("/exercises");
    revalidatePath("/workouts/new");

    return { success: true, exercise: newExercise };
  } catch (error) {
    console.error("Erro ao criar exercício:", error);
    return { success: false, error: "Erro ao cadastrar o exercício no banco." };
  }
}

export async function deleteWorkout(workoutId: string) {
  try {
    await db.delete(workouts).where(eq(workouts.id, workoutId));
    
    // Limpa o cache para a rotina sumir da tela imediatamente
    revalidatePath("/", "layout");
    
    return { success: true };
  } catch (error) {
    console.error("Erro ao excluir treino:", error);
    return { success: false, error: "Erro ao excluir o treino." };
  }
}