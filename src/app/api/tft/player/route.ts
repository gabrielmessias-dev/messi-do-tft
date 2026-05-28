import { NextResponse } from 'next/server';
import { riotClient } from '@/lib/riot';
import { supabaseAdmin } from '@/lib/supabase'; // 1. Importação do cliente admin

export async function GET(request: Request) {
  // 1. Extraímos os parâmetros da URL (ex: ?gameName=Faker&tagLine=KR)
  const { searchParams } = new URL(request.url);
  const gameName = searchParams.get('gameName');
  const tagLine = searchParams.get('tagLine');

  // 2. Validação básica: se faltar nome ou tag, retornamos um erro 400 (Bad Request)
  if (!gameName || !tagLine) {
    return NextResponse.json(
      { error: 'Parâmetros gameName e tagLine são obrigatórios. Ex: ?gameName=SeuNick&tagLine=BR1' },
      { status: 400 }
    );
  }

  try {
    // 3. Fazemos a requisição para a Riot Account API (usando o servidor americas)
    // Usamos encodeURIComponent para evitar erros se o nome tiver espaços
    const url = `https://americas.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
    
    const response = await riotClient.get(url);

    // Destrutura os dados exatos retornados pela API da Riot
    const { puuid, gameName: riotGameName, tagLine: riotTagLine } = response.data;

    // 4. Salva ou atualiza os dados no banco (Camada de Cache)
    const { error: supabaseError } = await supabaseAdmin
      .from('players')
      .upsert(
        {
          puuid: puuid,
          game_name: riotGameName, // Usa o nome oficial retornado pela Riot
          tag_line: riotTagLine,   // Usa a tag oficial retornada pela Riot
        },
        {
          onConflict: 'puuid',     // Coluna única configurada no banco
          ignoreDuplicates: false, // Se o jogador mudou de nick, atualiza as colunas game_name e tag_line
        }
      );

    if (supabaseError) {
      // Logamos o erro no servidor, mas você pode decidir se bloqueia a resposta ou continua
      console.error('Erro ao salvar cache no Supabase:', supabaseError.message);
    }

    // 5. Retornamos os dados com sucesso (Status 200)
    return NextResponse.json(response.data, { status: 200 });

  } catch (error: any) {
    // 6. Tratamento de erro caso o jogador não exista ou a chave esteja vencida
    console.error('Erro na rota /api/tft/player:', error.message);
    
    // Repassa o status de erro da Riot ou manda um 500 genérico
    const status = error.response?.status || 500;
    return NextResponse.json(
      { error: 'Falha ao buscar dados do jogador na Riot' },
      { status }
    );
  }
}