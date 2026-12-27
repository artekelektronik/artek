# Stok · Genel bakış is a daily deck too: the stock prepares the work, a person approves it

Stok · Genel bakış showed the same numbers every morning: products in stock, below the minimum, transfers on the way, open counts, a six-month in/out chart and stock by category. Little of it changed from day to day, nothing on it said what to do, and the owner stopped reading it.

From now on the screen is a Deste like Satış (ADR-0012). Each morning the daily cron, and the page itself when opened, deals the day's cards from the stock in a fixed order: alım (a product that runs out within 21 days at its own 90-day pace, or under its kritik seviye), Karaköy transferi (the vitrin has under 14 days of sales left and the depo can spare it), ölü stok (no exit for 180 days), radar (one researched market finding a day, made by Claude web search in the cron only), and on Monday a lesson (devir hızı, ölü stok, emniyet stoğu, ABC) told with our own figures. At most six cards a day, two alım among them, one stock-moving card per product a day; a product dealt with stays out for 14 days.

Every card says why it is here in one sentence and carries its checks (other Lokasyon, transfers on the way, open counts, price age) and a "Neden böyle" line that teaches the rule behind it. A person closes a card with one press: Alım listesine ekle (a row on the Alım listesi; the order itself is placed outside, by phone or e-mail), Transferi onayla (a real sevk through the Transfer flow), Uygun firmaları bul (sends the product to Ürün fırsatları), Fiyatı düşür (the suggested C price, 15% lower, saved through the price flow), Tamam or Okudum, Sonra (tomorrow), Atla (with a reason). Geri al reopens a card and undoes what is safe to undo; a sevk stays and the card says so.

Motivation is real results: a product that got a mal kabul within 30 days of its alım card counts as a prevented stock-out, exits after an ölü stok card as melted stock, and the run of working days the deck was finished is shown with a goal of ten. Quantities are for everyone; amounts (alış değeri, the radar's purchase-price comparison) only for Finans holders.

The radar reads distributor prices, competitor stock, sector news and good firms' tactics in rotation, one topic a day, with sources and a confidence grade. It searches only the product's public name and code, never a firm or person, and when it finds nothing it deals no card rather than an invented one.

## Consequences

`stock_deck_card` keeps every card and how it was closed, so the Haftanın özeti and "Bu ay desteden çıkan" are counted from it; `purchase_list_item` keeps what the deck said to order. The six-month chart and stock by category moved to Stok → Grafikler; the stat tiles became the "Kontrol ettiklerim" list with links; Son hareketler, Bu hafta çıkışlar, the opening alert and the quick action buttons stayed. The radar costs one web-search call a day from the cron; without an API key the deck is dealt without it.
