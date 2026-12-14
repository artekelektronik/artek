import { asc, inArray, isNull } from "drizzle-orm";
import { cache } from "react";
import { db } from "../db";
import { product, stock } from "../db/schema";
import { defaultFirst, defaultLokasyonId, listLokasyon } from "./lokasyon";
import { can, type Action, type Actor } from "./permissions";
import { subtractQuantity } from "./quantity";

// Lokasyon this user may record the action at, Varsayılan first; the action still checks on the server.
export async function lokasyonFor(actor: Actor, action: Action) {
  const [places, preferred] = await Promise.all([listLokasyon(), defaultLokasyonId()]);
  return defaultFirst(places, preferred).filter((l) => can(actor, action, l.id));
}

// Once per request: a page with several forms asks for it more than once.
export const activeProducts = cache(() =>
  db
    .select({
      id: product.id,
      code: product.code,
      name: product.name,
      unit: product.unit,
      category: product.category,
      manufacturerCode: product.manufacturerCode,
      productType: product.productType,
    })
    .from(product)
    .where(isNull(product.archivedAt))
    .orderBy(asc(product.code)),
);

// What can be taken right now: Lokasyon id → product id → available quantity. Only pass Lokasyon the user may act at.
export async function availableByLokasyon(lokasyonIds: string[]) {
  const piles = await db.select().from(stock).where(inArray(stock.lokasyonId, lokasyonIds));
  const result: Record<string, Record<string, string>> = {};
  for (const pile of piles) {
    (result[pile.lokasyonId] ??= {})[pile.productId] = subtractQuantity(pile.physical, pile.reserved);
  }
  return result;
}
