const CDRAGON_PLUGIN_BASE =
  "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default";

// ─── FALLBACKS ────────────────────────────────────────────────────────────────
export const CHAMP_FALLBACK = `${CDRAGON_PLUGIN_BASE}/v1/champion-icons/-1.png`;
export const TRAIT_FALLBACK = `${CDRAGON_PLUGIN_BASE}/assets/ux/traiticons/shadow.png`;
export const ITEM_FALLBACK = `${CDRAGON_PLUGIN_BASE}/assets/items/icons2d/tft_item_unknown.png`;

// ─── CACHE DE ITENS ───────────────────────────────────────────────────────────
// Dicionário simples em memória: { [itemId]: urlDoIcone }
// É preenchido uma única vez na primeira chamada de getItemIcon
// e reutilizado em todas as chamadas seguintes sem nova requisição.
let itemIconCache: Record<number, string> | null = null;

/**
 * Busca o JSON de itens do CDragon e monta o dicionário { id → url }.
 * Só faz a requisição uma vez por sessão (cache em módulo).
 */
async function buildItemCache(): Promise<Record<number, string>> {
  // Se já foi carregado antes, devolve direto sem nova requisição
  if (itemIconCache) return itemIconCache;

  const res = await fetch(
    "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/items.json",
  );
  const items: Array<{ id: number; iconPath: string }> = await res.json();

  // Monta o dicionário transformando o iconPath em URL válida
  // Exemplo de iconPath: "/lol-game-data/assets/ASSETS/Items/Icons2D/3031_Marksman_T3_InfinityEdge.png"
  // Remove o prefixo "/lol-game-data/assets/" e força lowercase
  itemIconCache = {};
  for (const item of items) {
    if (!item.iconPath) continue;
    const relativePath = item.iconPath
      .toLowerCase()
      .replace("/lol-game-data/assets/", "");
    itemIconCache[item.id] = `${CDRAGON_PLUGIN_BASE}/${relativePath}`;
  }

  return itemIconCache;
}

// ─── CAMPEÕES ─────────────────────────────────────────────────────────────────
/**
 * Recebe o character_id vindo da API da Riot (ex: "TFT17_Rhaast")
 * e devolve a URL do ícone quadrado no CDragon.
 */
export function getChampionIcon(characterId: string): string {
  if (!characterId) return CHAMP_FALLBACK;

  const normalized = characterId
    .toLowerCase()
    .replace(".png", "")
    .replace(".tex", "");

  const setMatch = normalized.match(/^tft(\d+)_/);
  const setSuffix = setMatch ? `.tft_set${setMatch[1]}` : "";

  const folderName = normalized;
  let fileNameBase = normalized;

  // Exceção conhecida da Riot: pasta é rhaast mas o arquivo se chama kayn_slay
  if (normalized === "tft17_rhaast") {
    fileNameBase = "tft17_kayn_slay";
  }

  return `${CDRAGON_PLUGIN_BASE}/assets/characters/${folderName}/hud/${fileNameBase}_square${setSuffix}.png`;
}

// ─── TRAITS / SINERGIAS ───────────────────────────────────────────────────────
/**
 * Recebe o nome da trait (ex: "TFT17_Sorcerer") e devolve a URL do ícone.
 */


export function getTraitIcon(traitName: string): string {
  if (!traitName) return TRAIT_FALLBACK;

  const normalized = traitName
    .toLowerCase()
    .replace(/^tft\d+_\s*/, "")
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/g, "");

  return `${CDRAGON_PLUGIN_BASE}/assets/ux/traiticons/trait_icon_17_${normalized}.tft_set17.png`;
}

/**
 * Fallback secundário para traits: tenta sem o prefixo "tft_trait_".
 * Usado no onError quando a primeira tentativa falha.
 */
export function getTraitIconFallback(traitName: string): string {
  const normalized = traitName.toLowerCase().replace(/^tft\d+_\s*/, "");
  return `${CDRAGON_PLUGIN_BASE}/assets/ux/traiticons/${normalized}.png`;
}

// ─── ITENS ────────────────────────────────────────────────────────────────────
/**
 * Recebe o ID numérico do item e devolve a URL do ícone.
 * Na primeira chamada faz fetch do JSON do CDragon e monta o cache.
 * Nas chamadas seguintes usa o cache direto, sem nova requisição.
 */
export async function getItemIcon(itemId: number): Promise<string> {
  if (itemId === undefined || itemId === null) return ITEM_FALLBACK;

  const cache = await buildItemCache();
  return cache[itemId] ?? ITEM_FALLBACK;
}
