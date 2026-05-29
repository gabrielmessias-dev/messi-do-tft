import { riotClient } from "@/lib/riot";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const matchId = searchParams.get("matchId");
  const puuid = searchParams.get("puuid");

  if (!matchId || !puuid) {
    return NextResponse.json(
      { error: "Os parâmetros matchId e puuid são obrigatórios." },
      { status: 400 },
    );
  }

  try {
    const url = `https://americas.api.riotgames.com/tft/match/v1/matches/${matchId}`;
    const response = await riotClient.get(url);
    const matchData = response.data;

    const playerStats = matchData.info.participants.find(
      (participant: any) => participant.puuid === puuid,
    );

    if (!playerStats) {
      return NextResponse.json(
        { error: "Jogador não encontrado nesta partida." },
        { status: 404 },
      );
    }

    const cleanMatchData = {
      matchId: matchData.metadata.match_id,
      gameDatetime: matchData.info.game_datetime,
      gameLength: matchData.info.game_length,
      placement: playerStats.placement,
      level: playerStats.level,
      goldLeft: playerStats.gold_left,
      units: playerStats.units.map((unit: any) => ({
        character_id: unit.character_id,
        tier: unit.tier,
        // ✅ Antes: itemNames (array de strings — não serve para montar URL)
        // ✅ Agora: items (array de IDs numéricos — é o que o CDragon usa como nome de arquivo)
        items: unit.items ?? [],
      })),
      traits: playerStats.traits.filter((trait: any) => trait.tier_current > 0),
    };

    return NextResponse.json(cleanMatchData, { status: 200 });
  } catch (error: any) {
    console.error(`Erro ao buscar a partida ${matchId}:`, error.message);
    const status = error.response?.status || 500;
    return NextResponse.json(
      { error: "Falha ao processar os detalhes da partida." },
      { status },
    );
  }
}
