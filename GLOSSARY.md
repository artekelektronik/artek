# Artek Operasyon

Artek's internal system for stock, custom transformer manufacturing, sales and customer follow-up. It is the single record of what Artek owns and where; public websites only read from it.

## Places and channels

**Lokasyon** (Location):
A place where stock sits. Today: Çekmeköy İmalathane (usable for production), Karaköy Mağaza (usable for sale) and Yedek (kept back; released by Transfer).
_Avoid_: Depo, ana depo, mağaza (on its own)

**Raf kodu** (Shelf code):
A label telling people where a product sits inside a Lokasyon. It helps finding and counting; stock is never tracked per shelf.

**Satış kanalı** (Sales channel):
How a Sipariş reached Artek: internet, phone or in person. A channel never holds stock of its own.
_Avoid_: Using a channel as a place or a stock pile

**Vitrin** (Storefront):
A public website that shows the products Artek offers, without quantities or stock codes. ferritnuve.com is a Vitrin.
_Avoid_: E-ticaret sitesi (unless it actually takes orders)

## Products

**Ürün** (Product):
Anything Artek tracks in stock, identified by a unique product code and counted in a single unit.

**Ticari mal** (Trade goods):
A product bought and resold as-is, such as ferrite cores, toroids and filters.
_Avoid_: Mağaza ürünü

**Malzeme** (Material):
A product consumed when building an Özel trafo. A product can be both Malzeme and Ticari mal.
_Avoid_: Hammadde stoğu as a separate pile

**Özel trafo** (Custom transformer):
A transformer Artek manufactures to a specific customer's request.

**Reçete** (Bill of materials):
The Malzeme one unit of an Ürün is built from. It is where the next job starts from, never a rule: it is saved from the last Fatura that built the Ürün (or its last Malzemeleri düzelt), or from Fiyat hesapla, and pre-fills the next one.

**Seri numarası** (Serial number):
The identity of one manufactured transformer unit; every unit gets its own, even within a batch. Ticari mal never has one.

## Stock

**Stok** (Stock):
The quantity of a product at a Lokasyon. There is one pile per product per Lokasyon; what it is for is decided by the product and by Rezervasyon, not by splitting the pile.
_Avoid_: Stok amacı, üretim stoğu, satış stoğu

**Rezervasyon** (Reservation):
A quantity of Stok held for a specific Sipariş or Üretim emri. Reserved stock is still physically present but not available to anyone else.

**Kritik seviye** (Minimum level):
The quantity per product, set by the engineer, below which the system warns. It never blocks anything.
_Avoid_: Güvence stoğu, emniyet stoğu

**Stok hareketi** (Stock movement):
A recorded change in stock with product, quantity, place, user, time and reason. Balances come only from movements.
_Avoid_: Changing a balance without a movement

**Stok düzenleme** (Stock correction):
An admin setting a wrongly entered balance to the right number at once. It posts a Stok hareketi for the difference, so the change stays on record.

**İşlem geçmişi** (Activity history):
Who did what and when across the whole system, for admins: Ürün, Fiyat, Stok hareketi, Fatura, Gider, Müşteri, Aday and Kullanıcı. Fiyat, Fatura and Gider rows need the Finans paneli, Müşteri and Aday rows the Müşteri paneli. Admins get it as a daily email and a Monday summary.

**Transfer**:
Moving stock between two Lokasyon in two steps, sent and received; while on the way it belongs to neither.

**Sayım** (Stock count):
A physical count of products at a Lokasyon; each counted line is compared with the balance at the moment it was counted, and approved differences become Stok hareketi.

**Açılış sayımı** (Opening count):
The first Sayım that establishes starting balances when the system goes live.

**Stok girişi** (Stock entry):
The screen where counted stock is typed per product, side by side for every Lokasyon. Until a Lokasyon is open it fills its Açılış sayımı; after that, approved quantities add to the balance. Goods bought from a supplier go through Mal kabul instead.

