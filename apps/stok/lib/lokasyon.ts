import { asc, eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "../db";
import { appSetting, lokasyon } from "../db/schema";
import { isUuid, UserError } from "./errors";
import { requirePermission } from "./guard";

// Once per request: several loaders on one page ask for it.
export const listLokasyon = cache(async () => db.select().from(lokasyon).orderBy(asc(lokasyon.name)));

// The Varsayılan Lokasyon: where a stock form or a waiting invoice starts when nothing else was chosen.
const defaultLokasyonKey = "varsayilan_lokasyon";
export const defaultLokasyonId = cache(async () => {
  const [row] = await db.select({ value: appSetting.value }).from(appSetting).where(eq(appSetting.key, defaultLokasyonKey));
  return row?.value ?? null;
});

// The Varsayılan Lokasyon first, the rest in their usual order; a picker starts on the first.
export const defaultFirst = <T extends { id: string }>(places: T[], id: string | null) => [
  ...places.filter((l) => l.id === id),
  ...places.filter((l) => l.id !== id),
];

export async function setDefaultLokasyon(headers: Headers, id: string) {
  const actor = await requirePermission(headers, "users.manage");
  if (!isUuid(id) || !(await listLokasyon()).some((l) => l.id === id)) throw new UserError("Lokasyon bulunamadı.");
  const values = { value: id, updatedBy: actor.userId, updatedAt: new Date() };
  await db.insert(appSetting).values({ key: defaultLokasyonKey, ...values }).onConflictDoUpdate({ target: appSetting.key, set: values });
}
