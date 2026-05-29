import {
  CHAMP_FALLBACK,
  getChampionIcon,
  getItemIcon,
  ITEM_FALLBACK,
} from "@/lib/tftAssets";
import { useEffect, useState } from "react";

type Unit = {
  character_id: string;
  tier: number;
  items?: number[];
};

type Props = {
  unit: Unit;
};

export function ChampionCard({ unit }: Props) {
  if (!unit) return null;

  const items = Array.isArray(unit.items) ? unit.items : [];
  const displayName = unit.character_id.replace(/^TFT\d+_\s*/i, "");

  // Estado para guardar as URLs resolvidas dos itens
  // Começa com um array de ITEM_FALLBACK do mesmo tamanho,
  // assim o layout não quebra enquanto carrega
  const [itemUrls, setItemUrls] = useState<string[]>(
    items.map(() => ITEM_FALLBACK),
  );

  useEffect(() => {
    if (items.length === 0) return;

    // Resolve todas as URLs dos itens em paralelo
    Promise.all(items.map((id) => getItemIcon(id))).then(setItemUrls);
  }, [unit.character_id]); // Roda novamente só se o campeão mudar

  return (
    <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-700 flex flex-col items-center justify-between min-h-[110px] shadow-inner">
      {/* Estrelas de tier */}
      <div className="flex justify-center text-amber-400 text-[10px] h-3 leading-none tracking-tighter">
        {"★".repeat(unit.tier)}
      </div>

      {/* Avatar do campeão */}
      <div className="w-12 h-12 rounded-md overflow-hidden border border-slate-600 bg-slate-900 my-1">
        <img
          src={getChampionIcon(unit.character_id)}
          alt={displayName}
          className="w-full h-full object-cover scale-110"
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src.includes("/hud/")) {
              const normalized = unit.character_id.toLowerCase();
              img.src = `${CDRAGON_PLUGIN_BASE}/assets/characters/${normalized}/${normalized}.png`;
            } else {
              img.src = CHAMP_FALLBACK;
            }
          }}
        />
      </div>

      {/* Nome do campeão */}
      <span className="text-[10px] text-slate-300 font-medium text-center truncate w-full px-0.5">
        {displayName}
      </span>

      {/* Itens equipados */}
      <div className="flex gap-0.5 mt-1.5 justify-center min-h-[18px]">
        {itemUrls.map((url, index) => (
          <div
            key={index}
            className="w-4 h-4 rounded bg-slate-950 border border-slate-700 overflow-hidden shadow-sm"
          >
            <img
              src={url}
              alt={`Item ${items[index]}`}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = ITEM_FALLBACK;
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
