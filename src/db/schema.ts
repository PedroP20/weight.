import { pgTable, uuid, text, integer, timestamp, boolean, decimal } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// 1. TABELA DE EXERCÍCIOS (O seu catálogo geral) [cite: 9]
export const exercises = pgTable('exercises', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(), // Nome [cite: 10]
  muscleGroup: text('muscle_group').notNull(), // Grupo muscular [cite: 10]
  equipment: text('equipment'), // Equipamento utilizado [cite: 10]
  description: text('description'), // Descrição da execução [cite: 10]
  tips: text('tips'), // Dicas de execução [cite: 10]
  imageUrl: text('image_url'), // Imagem ilustrativa [cite: 10]
  videoUrl: text('video_url'), // Vídeo demonstrativo [cite: 10]
  createdAt: timestamp('created_at').defaultNow(),
});

// 2. TABELA DE TREINOS (Sua divisão de rotina: Ex: Treino A - Peito e Tríceps) [cite: 7, 8]
export const workouts = pgTable('workouts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(), // Nome do treino [cite: 8]
  color: text('color').default('#E0E330'), // Cor personalizada [cite: 8]
  division: text('division'), // Ex: ABC, Push/Pull/Legs [cite: 7]
  notes: text('notes'), // Observações opcionais [cite: 8]
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. TABELA DE JUNÇÃO: EXERCÍCIOS DO TREINO (Para ordenar os exercícios em cada rotina) [cite: 7, 8]
export const workoutExercises = pgTable('workout_exercises', {
  id: uuid('id').defaultRandom().primaryKey(),
  workoutId: uuid('workout_id').references(() => workouts.id, { onDelete: 'cascade' }).notNull(),
  exerciseId: uuid('exercise_id').references(() => exercises.id, { onDelete: 'cascade' }).notNull(),
  order: integer('order').notNull(), // Ordem de execução para o Drag and Drop [cite: 8, 66]
});

// 4. TABELA DE SESSÕES DE TREINO (Quando você clica em "Iniciar Treino") [cite: 15, 83]
export const workoutSessions = pgTable('workout_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  workoutId: uuid('workout_id').references(() => workouts.id, { onDelete: 'set null' }),
  startTime: timestamp('start_time').defaultNow().notNull(), // Hora de início [cite: 15]
  endTime: timestamp('end_time'), // Hora de término [cite: 15]
  durationMinutes: integer('duration_minutes'), // Duração do treino [cite: 15]
  totalVolume: decimal('total_volume', { precision: 10, scale: 2 }), // Volume total levantado [cite: 16]
  totalExercises: integer('total_exercises'), // Quantidade de exercícios [cite: 16]
  totalSets: integer('total_sets'), // Quantidade de séries [cite: 16]
  isCompleted: boolean('is_completed').default(false), // Marcado como concluído [cite: 15]
});

// 5. TABELA DE SÉRIES REALIZADAS (O histórico detalhado de cada repetição e peso) [cite: 11, 20]
export const setLogs = pgTable('set_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: uuid('session_id').references(() => workoutSessions.id, { onDelete: 'cascade' }).notNull(),
  exerciseId: uuid('exercise_id').references(() => exercises.id, { onDelete: 'cascade' }).notNull(),
  setNumber: integer('set_number').notNull(), // Número da série (1ª, 2ª, etc) [cite: 11]
  weight: decimal('weight', { precision: 6, scale: 2 }).notNull(), // Carga utilizada [cite: 11]
  reps: integer('reps').notNull(), // Repetições realizadas [cite: 12]
  rpe: integer('rpe'), // RPE (opcional) [cite: 12]
  isCompleted: boolean('is_completed').default(false), // Botão de marcar como concluída [cite: 12]
  createdAt: timestamp('created_at').defaultNow(),
});

export const workoutsRelations = relations(workouts, ({ many }) => ({
  workoutSessions: many(workoutSessions),
  workoutExercises: many(workoutExercises),
}));

export const workoutExercisesRelations = relations(workoutExercises, ({ one }) => ({
  workouts: one(workouts, {
    fields: [workoutExercises.workoutId],
    references: [workouts.id],
  }),
  exercises: one(exercises, {
    fields: [workoutExercises.exerciseId],
    references: [exercises.id],
  }),
}));

export const exercisesRelations = relations(exercises, ({ many }) => ({
  workoutExercises: many(workoutExercises),
  setLogs: many(setLogs),
}));

export const workoutSessionsRelations = relations(workoutSessions, ({ one, many }) => ({
  workouts: one(workouts, {
    fields: [workoutSessions.workoutId], 
    references: [workouts.id], 
  }), 
  setLogs: many(setLogs),
}));

export const setLogsRelations = relations(setLogs, ({ one }) => ({
  workoutSessions: one(workoutSessions, {
    fields: [setLogs.sessionId],
    references: [workoutSessions.id],
  }),
  exercises: one(exercises, {
    fields: [setLogs.exerciseId],
    references: [exercises.id],
  }),
}));




// Tipos inferidos automaticamente para você usar nos componentes e telas
export type Exercise = typeof exercises.$inferSelect;
export type NewExercise = typeof exercises.$inferInsert;

export type Workout = typeof workouts.$inferSelect;
export type NewWorkout = typeof workouts.$inferInsert;

export type WorkoutSession = typeof workoutSessions.$inferSelect;
export type SetLog = typeof setLogs.$inferSelect;