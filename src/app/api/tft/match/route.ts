import { NextResponse } from 'next/server';
import { riotClient } from '@/lib/riot';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const matchId = searchParams.get('matchId');
  const puuid = searchParams.get('puuid'); // Precisamos do puuid para filtrar quem é o "nosso" jogador no meio dos 8

  if (!matchId || !puuid) {
    return NextResponse.json(
      { error: 'Os parâmetros matchId e puuid são obrigatórios.' },
      { status: 400 }
    );
  }

  try {
    // 1. Busca os dados brutos e completos da partida na Riot
    const url = `https://americas.api.riotgames.com/tft/match/v1/matches/${matchId}`;
    const response = await riotClient.get(url);
    const matchData = response.data;

    // 2. O JSON da Riot tem um array de 'participants' dentro de 'info'.
    // Vamos varrer esse array e encontrar apenas o jogador que pesquisamos.
    const playerStats = matchData.info.participants.find(
      (participant: any) => participant.puuid === puuid
    );

    if (!playerStats) {
      return NextResponse.json(
        { error: 'Jogador não encontrado nesta partida.' },
        { status: 404 }
      );
    }

    // 3. Montamos um objeto limpo (Payload) apenas com o que o Front-end precisa para o MVP
    const cleanMatchData = {
      matchId: matchData.metadata.match_id,
      gameDatetime: matchData.info.game_datetime, // Útil para mostrar "Jogou há 2 dias"
      gameLength: matchData.info.game_length,     // Duração da partida em segundos
      placement: playerStats.placement,           // Posição final (1º a 8º)
      level: playerStats.level,                   // Nível do jogador no final
      goldLeft: playerStats.gold_left,
      units: playerStats.units.map((unit: any) => ({
        character_id: unit.character_id, // Nome do Campeão
        tier: unit.tier,                 // Estrelas do campeão (1 a 3)
        itemNames: unit.itemNames,       // Array com os nomes dos itens equipados
      })),
      traits: playerStats.traits.filter((trait: any) => trait.tier_current > 0) // Traz apenas as sinergias (classes/origens) ativas
    };

    // 4. Devolvemos os dados limpos e otimizados
    return NextResponse.json(cleanMatchData, { status: 200 });

  } catch (error: any) {
    console.error(`Erro ao buscar a partida ${matchId}:`, error.message);
    const status = error.response?.status || 500;
    return NextResponse.json(
      { error: 'Falha ao processar os detalhes da partida.' },
      { status }
    );
  }
}