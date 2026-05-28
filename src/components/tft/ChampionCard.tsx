import React from "react";

type ChampionCardProps = {
unit: {
character_id?: string;
items?: number[];
};
};

const getChampionIcon = (characterId?: string): string => {
if (!characterId) return "";

const normalized = characterId.toLowerCase();

return `https://raw.communitydragon.org/latest/game/assets/characters/${normalized}/${normalized}.png`;
};

const getItemIcon = (itemId?: number): string => {
if (itemId === undefined || itemId === null) return "";

return `https://raw.communitydragon.org/latest/game/assets/items/icons2d/item_${itemId}.png`;
};

const ChampionCard = ({ unit }: ChampionCardProps) => {
if (!unit) return null;

const items = Array.isArray(unit.items) ? unit.items : [];

return ( <div className="flex flex-col items-center bg-gray-800 p-2 rounded-lg w-20">
  
  {/* CHAMPION IMAGE */}
  <div className="w-16 h-16 bg-gray-700 rounded-md flex items-center justify-center overflow-hidden">
    {unit.character_id && (
      <img
        src={getChampionIcon(unit.character_id)}
        alt={unit.character_id}
        className="w-full h-full object-cover"
        onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
          console.log("Erro ao carregar champion:", unit.character_id);
          e.currentTarget.style.display = "none";
        }}
      />
    )}
  </div>

  {/* NAME */}
  <span className="text-xs text-white mt-1 text-center">
    {unit.character_id || "Unknown"}
  </span>

  {/* ITEMS */}
  <div className="flex gap-1 mt-1">
    {items.map((itemId, index) => (
      <div
        key={index}
        className="w-5 h-5 bg-gray-600 rounded-sm flex items-center justify-center overflow-hidden"
      >
        <img
          src={getItemIcon(itemId)}
          alt={`item-${itemId}`}
          className="w-full h-full object-cover"
          onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
            console.log("Erro ao carregar item:", itemId);
            e.currentTarget.style.display = "none";
          }}
        />
      </div>
    ))}
  </div>
</div>


);
};

export default ChampionCard;
