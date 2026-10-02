import { type InventoryItem } from "@/services/inventoryDataService";
import { LowStockAnalyzer } from "@/services/lowStockAnalyzer";

// Offline "smart" part matcher: tokenizes an engineer's free-text description,
// expands common engineering synonyms, and fuzzy-scores every inventory field.

const SYNONYMS: Record<string, string[]> = {
  cable: ["cord", "wire", "lead", "patch"],
  cord: ["cable", "wire", "lead"],
  wire: ["cable", "cord", "awg"],
  psu: ["power", "supply", "adaptor", "adapter", "smps"],
  adapter: ["adaptor", "charger", "psu"],
  adaptor: ["adapter", "charger", "psu"],
  drill: ["driver", "drilling"],
  screw: ["screws", "bolt", "fastener"],
  bolt: ["screw", "nut", "fastener"],
  nut: ["nuts", "bolt", "fastener"],
  meter: ["multimeter", "tester"],
  multimeter: ["meter", "tester", "dmm"],
  tester: ["meter", "multimeter"],
  solder: ["soldering"],
  valve: ["solenoid"],
  ethernet: ["cat5", "cat5e", "cat6", "lan", "rj45", "network", "patch"],
  lan: ["ethernet", "network", "rj45"],
  usb: ["dongle", "pendrive", "flash"],
  pendrive: ["usb", "flash", "thumbdrive"],
  led: ["light", "lighting", "lamp"],
  light: ["led", "lighting", "lamp"],
  controller: ["control", "driver"],
  pliers: ["piller", "plier"],
  wrench: ["spanner"],
  spanner: ["wrench"],
  capacitor: ["cap"],
  resistor: ["res", "ohm"],
  bearing: ["bearings"],
  heat: ["hot", "air"],
  gun: ["blower"],
  surge: ["protector", "extension"],
  fan: ["cooling", "filter"],
};

const STOP = new Set([
  "a", "an", "the", "i", "need", "want", "looking", "for", "some", "any", "of", "to", "with",
  "and", "or", "please", "do", "we", "have", "is", "there", "that", "can", "find", "me", "my",
  "in", "on", "it", "be", "used", "use", "like", "something", "part", "item",
]);

const tokenize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9.\s-]/g, " ").split(/[\s-]+/).filter((t) => t && !STOP.has(t));

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const levenshtein = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
};

const tokenHits = (q: string, words: string[]) => {
  let best = 0;
  for (const w of words) {
    if (w === q) return 1;
    if (q.length >= 3 && (w.startsWith(q) || q.startsWith(w) && w.length >= 3)) best = Math.max(best, 0.8);
    else if (q.length >= 4 && w.length >= 4 && levenshtein(q, w) <= (q.length > 6 ? 2 : 1)) best = Math.max(best, 0.6);
  }
  return best;
};

export interface PartLocation {
  location: string;
  subLocation?: string;
  quantity: number;
}

export interface PartMatch {
  key: string;
  itemId: string;
  name: string;
  partNumber: string;
  brand?: string;
  category: string;
  description: string;
  totalQuantity: number;
  locations: PartLocation[];
  status: "available" | "low" | "out";
  score: number;
  matchedOn: string[];
  explanation: string;
}

const FIELDS: { key: keyof InventoryItem; label: string; weight: number }[] = [
  { key: "name", label: "name", weight: 3 },
  { key: "partNumber", label: "part number", weight: 3 },
  { key: "brand", label: "brand", weight: 1.5 },
  { key: "category", label: "category", weight: 1.5 },
  { key: "description", label: "description", weight: 1 },
];

export function findParts(query: string, items: InventoryItem[], limit = 8): PartMatch[] {
  const qTokens = tokenize(query);
  if (!qTokens.length) return [];
  const qNorm = normalize(query);

  // Group rows of the same part stored in several locations
  const groups = new Map<string, InventoryItem[]>();
  for (const it of items) {
    const key = `${it.itemId || ""}|${(it.name || "").toLowerCase()}`;
    groups.set(key, [...(groups.get(key) || []), it]);
  }

  const results: PartMatch[] = [];
  for (const [key, rows] of groups) {
    const base = rows[0];
    let score = 0;
    const matched = new Set<string>();

    // Exact part number / item ID typed directly
    const pn = normalize(base.partNumber || "");
    if (pn.length >= 3 && (qNorm.includes(pn) || (qNorm.length >= 4 && pn.includes(qNorm)))) {
      score += 10; matched.add("part number");
    }
    if (base.itemId && qTokens.includes(base.itemId.toLowerCase())) { score += 10; matched.add("item ID"); }

    for (const q of qTokens) {
      const variants = [q, ...(SYNONYMS[q] || [])];
      for (const f of FIELDS) {
        const words = tokenize(String(base[f.key] ?? ""));
        if (!words.length) continue;
        let hit = 0;
        variants.forEach((v, i) => { hit = Math.max(hit, tokenHits(v, words) * (i === 0 ? 1 : 0.6)); });
        if (hit > 0) { score += hit * f.weight; matched.add(f.label); }
      }
    }
    if (score < 1.5) continue;

    const locations = rows.map((r) => ({ location: r.location || "Unknown location", subLocation: r.subLocation, quantity: r.quantity || 0 }));
    const total = locations.reduce((s, l) => s + l.quantity, 0);
    const lowAny = rows.some((r) => r.stockAlertEnabled !== false && LowStockAnalyzer.analyzeItem(r).isLowStock);
    const status: PartMatch["status"] = total === 0 ? "out" : lowAny ? "low" : "available";

    results.push({
      key, itemId: base.itemId, name: base.name, partNumber: base.partNumber, brand: base.brand,
      category: base.category, description: base.description, totalQuantity: total, locations, status,
      score, matchedOn: [...matched], explanation: "",
    });
  }

  results.sort((a, b) => b.score - a.score || b.totalQuantity - a.totalQuantity);
  const top = results.slice(0, limit);
  const inStockAlt = top.find((r) => r.status !== "out");

  for (const r of top) {
    const where = r.locations.filter((l) => l.quantity > 0)
      .map((l) => `${l.quantity} at ${l.location}${l.subLocation ? ` (${l.subLocation})` : ""}`);
    let text: string;
    if (r.status === "out") {
      text = `Out of stock everywhere.`;
      if (inStockAlt && inStockAlt !== r) text += ` Closest available alternative: ${inStockAlt.name} (${inStockAlt.itemId}).`;
    } else if (r.status === "low") {
      text = `Only ${r.totalQuantity} left — running low. ${where.join("; ")}.`;
    } else {
      text = `${r.totalQuantity} available. ${where.join("; ")}.`;
    }
    r.explanation = `Matched on ${r.matchedOn.join(", ")}. ${text}`;
  }
  return top;
}
