# Hedefler count Ciro from every issued invoice, not only confirmed ones

The owners set monthly goals (Hedefler): a Ciro hedefi, monthly growth, Ciro at least 1,5× Giderler, a Brüt kâr marjı, a ceiling on Bekleyen tahsilat and a number of Özel trafo. Under ADR 0006 only confirmed invoices count in Finans, but most invoices still wait in taslak (24 of 803 were confirmed when Hedefler arrived), so a Ciro read from confirmed invoices alone would look far below any goal. Hedefler therefore count Ciro from every issued invoice, taslak or confirmed, KDV hariç, leaving out İade and archived ones. Brüt kâr marjı and Özel trafo still come from confirmed invoices only, because both need the lines matched to Ürünler.

## Consequences

- Ciro on Hedefler and on the Ana sayfa can be higher than the Satış total in Finans; the page says which invoices it counts.
- An İade lowers neither Ciro nor its goal; it is left out, as in Finans.
- Özel trafo counts trafo sold (invoice lines built from materials, ADR 0009), not trafo produced; there is no production record yet.
- The Kredi hint is a fixed rule, not advice: when last month's Ciro beat its goal (or Giderler × the karşılama goal), the extra is suggested for the open Kredi with the highest yearly faiz, up to its remaining anapara.
