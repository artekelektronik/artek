# A Fatura can be recorded on a Lokasyon that has no Açılış sayımı yet

Karaköy Mağaza sells every day, but its Açılış sayımı has not been done, and until now only an opened Lokasyon could be picked on a Fatura. Karaköy sales were confirmed with "Stoğa dokunma" and no Lokasyon, so nobody could tell how much was sold from Karaköy.

A Fatura's Lokasyon now says where the sale was made (or where a return came back to), whether or not stock is kept there. A Lokasyon awaiting its Açılış sayımı can be picked; nothing leaves its stock, and no line may be set to "Stoktan düş" there. When its count is done, sales from that day on leave stock as everywhere else.

The Lokasyon of a confirmed Fatura can be changed afterwards while none of its lines left stock, so older Karaköy sales can be marked as such. Once a line has left stock, the Lokasyon is fixed: changing it would need a reversal, which is done by deleting and re-confirming the Fatura.

## Consequences

The Faturalar table gets a Lokasyon column with a filter, so the totals over the filtered rows give each Lokasyon's sales. A Fatura confirmed with no stock line still carries its Lokasyon. The reversal document posted when a Fatura is deleted takes its Lokasyon from the movements, not from the Fatura.
