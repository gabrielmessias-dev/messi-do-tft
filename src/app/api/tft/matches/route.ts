import { NextResponse } from 'next/server';
import { riotClient } from '@/lib/riot';

export async function GET(request: Request) {
  // 1. Extraímos o puuid e a quantidade de partidas (count) da URL
  const { searchParams } = new URL(request.url);
  const puuid = searchParams.get('puuid');
  
  // Para um MVP, buscar 10 partidas é ideal para não estourar o Rate Limit (o padrão da Riot é 20)
  const count = searchParams.get('count') || '10'; 

  // 2. Validação: O puuid é obrigatório
  if (!puuid) {
    return NextResponse.json(
      { error: 'O parâmetro puuid é obrigatório. Ex: ?puuid=abc-123...' },
      { status: 400 }
    );
  }

  try {
    // 3. Montamos a URL da Riot (TFT Match V1) - Note que a região de roteamento para as Américas é 'americas'
    const url = `https://americas.api.riotgames.com/tft/match/v1/matches/by-puuid/${puuid}/ids?start=0&count=${count}`;
    
    const response = await riotClient.get(url);

    // 4. A resposta da Riot é simplesmente um array de strings (ex: ["BR1_1234567890", "BR1_0987654321"])
    const matchIds = response.data;

    return NextResponse.json({ matchIds }, { status: 200 });

  } catch (error: any) {
    console.error('Erro na rota /api/tft/matches:', error.message);
    
    const status = error.response?.status || 500;
    return NextResponse.json(
      { error: 'Falha ao buscar o histórico de partidas do jogador.' },
      { status }
    );
  }
}