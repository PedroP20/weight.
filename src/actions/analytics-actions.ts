"use server";

import { db } from "@/db";
import { workoutSessions, setLogs, exercises } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

// 1. Busca todas as sessões concluídas para alimentar o calendário
export async function getCompletedSessions() {
  try {
    const sessions = await db.query.workoutSessions.findMany({
      where: eq(workoutSessions.isCompleted, true),
      with: {
        workouts: true,
      },
      orderBy: [desc(workoutSessions.startTime)],
    });
    return sessions;
  } catch (error) {
    console.error("Erro ao buscar histórico de sessões:", error);
    return [];
  }
}

// 2. Busca os detalhes de uma sessão específica (para o modal/sheet do calendário)
export async function getSessionDetails(sessionId: string) {
  try {
    const logs = await db.query.setLogs.findMany({
      where: eq(setLogs.sessionId, sessionId),
      with: {
        exercises: true,
      },
      orderBy: (log, { asc }) => [asc(log.setNumber)],
    });
    return logs;
  } catch (error) {
    console.error("Erro ao buscar detalhes da sessão:", error);
    return [];
  }
}

// 3. Busca a evolução do volume total por sessão (para o gráfico Recharts)
export async function getVolumeEvolution() {
  try {
    const sessions = await db.query.workoutSessions.findMany({
      where: eq(workoutSessions.isCompleted, true),
      orderBy: (session, { asc }) => [asc(session.startTime)],
      limit: 20,
    });

    return sessions.map((s) => ({
      data: new Date(s.startTime).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
      volume: Number(s.totalVolume || 0),
    }));
  } catch (error) {
    console.error("Erro ao buscar evolução do volume:", error);
    return [];
  }
}

// 4. Busca Recordes Pessoais (PRs) - Maior carga registrada por exercício
export async function getPersonalRecords() {
  try {
    const prs = await db
      .select({
        exerciseName: exercises.name,
        muscleGroup: exercises.muscleGroup,
        maxWeight: sql<number>`MAX(${setLogs.weight})`,
      })
      .from(setLogs)
      .innerJoin(exercises, eq(setLogs.exerciseId, exercises.id))
      .where(eq(setLogs.isCompleted, true))
      .groupBy(exercises.name, exercises.muscleGroup)
      .orderBy(sql`MAX(${setLogs.weight}) DESC`)
      .limit(5);

    return prs;
  } catch (error) {
    console.error("Erro ao buscar recordes:", error);
    return [];
  }
}