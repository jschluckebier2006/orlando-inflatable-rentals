import type { Product } from "@/lib/inventory";

const WET_DRY = /\s*\((wet\s*\/\s*dry|wet or dry)\)/i;
const MAX_TITLE = 60;

/** "<name> Rental in Orlando, FL"; drops the (Wet/Dry) suffix only when the title would exceed 60 chars. */
export function productTitle(name: string): string {
  const full = `${name} Rental in Orlando, FL`;
  if (full.length <= MAX_TITLE) return full;
  return `${name.replace(WET_DRY, "").trim()} Rental in Orlando, FL`;
}

/** First ~150 chars of the description (word boundary), else a fallback sentence. */
export function productDescription(p: Pick<Product, "name" | "size" | "price" | "description">): string {
  const text = (p.description ?? "").replace(/\s+/g, " ").trim();
  if (text) {
    if (text.length <= 155) return text;
    const cut = text.slice(0, 150);
    return `${cut.slice(0, cut.lastIndexOf(" ") > 100 ? cut.lastIndexOf(" ") : 150).replace(/[,;:.\s]+$/, "")}…`;
  }
  const size = p.size ? ` (${p.size})` : "";
  return `Rent the ${p.name}${size} in East Orlando. $${p.price}/day with delivery, setup and pickup included. Call (407) 497-1840.`;
}

/** Admin Highlights textarea → features array (null when empty). */
export function parseHighlights(text: string): string[] | null {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  return lines.length ? lines : null;
}
