"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Input } from "@artek/ui/components/input";
import { Label } from "@artek/ui/components/label";
import { Textarea } from "@artek/ui/components/textarea";
import { cn } from "@artek/ui/lib/utils";
import { FormSheet, SheetActions } from "@/components/form-sheet";
import { toastResult } from "@/components/form-status";
import type { VisitInput } from "@/lib/sales-deck";
import { addShopVisitAction } from "./actions";

// "+ Geldi / aradı": ten seconds. Who, what they wanted, sold or sent to the factory. A referral is dealt into the deck at once.
export function KarakoyForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const empty: VisitInput = { name: "", contact: "", message: "", came: "geldi", result: "satildi" };
  const [v, setV] = useState<VisitInput>(empty);
  const set = <K extends keyof VisitInput>(key: K, value: VisitInput[K]) => setV((s) => ({ ...s, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const ok = toastResult(await addShopVisitAction(v), v.result === "satildi" ? "Kaydedildi: mağazada satıldı." : "Kaydedildi; desteye düştü.");
    setSaving(false);
    if (!ok) return;
    setV(empty);
    setOpen(false);
    router.refresh();
  }

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="outline">
          <Plus /> Geldi / aradı
        </Button>
      }
      title="Karaköy'e geldi ya da aradı"
      description="On saniye: kim, ne istedi, satıldı mı. Fabrikaya yönlendirilenler desteye düşer."
    >
      <form onSubmit={submit} className="flex min-h-full flex-col gap-5">
        <Toggle label="Nasıl" value={v.came} onChange={(x) => set("came", x)} options={[["geldi", "Geldi"], ["aradi", "Aradı"]]} />
        <div className="grid gap-2">
          <Label htmlFor="kk-ad">Firma adı ya da telefon</Label>
          <Input id="kk-ad" value={v.name} onChange={(e) => set("name", e.target.value)} required autoFocus placeholder="Numune Güç ya da 0532 …" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="kk-ne">Ne istedi</Label>
          <Textarea id="kk-ne" rows={3} value={v.message} onChange={(e) => set("message", e.target.value)} required placeholder="2 adet EE42 nüve · 1 kVA trafo sardırmak istiyor" />
        </div>
        <Toggle label="Sonuç" value={v.result} onChange={(x) => set("result", x)} options={[["satildi", "Satıldı"], ["yonlendirildi", "Fabrikaya yönlendirildi"]]} />
        <div className="grid gap-2">
          <Label htmlFor="kk-iletisim">E-posta ya da telefon (isteğe bağlı)</Label>
          <Input id="kk-iletisim" value={v.contact ?? ""} onChange={(e) => set("contact", e.target.value)} placeholder="Yönlendirdiysen, ulaşmak için" />
        </div>
        <SheetActions>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Vazgeç
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Kaydediliyor…" : "Kaydet"}
          </Button>
        </SheetActions>
      </form>
    </FormSheet>
  );
}

function Toggle<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium">{label}</span>
      <div className="grid grid-cols-2 gap-2">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={cn("rounded-lg border px-3 py-3 text-sm transition-colors", value === v ? "border-foreground bg-foreground text-background font-medium" : "hover:bg-muted/50")}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
