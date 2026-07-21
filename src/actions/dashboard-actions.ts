"use server";

import { db } from "@/db";
import { workoutSessions, workouts } from "@/db/schema";
import { desc, eq, gte } from "drizzle-orm";
import { subDays, startOfWeek, isSameDay, differenceInCalendarDays } from "date-fns";

export interface DashboardSummary {
  streak: number;
  weeklyVolume: number;
  weeklySessionsCount: number;
  lastSession: {
    workoutName: string;
    date: string;
    volume: number;
  } | null;
  nextWorkout: {
    id: string;
    name: string;
    division: string | null;
  } | null;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  try {
    const now = new Date();
    const startOfCurrentWeek = startOfWeek(now, { weekStartsOn: 0 }); // Domingo como início

    // 1. Busca as últimas sessões concluídas
    const recentSessions = await db.query.workoutSessions.findMany({
      where: eq(workoutSessions.isCompleted, true),
      with: {
        workouts: true,
      },
      orderBy: [desc(workoutSessions.startTime)],
      limit: 30,
    });

    // 2. Cálculo do Volume Semanal e Treinos na Semana
    let weeklyVolume = 0;
    let weeklySessionsCount = 0;

    recentSessions.forEach((session) => {
      if (new Date(session.startTime) >= startOfCurrentWeek) {
        weeklyVolume += Number(session.totalVolume || 0);
        weeklySessionsCount += 1;
      }
    });

    // 3. Cálculo da Sequência de Dias (Streak)
    let streak = 0;
    if (recentSessions.length > 0) {
      const uniqueDates = Array.from(
        new Set(recentSessions.map((s) => new Date(s.startTime).toDateString()))
      ).map((str) => new Date(str));

      const today = new Date();
      const yesterday = subDays(today, 1);

      // Verifica se treinou hoje ou ontem para manter o streak ativo
      if (uniqueDates.some((date) => isSameDay(date, today) || isSameDay(date, yesterday))) {
        streak = 1;
        for (let i = 0; i < uniqueDates.length - 1; i++) {
          const diff = differenceInCalendarDays(uniqueDates[i], uniqueDates[i + 1]);
          if (diff === 1) {
            streak++;
          } else {
            break;
          }
        }
      }
    }

    // 4. Último treino realizado
    const lastSessionData = recentSessions[0]
      ? {
          workoutName: recentSessions[0].workouts?.name ?? "Treino Livre",
          date: new Date(recentSessions[0].startTime).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "short",
          }),
          volume: Number(recentSessions[0].totalVolume || 0),
        }
      : null;

    // 5. Sugestão de Próximo Treino
    const allWorkouts = await db.select().from(workouts);
    let nextWorkout = null;

    if (allWorkouts.length > 0) {
      if (!recentSessions[0] || !recentSessions[0].workoutId) {
        nextWorkout = allWorkouts[0];
      } else {
        const lastIndex = allWorkouts.findIndex((w) => w.id === recentSessions[0].workoutId);
        const nextIndex = (lastIndex + 1) % allWorkouts.length;
        nextWorkout = allWorkouts[nextIndex];
      }
    }

    return {
      streak,
      weeklyVolume,
      weeklySessionsCount,
      lastSession: lastSessionData,
      nextWorkout: nextWorkout
        ? {
            id: nextWorkout.id,
            name: nextWorkout.name,
            division: nextWorkout.division || null,
          }
        : null,
    };
  } catch (error) {
    console.error("Erro ao buscar resumo do dashboard:", error);
    return {
      streak: 0,
      weeklyVolume: 0,
      weeklySessionsCount: 0,
      lastSession: null,
      nextWorkout: null,
    };
  }
}