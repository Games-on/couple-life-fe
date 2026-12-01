export type WorldViewMode = "exterior" | "interior";
export type TimeOfDay = "day" | "sunset" | "night";

export function mapAssetUrlToKey(assetUrl?: string | null): string | null {
  if (!assetUrl) return null;
  const file = assetUrl.split("/").pop() || "";
  return file.replace(/\.png$/i, "");
}

export function mapOutfitAssetToCharacterKey(assetUrl?: string | null): string {
  if (!assetUrl) return "home_casual";
  const lower = assetUrl.toLowerCase();
  if (lower.includes("sport")) return "sport_active";
  if (lower.includes("work")) return "work_smart";
  if (lower.includes("party")) return "party_date";
  if (lower.includes("ao_dai")) return "ao_dai";
  if (lower.includes("outdoor")) return "outdoor";
  if (lower.includes("lunar")) return "lunar";
  if (lower.includes("retro")) return "retro";
  return "home_casual";
}

/**
 * Strips verbose prefixes and redundant parenthetical suffixes for clean RPG item cards.
 */
export function formatShortItemName(rawName: string): string {
  let clean = rawName
    .replace(/^Nhà Cấp \d+:\s*/i, "")
    .replace(/\s*\(Lv\.\d+\)\s*/gi, "");
  const parenMatch = clean.match(/\(([^)]+)\)\s*$/);
  if (parenMatch && /^[A-Za-z0-9\s]+$/.test(parenMatch[1])) {
    clean = parenMatch[1].trim();
  }
  return clean.trim();
}

export type ItemRarity = "common" | "rare" | "epic" | "legendary";

export function getItemRarity(price: number): {
  tier: ItemRarity;
  borderClass: string;
} {
  if (price >= 20000) {
    return {
      tier: "legendary",
      borderClass: "border-amber-400/70 shadow-amber-500/20",
    };
  }
  if (price >= 5000) {
    return {
      tier: "epic",
      borderClass: "border-purple-400/60 shadow-purple-500/20",
    };
  }
  if (price >= 500) {
    return {
      tier: "rare",
      borderClass: "border-sky-400/50 shadow-sky-500/15",
    };
  }
  return {
    tier: "common",
    borderClass: "border-white/15 shadow-black/20",
  };
}
