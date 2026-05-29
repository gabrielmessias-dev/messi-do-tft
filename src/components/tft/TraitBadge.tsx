import {
  getTraitIcon,
  getTraitIconFallback,
  TRAIT_FALLBACK,
} from "@/lib/tftAssets";

type Props = {
  name: string;
  numUnits: number;
};

export function TraitBadge({ name, numUnits }: Props) {
  // Nome limpo para exibição (remove prefixo do set)
  const displayName = name.replace(/^TFT\d+_\s*/i, "");

  return (
    <div className="bg-slate-800/80 px-2 py-1.5 rounded-md border border-slate-700 flex items-center gap-2 shadow-sm">
      {/* Container do ícone com fundo escuro para contraste */}
      <div className="w-5 h-5 bg-slate-950 rounded-sm p-0.5 flex items-center justify-center flex-shrink-0">
        <img
          src={getTraitIcon(name)}
          alt={displayName}
          className="w-full h-full object-contain"
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            // Primeira tentativa falhou: tenta o fallback secundário (sem prefixo "tft_trait_")
            if (img.src.includes("tft_trait_")) {
              img.src = getTraitIconFallback(name);
            } else {
              // Segunda tentativa também falhou: usa o ícone genérico
              img.src = TRAIT_FALLBACK;
            }
          }}
        />
      </div>

      {/* Nome da sinergia */}
      <span className="text-xs font-medium text-slate-200">{displayName}</span>

      {/* Quantidade de unidades */}
      <span className="text-[10px] bg-slate-700 px-1.5 py-0.5 rounded font-bold text-blue-300">
        {numUnits}
      </span>
    </div>
  );
}