**Alış fiyatı / Satış fiyatı** (Purchase / sale price):
The current price per unit of an Ürün, each in TL, USD or EUR. Only the Finans paneli sees them.

**Brüt kâr** (Gross profit):
Confirmed sales minus what the sold Ürünler cost: each line at its Ürün's Alış fiyatı (converted at the TCMB rate of the invoice date), or for an Özel trafo built from Malzeme, at those materials' prices. A line with no Ürün or no Alış fiyatı has no cost; it is shown apart and left out, never counted as free.

**Saat ücreti** (Hourly rate):
What an hour of production work costs, in TL: one number for the company, typed by a Finans holder. Changing it changes every İşçilik.

**İşçilik** (Labour):
What the work on a trafo costs: time × Saat ücreti. A Fatura line built from Malzeme uses the hours typed for that job; without them, the Ürün's usual minutes per unit. It is used when pricing and in a built line's kâr; wages are Gider, so it is never subtracted from Brüt kâr or Net.

**Fiyat hesapla** (Price calculator):
The screen that works out what a trafo job costs today (its Malzeme at today's Alış fiyatı and TCMB rate, plus İşçilik) and what it sells for at a chosen kâr, a percentage on top of cost. It moves no stock.

**Fiyat çalışması** (Price study):
One saved calculation from Fiyat hesapla for one job: its materials and minutes per unit, quantity, and the kâr or price that was typed. Every trafo job is different, so a çalışma stands on its own; it can be reopened, changed, or copied for a similar job.

**Malzemeleri düzelt** (Correct materials):
Changing, on a confirmed Fatura, the Malzeme and hours a built line really used. Only what changed moves Stok: a material no longer listed comes back as a ters kayıt, a new or changed one goes out. See ADR-0009.

**İşe göre** (By business):
Brüt kâr split in two: Trafo, the Fatura lines built from Malzeme, and Ticari mal, every other line. The two add up to Brüt kâr.

**Trafo kârlılığı** (Trafo profitability):
Per trafo and per Müşteri: the sale of each line built from Malzeme minus those materials and its İşçilik.

**Net** (Monthly result):
A month's Brüt kâr minus its Giderler, KDV hariç: sales by invoice date, expenses by their date. A month with sales of unknown cost is marked as incomplete.

**Stok değeri** (Stock value):
Stok times a price, converted to TL at today's TCMB döviz satış rate. It is worked out when shown, never stored. Products with no price are left out and counted.

## Sales and manufacturing

**Sipariş** (Order):
What a customer orders from Artek, from either business: Ticari mal from stock or an Özel trafo to be built.
_Avoid_: Satış (for the order itself)

**Üretim emri** (Production order):
The shop-floor job that builds an Özel trafo. Each Özel trafo line on a Sipariş creates one Üretim emri.
_Avoid_: İş, proje, PRJ

## Invoices and customers

**Fatura** (Sales invoice):
A sales invoice Artek issued in QNB Dijital Köprü, uploaded here as a PDF and identified by its ETTN. This app reads invoices; it never issues or changes them. An upload is a taslak until a person confirms its Müşteri and Ürün lines; only a confirmed Fatura counts in Finans and takes its lines from Stok. A line of an Özel trafo takes its Malzeme out as üretim tüketimi instead. An İade fatura puts its lines back into Stok and is not counted as a sale. A Fatura can be typed by hand before its PDF exists; it can be confirmed only once the PDF with the same number is uploaded.
_Avoid_: Using Fatura for a supplier's invoice on a Mal kabul

**Proforma**:
A sale typed before, or instead of, its e-invoice, numbered `PRF-…`. Confirmed when the goods are delivered, which takes their stock. When the e-Fatura arrives it is attached to the proforma and the proforma becomes that Fatura. A proforma that is never invoiced still counts as a sale, shown as faturasız. See ADR-0008.

**Tahsilat** (Payment):
Money a customer paid for one sale: date, amount (KDV dahil), method and a note. A sale is beklenen ödeme until its Tahsilatlar reach its total; sales before 1 Kasım 2026 count as paid.

**Gider** (Expense):
Money Artek pays out that never enters Stok: kira, maaş, SGK, vergi, kargo and the like, with its date, category and amount KDV hariç and dahil, optionally with its receipt. A Gider can repeat every month (kira, maaş, SGK), until an end date or until stopped; each month's entry is its own Gider and can be changed alone. Only the Finans paneli sees Giderler. Goods bought to sell or to build with are not a Gider: they enter Stok by Mal kabul and are counted as cost when sold, or they would be subtracted twice.
_Avoid_: Masraf (for the same thing), Fatura (a Fatura is a sale), entering a purchase of Ticari mal or Malzeme as a Gider

**Müşteri** (Customer):
A buyer on Artek's sales invoices, identified by the VKN (company) or TCKN (şahıs firması) printed on them.
_Avoid_: Cari (accounting term), firma (when it's a customer specifically)

**Öncelik** (Follow-up priority):
Which group a Müşteri falls in for follow-up, worked out from its invoices: Geri kazan, Tekrar getir, Büyüt, Takipte tut or Sonra. It is computed, never typed in.

**Talep** (Quote request):
What a visitor sends from the quote form on ferritnuve.com: who they are, how to reach them, what they need, optionally a photo, and the page they wrote from. Each one is its own row, also when it comes from a Müşteri or from someone who wrote before. It is Yeni until someone marks it Yanıtlandı or Kapandı. It arrives by email and in the Müşteri paneli.
_Avoid_: Aday (an Aday is a firm we found; a Talep is a message someone sent us), Sipariş

**Takip** (Follow-up):
The next date someone should contact a Müşteri. On that day the Müşteri appears in the admins' daily email.

**Panel** (Private panel):
One of the owner's private screens, granted per user by name: the Müşteri paneli (customers and follow-up) and the Finans paneli (sales and invoices). Only admins can hold one, and holding the admin role does not open either.

**Deste** (Deck):
The day's cards on Satış · Genel bakış, dealt by the server each morning in a fixed order (gelen talep, teklif, tekrar alım, geri kazan, sessiz, aday) and closed one by one with a single press. Nothing is sent by the system; Gönder opens the text in the person's mail app. See ADR-0012. Stok · Genel bakış has its own Deste (alım, Karaköy transferi, ölü stok, radar, haftanın dersi), dealt from the stock's own pace; see ADR-0013.
_Avoid_: Huni, aşama, skor, pipeline

**Finans destesi** (Finance deck):
The money cards on Finans · Genel bakış, dealt by the server in a fixed order: ay kapanışı (last month in sentences and a proposed goal for the new one), ayın gidişatı (the month runs under its pace), vadesi geçen tahsilat (a confirmed sale unpaid thirty days on, with a ready reminder), kur zıpladı (USD or EUR moved since the prices were last touched and TL prices fell under cost), büyük fatura. Four a day at most, each closed with one press; Ödendi writes the Tahsilat, Hedefi kaydet writes the Hedef, Gönder opens the mail app. Above the deck one sentence says where the month stands against its Ciro goal in working days. Sales cards stay in the Deste; the Finans destesi only says what waits there. See ADR-0014.
_Avoid_: Nakit akışı (there is no bank balance in the app), skor, dashboard

**Hal** (Customer state):
Which of five states a firm is in on Müşteriler, computed from invoices, follow-ups and the Deste on every load and never set by hand: Düzenli alıyor, Soğuyor, Bir-iki kez aldı, Tekrar aranmalı, Henüz almadı. "Soğuyor" is relative: a regular firm idle for more than 1,5 × its own rhythm (the average gap between its order days). See ADR-0013.
_Avoid_: Etiket, aşama, segment

**Hafıza boşluğu** (Memory gap):
Something Müşteriler does not know about a firm yet: Muhatap, Ne üretiyor, Son konuşma, and for a cooling firm Neden bıraktı. The page asks one a day; "Bilmiyorum" rests the firm a month; the open ones go by e-mail on Friday. A firm with the first three filled is one we "know". See ADR-0013.
