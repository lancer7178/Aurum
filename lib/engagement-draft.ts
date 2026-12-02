import { emptyPiece, ITEM_TYPES, MAKING_METHODS, type Piece } from "./calculations.ts";
import { KARATS, object, type Karat } from "./market.ts";

export const DRAFT_KEY = "aurum:engagement:v2";
export const LEGACY_DRAFT_KEY = "aurum:gold-collection:v1";
export const MAX_PIECES = 50;
const DEFAULT = [emptyPiece("first")];

export function restoreDraft(raw: string | null): Piece[] {
  if (!raw) return DEFAULT;
  try {
    const data = JSON.parse(raw) as unknown;
    const legacy = !Array.isArray(data);
    const collection = object(data);
    const rows: unknown = legacy ? collection.items : data;
    if (!Array.isArray(rows)) return DEFAULT;
    const ids = new Set<string>();
    const pieces: Piece[] = [];
    for (const value of rows.slice(0, MAX_PIECES)) {
      const row = object(value);
      if (typeof row.id !== "string" || !/^[\w-]{1,80}$/.test(row.id) || ids.has(row.id)) continue;
      const karat = legacy && typeof row.karat === "string" ? Number(row.karat.replace(/k$/, "")) : row.karat;
      if (!KARATS.some((k) => k === karat) || typeof row.weight !== "string") continue;
      const piece = emptyPiece(row.id);
      piece.karat = karat as Karat;
      piece.weight = row.weight.slice(0, 16);
      if (legacy) {
        piece.making = collection.includeManufacturing === true && typeof row.manufacturingRate === "string"
          ? row.manufacturingRate.slice(0, 16) : "";
      } else {
        piece.name = typeof row.name === "string" ? row.name.slice(0, 80) : "";
        piece.type = ITEM_TYPES.find((type) => type === row.type) ?? piece.type;
        piece.method = MAKING_METHODS.find((method) => method === row.method) ?? piece.method;
        for (const field of ["making", "fees", "deductions"] as const) {
          if (typeof row[field] === "string") piece[field] = row[field].slice(0, 16);
        }
      }
      pieces.push(piece);
      ids.add(row.id);
    }
    return pieces;
  } catch {
    return DEFAULT;
  }
}

export function newPieceId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join("");
}
