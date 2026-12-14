import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { cache } from "react";
import { db } from "../db";
import { appSetting, lokasyon } from "../db/schema";
import { isUniqueViolation, parseInput, UserError } from "./errors";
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
  if (!(await listLokasyon()).some((l) => l.id === id)) throw new UserError("Lokasyon bulunamadı.");
  const values = { value: id, updatedBy: actor.userId, updatedAt: new Date() };
  await db.insert(appSetting).values({ key: defaultLokasyonKey, ...values }).onConflictDoUpdate({ target: appSetting.key, set: values });
}

const lokasyonName = z.object({
  name: z.string().trim().min(2, { error: "Lokasyon adını yazın." }).max(60, { error: "Ad en fazla 60 karakter olabilir." }),
});
const nameTaken = (error: unknown) => isUniqueViolation(error, "lokasyon_name_unique") && new UserError("Bu adla bir Lokasyon zaten var.");

// A new Lokasyon starts unopened: nothing moves there until its Açılış sayımı is approved.
export async function createLokasyon(headers: Headers, input: { name: string }) {
  await requirePermission(headers, "users.manage");
  const values = parseInput(lokasyonName, input);
  try {
    const [created] = await db.insert(lokasyon).values(values).returning({ id: lokasyon.id });
    return created;
  } catch (error) {
    throw nameTaken(error) || error;
  }
}

export async function renameLokasyon(headers: Headers, id: string, input: { name: string }) {
  await requirePermission(headers, "users.manage");
  const values = parseInput(lokasyonName, input);
  try {
    const [renamed] = await db.update(lokasyon).set(values).where(eq(lokasyon.id, id)).returning({ id: lokasyon.id });
    if (!renamed) throw new UserError("Lokasyon bulunamadı.");
  } catch (error) {
    throw nameTaken(error) || error;
  }
}

// Only a Lokasyon nothing ever happened in: unopened, not the default, and no row anywhere points at it (the database refuses that too).
export async function deleteLokasyon(headers: Headers, id: string) {
  await requirePermission(headers, "users.manage");
  const [place] = await db.select().from(lokasyon).where(eq(lokasyon.id, id));
  if (!place) throw new UserError("Lokasyon bulunamadı.");
  if (place.openedAt) throw new UserError("Açılış sayımı yapılmış bir Lokasyon silinemez.");
  if ((await defaultLokasyonId()) === id) throw new UserError("Varsayılan Lokasyon silinemez; önce başka birini varsayılan yapın.");
  try {
    await db.delete(lokasyon).where(eq(lokasyon.id, id));
  } catch (error) {
    const pg = (error as { cause?: { code?: string } }).cause ?? (error as { code?: string });
    if (pg?.code === "23503") throw new UserError("Bu Lokasyona bağlı kayıtlar var (kullanıcı yetkisi, raf, sayım…); silinemez.");
    throw error;
  }
}
