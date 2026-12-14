import { redirect } from "next/navigation";

// Prices moved into Ürünler; old links land on the products still missing one.
export default function PricesPage() {
  redirect("/urunler?fiyat=yok,alis_eksik,satis_eksik");
}
