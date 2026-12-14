"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Star, Trash2 } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@artek/ui/components/dropdown-menu";
import { FormDialog } from "@/components/form-dialog";
import { toastResult } from "@/components/form-status";
import { deleteLokasyonAction, setDefaultLokasyonAction } from "./actions";
import { LokasyonSheet } from "./lokasyon-sheet";

export function RowMenu({ place, isDefault }: { place: { id: string; name: string; opened: boolean }; isDefault: boolean }) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // Same rules as deleteLokasyon; the server also refuses one that still has records.
  const cannotDelete = place.opened ? "Açılış sayımı yapıldı" : isDefault ? "Varsayılan Lokasyon" : null;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`${place.name} işlemleri`}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setEditing(true)}>
            <Pencil /> Düzenle
          </DropdownMenuItem>
          {!isDefault && (
            <DropdownMenuItem onSelect={async () => toastResult(await setDefaultLokasyonAction(place.id), `${place.name} varsayılan Lokasyon oldu.`)}>
              <Star /> Varsayılan yap
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" disabled={cannotDelete !== null} onSelect={() => setDeleting(true)}>
            <Trash2 /> Sil{cannotDelete && <span className="text-muted-foreground ml-auto pl-3 text-xs">{cannotDelete}</span>}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <LokasyonSheet place={place} open={editing} onOpenChange={setEditing} />
      <FormDialog
        open={deleting}
        onOpenChange={setDeleting}
        className="sm:max-w-md"
        title={`${place.name} silinsin mi?`}
        description="Lokasyon kalıcı olarak silinir. Bir kullanıcının yetkisi, rafı ya da kaydı varsa silinmez."
        submitLabel="Sil"
        pendingLabel="Siliniyor…"
        destructive
        onSubmit={async () => toastResult(await deleteLokasyonAction(place.id), `${place.name} silindi.`)}
      />
    </>
  );
}
