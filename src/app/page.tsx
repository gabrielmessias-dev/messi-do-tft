// src/app/page.tsx
"use client";

import { ChampionCard } from "@/components/tft/ChampionCard";
import { TraitBadge } from "@/components/tft/TraitBadge";
import axios from "axios";
import { useState } from "react";

export default function Home() {
  const [gameName, setGameName] = useState("");
  const [tagLine, setTagLine] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [player, setPlayer] = useState<any>(null);
  const [matchesDetails, setMatchesDetails] = useState<any[]>([]);
  const [expandedMatch, setExpandedMatch] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setPlayer(null);
    setMatchesDetails([]);
    setExpandedMatch(null);

    try {
      const playerRes = await axios.get(
        `/api/tft/player?gameName=${gameName}&tagLine=${tagLine}`,
      );
      const playerData = playerRes.data;
      setPlayer(playerData);

      const matchesRes = await axios.get(
        `/api/tft/matches?puuid=${playerData.puuid}&count=5`,
      );
      const matchIds = matchesRes.data.matchIds;

      const matchPromises = matchIds.map((id: string) =>
        axios.get(`/api/tft/match?matchId=${id}&puuid=${playerData.puuid}`),
      );

      const matchResponses = await Promise.all(matchPromises);
      setMatchesDetails(matchResponses.map((res) => res.data));
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.error || "Erro ao buscar os dados do jogador.",
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleMatch = (matchId: string) => {
    setExpandedMatch((prev) => (prev === matchId ? null : matchId));
  };

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            TFT Analytics MVP
          </h1>
          <p className="text-slate-400">
            Consulte o histórico e status do seu perfil
          </p>
        </div>

        {/* Formulário de busca */}
        <form
          onSubmit={handleSearch}
          className="bg-slate-800 p-6 rounded-xl shadow-lg flex gap-4"
        >
          <input
            type="text"
            placeholder="Game Name"
            className="flex-1 bg-slate-700 text-white px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            value={gameName}
            onChange={(e) => setGameName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Tag"
            className="w-32 bg-slate-700 text-white px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            value={tagLine}
            onChange={(e) => setTagLine(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50"
          >
            {loading ? "Buscando..." : "Buscar"}
          </button>
        </form>

        {/* Erro */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 p-4 rounded-lg text-center">
            {error}
          </div>
        )}

        {/* Resultados */}
        {player && !loading && (
          <div className="space-y-6">
            {/* Cabeçalho do jogador */}
            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
              <h2 className="text-xl font-semibold">
                {player.gameName}{" "}
                <span className="text-slate-500 text-sm">
                  #{player.tagLine}
                </span>
              </h2>
            </div>

            {/* Lista de partidas */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-300">
                Últimas 5 Partidas
              </h3>

              {matchesDetails.map((match, idx) => (
                <div
                  key={idx}
                  className="bg-slate-800 rounded-lg overflow-hidden border-l-4 transition-all"
                  style={{
                    borderColor: match.placement <= 4 ? "#10b981" : "#ef4444",
                  }}
                >
                  {/* Linha clicável do resumo */}
                  <button
                    onClick={() => toggleMatch(match.matchId)}
                    className="w-full p-4 flex items-center justify-between hover:bg-slate-700/50 transition-colors text-left"
                  >
                    <div>
                      <p className="font-bold text-lg">
                        {match.placement}º Lugar
                      </p>
                      <p className="text-sm text-slate-400">
                        Nível {match.level}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-400">
                        Duração: {Math.floor(match.gameLength / 60)} min
                      </p>
                      <p className="text-xs text-blue-400 mt-1 font-semibold">
                        {expandedMatch === match.matchId
                          ? "Recolher ▲"
                          : "Ver Detalhes ▼"}
                      </p>
                    </div>
                  </button>

                  {/* Detalhes expandidos */}
                  {expandedMatch === match.matchId && (
                    <div className="p-4 bg-slate-900/40 border-t border-slate-700 space-y-4">
                      {/* Sinergias — usando o componente TraitBadge */}
                      <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Sinergias Ativas
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {match.traits.map((trait: any, i: number) => (
                            <TraitBadge
                              key={i}
                              name={trait.name}
                              numUnits={trait.num_units}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Composição — usando o componente ChampionCard */}
                      <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Composição Final
                        </h4>
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                          {match.units.map((unit: any, i: number) => (
                            <ChampionCard key={i} unit={unit} />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
