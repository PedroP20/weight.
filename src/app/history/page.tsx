"use client";

import { useState, useEffect } from "react";
import { getCompletedSessions, getSessionDetails } from "@/actions/analytics-actions";
import { Calendar } from "@/components/ui/calendar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ptBR } from "date-fns/locale";
import { isSameDay, format } from "date-fns";
import { Calendar as CalendarIcon, Clock, Dumbbell, Flame } from "lucide-react";

// Tipagem segura dos estados
interface SessionData {
  id: string;
  startTime: string | Date;
  durationMinutes?: number | null;
  totalVolume?: string | null;
  totalSets?: number | null;
  workouts?: { name: string } | null;
}

interface LogData {
  id: string;
  setNumber: number;
  weight: string;
  reps: number;
  exercises?: { name: string } | null;
}

export default function HistoryPage() {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedSession, setSelectedSession] = useState<SessionData | null>(null);
  const [sessionLogs, setSessionLogs] = useState<LogData[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  useEffect(() => {
    getCompletedSessions().then((data) => setSessions(data as unknown as SessionData[]));
  }, []);

  // Encontra treinos realizados na data selecionada no calendário
  const sessionsOnSelectedDate = sessions.filter((s) =>
    selectedDate && isSameDay(new Date(s.startTime), selectedDate)
  );

  async function handleOpenDetails(session: SessionData) {
    setSelectedSession(session);
    setIsLoadingLogs(true);
    const logs = await getSessionDetails(session.id);
    setSessionLogs(logs as unknown as LogData[]);
    setIsLoadingLogs(false);
  }

  // Datas para destacar no calendário
  const trainedDays = sessions.map((s) => new Date(s.startTime));

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-black text-[#010100]">Histórico</h1>
        <p className="text-gray-500 text-sm">Acompanhe sua consistência e treinos passados.</p>
      </div>

      {/* Calendário localizado em Português com marcação de dias treinados */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          locale={ptBR}
          modifiers={{
            trained: trainedDays,
          }}
          modifiersStyles={{
            trained: {
              fontWeight: "900",
              textDecoration: "underline",
              textDecorationColor: "#652F8D",
              textDecorationThickness: "3px",
              color: "#652F8D",
            },
          }}
          className="rounded-2xl"
        />
      </div>

      {/* Lista de Treinos do Dia Selecionado */}
      <div className="space-y-3">
        <h3 className="font-black text-lg text-[#010100] flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-[#652F8D]" />
          Treinos em {selectedDate ? format(selectedDate, "dd 'de' MMMM", { locale: ptBR }) : "Selecione uma data"}
        </h3>

        {sessionsOnSelectedDate.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 text-center border border-gray-100 shadow-sm">
            <Dumbbell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="font-bold text-gray-600 text-sm">Nenhum treino registrado neste dia.</p>
            <p className="text-xs text-gray-400 mt-0.5">O descanso também faz parte da evolução muscular!</p>
          </div>
        ) : (
          sessionsOnSelectedDate.map((session) => (
            <div
              key={session.id}
              onClick={() => handleOpenDetails(session)}
              className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm cursor-pointer hover:border-[#652F8D] transition-all active:scale-[0.98] flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#E0E330]/30 text-[#010100] rounded-full uppercase">
                  Concluído
                </span>
                <h4 className="font-black text-base text-[#010100]">
                  {session.workouts?.name || "Treino Livre"}
                </h4>
                <div className="flex items-center gap-3 text-xs font-medium text-gray-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#652F8D]" /> {session.durationMinutes || 0} min
                  </span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-[#E0E330]" /> {session.totalVolume || 0} kg total
                  </span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-[#F7F4F9] flex items-center justify-center text-[#652F8D] font-bold text-xs">
                Ver
              </div>
            </div>
          ))
        )}
      </div>

      {/* Sheet deslizante com os Detalhes das Séries e Cargas */}
      <Sheet open={!!selectedSession} onOpenChange={() => setSelectedSession(null)}>
        <SheetContent side="bottom" className="rounded-t-3xl bg-white p-6 max-h-[85vh] overflow-y-auto">
          <SheetHeader className="text-left mb-6">
            <SheetTitle className="text-2xl font-black text-[#010100]">
              {selectedSession?.workouts?.name || "Detalhes do Treino"}
            </SheetTitle>
            <SheetDescription className="text-xs text-gray-500 font-medium">
              Realizado em {selectedSession && format(new Date(selectedSession.startTime), "dd/MM/yyyy 'às' HH:mm")}
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 bg-[#F7F4F9] p-4 rounded-2xl text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400">Duração</span>
                <p className="font-black text-sm text-[#010100]">{selectedSession?.durationMinutes || 0} m</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400">Volume</span>
                <p className="font-black text-sm text-[#010100]">{selectedSession?.totalVolume || 0} kg</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400">Séries</span>
                <p className="font-black text-sm text-[#010100]">{selectedSession?.totalSets || 0}</p>
              </div>
            </div>

            <h4 className="font-black text-sm text-[#010100] pt-2">Exercícios Executados</h4>

            {isLoadingLogs ? (
              <p className="text-center text-xs text-gray-400 py-4">Carregando séries...</p>
            ) : (
              <div className="space-y-3">
                {Array.from(new Set(sessionLogs.map((l) => l.exercises?.name))).map((exerciseName) => {
                  const exLogs = sessionLogs.filter((l) => l.exercises?.name === exerciseName);
                  return (
                    <div key={exerciseName as string} className="border border-gray-100 rounded-2xl p-3 bg-white shadow-xs">
                      <h5 className="font-bold text-xs text-[#010100] mb-2">{exerciseName as string}</h5>
                      <div className="grid grid-cols-4 gap-1 text-[11px] font-medium text-gray-600">
                        {exLogs.map((log) => (
                          <div key={log.id} className="bg-[#F7F4F9] p-1.5 rounded-lg text-center">
                            <span className="text-[10px] text-gray-400 block font-bold">#{log.setNumber}</span>
                            <span className="font-bold text-[#010100]">{log.weight}kg</span> × {log.reps}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}