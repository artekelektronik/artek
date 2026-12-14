"use client";

import { ClipboardList } from "lucide-react";
import { Button } from "@artek/ui/components/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@artek/ui/components/dialog";
import { OpenCountForm } from "../sayim/open-count-form";

export function CountDialog({ lokasyon, categories }: { lokasyon: { id: string; name: string }[]; categories: string[] }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <ClipboardList /> Sayım başlat
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sayım başlat</DialogTitle>
          <DialogDescription>Sayım sırasında satış ve transfer durmaz; fark, onaylandığında bir kez düzeltme hareketi olur.</DialogDescription>
        </DialogHeader>
        <OpenCountForm lokasyon={lokasyon} categories={categories} kind="sayim" />
      </DialogContent>
    </Dialog>
  );
}
