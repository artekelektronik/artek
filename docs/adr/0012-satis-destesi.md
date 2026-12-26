# Satış · Genel bakış is a daily deck of cards, not a dashboard

Until now Satış · Genel bakış showed Takipler charts and customers by priority. Nobody worked from it: requests arrived and waited, teklifler went out and nobody followed them, and the orders that came in came from customers calling us.

From now on the screen is a Deste: every morning, and whenever a Talep comes in, the server deals the day's cards in a fixed order: gelen talep, teklif takibi, tekrar alım vakti gelen müşteri, geri kazanılacak müşteri, siteden gelip sessiz kalan, aday. At most eight a day, Adaylar two a week. Each card carries why it is here (from our records), a ready text, and the checks that were made (fiyat maliyet altında mı, rakip mi, son 14 günde yazılmış mı, stok yetiyor mu, vadesi geçmiş alacak var mı). A person closes a card with one press: Gönder, Sonra, Atla, or Aradım with one question. Gönder opens the text in their own mail app; the system sends nothing to customers.

The only rule is "gelen talebe ve teklife aynı gün cevap". There are no stages, funnels or scores. Motivation is the run of days the deck was finished and the orders that followed a card within thirty days.

Writing falls to the `yazi` owner, calling to `telefon`, decided per card, not per person. On a phone the Telefon cards come first.

## Consequences

`deck_card` keeps every card and how it was closed, so the Haftanın özeti and "Bu ay desteden çıkan" are counted from it. A `quote` now carries `sent_on` and `outcome`, so an unsent or unanswered teklif can be dealt. A Karaköy walk-in or call is a `quote_request` with source `karakoy`; a referral to the factory lands in the deck at once. The Monday e-mail with the week's sentences goes with the other weekly reports from the daily cron. The old Takipler and priority charts are gone; Takipler, Adaylar and Talepler screens are unchanged and linked from the bottom of the page.
