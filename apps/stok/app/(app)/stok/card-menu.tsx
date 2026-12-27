"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Handshake, History, MoreHorizontal, Package, Pencil, Users } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@artek/ui/components/dropdown-menu";
import { Skeleton } from "@artek/ui/components/skeleton";
import { cn } from "@artek/ui/lib/utils";
import { FormSheet } from "@/components/form-sheet";
import { toastResult } from "@/components/form-status";
import { cardMenuLabels, dayText, num, type CardMenuItem } from "@/lib/stok-deck-calc";
import type { productUsers } from "@/lib/stok-deck-users";
import { ProductSheet, type ProductFocus } from "../urunler/product-sheet";
import { productUsersAction, refreshCardAction } from "./actions";

export type Editing = ProductFocus | "all" | null;

const icons: Record<CardMenuItem, typeof Pencil> = { duzenle: Pencil, hareketler: History, kimler: Users, urun: Package, firma_bul: Handshake };

// The "⋯" at the top of a card: the product's own pages and the sheet that fixes what the card says is missing,
// without leaving the deck. A row that says "yazılı değil" opens the same sheet on that field (`editing`).
export function CardMenu({
  cardId,
  productId,
  items,
  editing,
  onEditing,
  lokasyon,
  categories,
}: {
  cardId: string;
  productId: string;
  items: CardMenuItem[];
  editing: Editing;
  onEditing: (e: Editing) => void;
  lokasyon: { id: string; name: string }[];
  categories: string[];
}) {
  const router = useRouter();
  const [users, setUsers] = useState(false);
  const [, start] = useTransition();
  if (!items.length) return null;
  const hrefs: Partial<Record<CardMenuItem, string>> = { hareketler: `/hareketler?urun=${productId}`, urun: `/urunler/${productId}`, firma_bul: `/musteriler/adaylar/firsatlar?urun=${productId}` };

  // The sheet closed (saved or not): the card reads the product again, so a typed supplier turns its check green.
  function closeEdit() {
    onEditing(null);
    start(async () => {
      if (toastResult(await refreshCardAction(cardId))) router.refresh();
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-7" aria-label="Kart işlemleri">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {items.map((item) => {
            const Icon = icons[item];
            const href = hrefs[item];
            return href ? (
              <DropdownMenuItem key={item} asChild>
                <Link href={href}>
                  <Icon /> {cardMenuLabels[item]}
                </Link>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem key={item} onSelect={() => (item === "duzenle" ? onEditing("all") : setUsers(true))}>
                <Icon /> {cardMenuLabels[item]}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {items.includes("duzenle") && (
        <ProductSheet mode="edit" id={productId} name="Ürünü düzenle" focus={editing === "all" || editing === null ? undefined : editing} open={editing !== null} onOpenChange={(open) => (open ? onEditing("all") : closeEdit())} lokasyon={lokasyon} categories={categories} />
      )}
      {items.includes("kimler") && <UsersSheet productId={productId} open={users} onOpenChange={setUsers} />}
    </>
  );
}

type Users = Awaited<ReturnType<typeof productUsers>>;

// Kimler kullandı: the exits behind the card's daily pace, by Müşteri or production, with the last day each.
function UsersSheet({ productId, open, onOpenChange }: { productId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [data, setData] = useState<Users | null>(null);
  return (
    <FormSheet open={open} onOpenChange={onOpenChange} title="Kimler kullandı" description={data ? `${data.product.name} · son ${data.days} günde ${num(data.totalUnits)} ${data.product.unit} çıktı` : "Son 90 günün çıkışları, kime gittiğine göre"}>
      <UsersBody productId={productId} data={data} onData={setData} />
    </FormSheet>
  );
}

// Mounted while the sheet is open, so each opening reads again.
function UsersBody({ productId, data, onData }: { productId: string; data: Users | null; onData: (d: Users | null) => void }) {
  useEffect(() => {
    let current = true;
    void productUsersAction(productId).then((d) => current && onData(d));
    return () => {
      current = false;
      onData(null);
    };
  }, [productId, onData]);
  if (!data)
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    );
  if (data.rows.length === 0) return <p className="text-muted-foreground text-sm">Son {data.days} günde çıkış yok.</p>;
  return (
    <>
      <ul className="divide-y text-sm">
        {data.rows.map((r) => (
          <li key={`${r.kind}:${r.name}`} className="flex items-center justify-between gap-3 py-2">
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{r.name}</span>
              <span className="text-muted-foreground text-xs">
                <span className={cn("rounded-full px-1.5", r.kind === "satis" ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300" : "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300")}>{r.kind === "satis" ? "satış" : "üretim"}</span> · {r.times} çıkış · son {dayText(r.lastOn)}
              </span>
            </span>
            <span className="shrink-0 text-right tabular-nums">
              <span className="font-medium">
                {num(r.units)} {data.product.unit}
              </span>
              {r.amountTl !== null && <span className="text-muted-foreground block text-xs">{num(Math.round(r.amountTl))} TL</span>}
            </span>
          </li>
        ))}
      </ul>
      {!data.finance && <p className="text-muted-foreground mt-3 text-xs">Tutarlar Finans yetkisiyle görünür.</p>}
    </>
  );
}
