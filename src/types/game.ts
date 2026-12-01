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
