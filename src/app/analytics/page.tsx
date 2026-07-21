"use client";

import { useState, useEffect } from "react";
import { getVolumeEvolution, getPersonalRecords } from "@/actions/analytics-actions";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Trophy, TrendingUp, Activity } from "lucide-react";

interface VolumeChartData {
  data: string;
  volume: number;
}

interface PRData {
  exerciseName: string;
  muscleGroup: string;
  maxWeight: number;
}

export default function AnalyticsPage() {
  const [volumeData, setVolumeData] = useState<VolumeChartData[]>([]);
  const [prs, setPrs] = useState<PRData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getVolumeEvolution(), getPersonalRecords()]).then(([vol, records]) => {
      setVolumeData(vol as VolumeChartData[]);
      setPrs(records as PRData[]);
      setIsLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-black text-[#010100]">Evolução</h1>
        <p className="text-gray-500 text-sm">Métricas de volume e seus recordes pessoais.</p>
      </div>

      {isLoading ? (
        <p className="text-center text-gray-400 py-12 text-sm">Carregando métricas...</p>
      ) : (
        <>
          {/* Gráfico de Linha de Área (Recharts) com gradiente da cor secundária (#652F8D) */}
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#F7F4F9] text-[#652F8D] rounded-full uppercase">
                  Progressão
                </span>
                <h3 className="font-black text-lg text-[#010100] mt-1 flex items-center gap-1.5">
                  <TrendingUp className="w-5 h-5 text-[#652F8D]" /> Volume por Sessão (kg)
                </h3>
              </div>
            </div>

            {volumeData.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-xs font-medium">
                Realize e finalize alguns treinos na Fase 4 para gerar o gráfico de evolução!
              </div>
            ) : (
              <div className="h-60 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={volumeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#652F8D" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#652F8D" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="data" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#010100",
                        borderRadius: "12px",
                        border: "none",
                        color: "#fff",
                        fontSize: "12px",
                        fontWeight: "bold",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="volume"
                      stroke="#652F8D"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorVolume)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Cards de Recordes Pessoais (PRs) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-[#010100] flex items-center gap-1.5">
                <Trophy className="w-5 h-5 text-[#E0E330] fill-current" /> Recordes Pessoais (PRs)
              </h3>
              <span className="text-[11px] font-medium text-gray-400">Carga máxima registrada</span>
            </div>

            {prs.length === 0 ? (
              <div className="bg-white rounded-3xl p-6 text-center border border-gray-100 shadow-sm">
                <Activity className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="font-bold text-gray-600 text-sm">Sem recordes até o momento.</p>
                <p className="text-xs text-gray-400 mt-0.5">Conclua suas séries para ver seus PRs brilharem aqui!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {prs.map((pr, index) => (
                  <div
                    key={index}
                    className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between relative overflow-hidden"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#E0E330]" />
                    <div className="flex items-center gap-3 pl-2">
                      <div className="w-10 h-10 rounded-xl bg-[#F7F4F9] flex items-center justify-center text-[#010100] font-black text-sm">
                        #{index + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#010100]">{pr.exerciseName}</h4>
                        <span className="text-[11px] text-gray-400 font-medium">{pr.muscleGroup}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-[#652F8D]">{pr.maxWeight} kg</span>
                      <span className="block text-[9px] uppercase font-bold text-gray-400">PR Atual</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}