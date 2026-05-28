export function getChampionIcon(characterId: string) {
  const normalized = characterId.toLowerCase(); // TFT13_Ahri → tft13_ahri

  return `https://raw.communitydragon.org/latest/game/assets/characters/${normalized}/hud/${normalized}_square.png`;
}

export function getTraitIcon(traitName: string) {
  const normalized = traitName
    .toLowerCase()
    .replace(/^tft\d+_/, ""); // remove TFT13_

  return `https://raw.communitydragon.org/latest/game/assets/traits/${normalized}.png`;
}

export function getItemIcon(itemId: number) {
  return `https://raw.communitydragon.org/latest/game/assets/items/${itemId}.png`;
}