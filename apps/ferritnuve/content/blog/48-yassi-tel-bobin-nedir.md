# Yassı tel bobin nedir? Dik sarım (edgewise), yuvarlak telle farkı ve DC direnç hesabı

Yassı tel bobin, yuvarlak tel yerine dikdörtgen kesitli bakır iletkenle sarılan bobindir ve yüksek akımı düşük DC dirençle, küçük bir yükseklikte taşımak için kullanılır. Dik sarımda (edgewise veya helisel sarım) şerit dar kenarı üzerine bükülür ve turlar helis biçiminde üst üste dizilir. Sınırı yüksek frekanslı akımdır: DC direnci çok düşük bir yassı tel sargının AC direnci, deri ve yakınlık etkisi nedeniyle bunun onlarca katına çıkabilir.

## Yassı bakır tel ve yassı tel bobin nedir?

Yassı bakır tel, kesiti çapla değil genişlik ve kalınlıkla tanımlanan iletkendir; örneğin 6 × 1 mm. Yassı tel bobin ise bu iletkenin belirli bir açıklık, tur sayısı ve uç biçimiyle sarılmış halidir. Sarımlar birbirine değecek kadar yakın olduğundan iletken yalıtımlıdır; Vishay, dik sarımlı bir serisinde poliamid yalıtımlı bakır kullanır. [1]

Bobin nüveli veya nüvesiz olabilir. TDK'nın ERU 33 serisi helisel yassı tel sargıyı ferrit nüveyle, [2] Vishay'in IHDC serisi dik sarımlı yassı teli demir tozu alaşımı nüveyle birleştirir. [1] Nüvesiz yapının özellikleri için [hava nüveli bobin rehberine](https://www.ferritnuve.com/blog/hava-nuveli-bobin-nedir) bakın.

## Dik sarım (edgewise) ile yatık sarım arasındaki fark nedir?

Fark, şeridin hangi kenarı üzerine büküldüğüdür:

- **Dik sarım (edgewise, helisel):** Şerit dar kenarı üzerine bükülür, geniş yüzü bobin eksenine dik durur ve turlar üst üste dizilir. Şeridin genişliği bobinin radyal kalınlığını, kalınlığı ise tur başına yüksekliği belirler.
- **Yatık sarım (flatwise):** Şerit geniş yüzü üzerine bükülür. Turlar iç içe sarılırsa folyo rulosuna benzeyen bir spiral oluşur: bobinin yüksekliği şerit genişliği kadardır, her tur dış çapı büyütür.

Bourns araştırmacılarının da yer aldığı bir çalışma, dolu iletkenli seçenekler arasında yassı spiral ve helis biçimlerini üstün bulur; spiral biçimde yakınlık etkisinin sorun olduğunu ve bu biçimin yüksek frekanslı düzlemsel trafolara daha uygun olduğunu belirtir. [4]

## Yassı tel neden kullanılır?

- **Doldurma oranı:** Yuvarlak teller arasında boşluk kalır. Bourns, sargıda kullanılmayan alanı yassı telde %5, yuvarlak telde %30 olarak verir. [3]
- **Düşük DC direnç:** Aynı hacme daha çok bakır sığar. Vishay, dik sarımlı yassı telin düşük [DC direnç](https://www.ferritnuve.com/sozluk#dc-direnc-dcr) ve yüksek akım kapasitesi sağladığını yazar. [1]
- **Düşük yükseklik:** TDK, helisel sarımlı ERU 33 serisini çok alçak profil ve küçük taban alanıyla tanımlar. [2]
- **Isı:** Bourns çalışması dolu yassı telin daha iyi ısıl iletkenlik ve DC direnç sağladığını, ancak dikkatli bir tasarım optimizasyonu gerektirdiğini belirtir. [4] Bu, soğutma gereğini kaldırmaz: TDK, bileşen sıcaklığı sınırını aşmamak için bobini bir soğutma sistemine bağlamanın gerekebileceğini yazar. [2]

## Yassı tel bobinin DC direnci nasıl hesaplanır?

Dik sarımlı dairesel bobinde ilk tahmin ortalama yarıçapla yapılır: [4]

**R = ρ × 2π × N × Rort / (t × w)**

Burada N tur sayısı, Rort iç yarıçap ile şerit genişliğinin yarısının toplamı, t şerit kalınlığı, w şerit genişliğidir. TI, bakırın özdirencini 1,724 × (1 + 0,0042 × (T − 20)) × 10⁻⁶ Ω·cm olarak verir. [6]

**Örnek (varsayımsal değerler):** Açıklığı 20 mm olan, 6 × 1 mm şeritten 12 turlu dik sarım.

- Ortalama yarıçap 10 + 3 = 13 mm, iletken boyu 2π × 13 × 12 ≈ 980 mm, kesit 6 mm².
- 20 °C'de R ≈ 1,724 × 10⁻⁸ × 0,980 / (6 × 10⁻⁶) ≈ 2,8 mΩ; 100 °C'de 1,336 katı, yaklaşık 3,8 mΩ.
- 30 A DC akımda kayıp I²R: 20 °C'de yaklaşık 2,5 W, 100 °C'de yaklaşık 3,4 W.

Yalıtım payı hariç bu bobin 12 mm yüksekliğindedir. Aynı yüksekliğe tek katta 12 tur yuvarlak tel sığdırmak için tel çapı 1 mm olmalıdır; bu bobinin direnci 20 °C'de yaklaşık 17,4 mΩ, yani altı kat fazladır. Karşılığında yassı tel bobinin dış çapı 22 mm yerine 32 mm olur. Kesiti yine 6 mm² olan yuvarlak telin çapı ise yaklaşık 2,76 mm'dir: DC direnci benzer çıkar, ama 12 turun yüksekliği 33 mm'yi bulur. Yassı telin kazancı bakırın kendisinden değil, bakırın yerleşiminden gelir.

Uç bağlantıları hesaba dahil değildir; bitmiş bobinin direnci ölçülerek doğrulanır.

## Yassı tel bobinin sınırları nelerdir?

**Deri ve yakınlık etkisi.** TI'ye göre 100 °C'deki bakırda sızma derinliği 100 kHz'de 0,024 cm, yani 0,24 mm'dir; katman kalınlığı bu değere ulaştığında veya onu aştığında, özellikle çok katmanlı sargılarda AC direnç yükselir. [5] Bourns, eşit kesitte yassı telin yüzeyinin yaklaşık %60 daha geniş olmasını [deri etkisine](https://www.ferritnuve.com/sozluk#deri-etkisi) karşı bir avantaj sayar. [3] Ancak bu, her tasarımda düşük AC direnç anlamına gelmez. Bourns çalışmasındaki 41 turlu, yaklaşık 8 × 0,58 mm şeritli ve ferrit nüveli prototipte DC direnç 12,4 mΩ ölçülmüş, sargının 100 kHz'deki AC direnci ise yaklaşık 425 mΩ olarak tahmin edilmiştir: yaklaşık 34 kat. [4]

Bu yüzden yassı tel, büyük DC akımın üzerinde küçük bir dalgalanma taşıyan bobinlere uygundur; TI de AC dalgalanması küçük filtre bobinlerinde çok daha yüksek bir AC/DC direnç oranının kabul edilebileceğini yazar. [5] Akımın büyük bölümü yüksek frekanslıysa [litz teli](https://www.ferritnuve.com/blog/deri-etkisi-litz-teli) değerlendirilmelidir. Aynı çalışmaya göre litz telinin doldurma oranı yaklaşık %50 veya daha düşüktür ve DC direnci daha yüksektir. [4]

**Hava aralığı.** Nüve aralığından saçılan akı, yakındaki iletkende girdap akımı oluşturur. Tek büyük aralığı küçük aralıklara bölmek ve sargıyı aralıktan uzaklaştırmak AC kaybı azaltır; uzaklaştırma bakır kesitini küçülttüğü için DC direnci artırır. [4]

**Büküm yarıçapı ve kalıp.** Dik sarımda şeridin dış kenarı uzar, iç kenarı sıkışır. Örnekteki bobinde iç kenarın bir turu 62,8 mm, dış kenarınki 100,5 mm'dir. Şerit genişledikçe ve açıklık küçüldükçe bu fark büyür; dikdörtgen bobinde en zorlanan yer köşelerdir. En küçük köşe yarıçapı şeride, yalıtıma ve kalıba bağlıdır ve tasarımın başında netleştirilmelidir.

**Sargı kapasitesi.** TI'ye göre tek katlı sargının uçtan uca kapasitesi çok düşüktür, ileri geri sarılan çok katlı sargılarda ise katmanlar arası kapasitenin etkisi büyür. [5] Tek katlı dik sarım bu açıdan elverişlidir.

## Yassı tel bobin nerelerde kullanılır?

Vishay, dik sarımlı IHDC serisi için güç faktörü düzeltme (PFC), DC akü filtresi, DC/DC dönüştürücü, yüksek akımlı diferansiyel mod şok bobini ve inverter uygulamalarını sayar. [1] TDK, ERU 33 serisini 48 V araç şebekesindeki buck/boost dönüştürücülerde ve DC-DC dönüştürücülerde enerji depolama bobini olarak konumlandırır. [2] Nüveli tasarımlarda akım sınırını sıcaklık kadar doyma da belirler; bkz. [nüve doyması ve hava aralığı rehberi](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi).

## Artek’te projenize özel yassı tel bobin talebi

Artek kataloğunda dikdörtgen, dairesel, kare, oval ve trapez biçimli, ayrıca toroid nüve üzerine sarılmış 23 [yassı tel bobin numunesi](https://www.ferritnuve.com/products?categories=YASSI-TEL) yer alır. Numuneler biçim ve uç seçeneklerini gösterir; projenize özel bir bobin için talebinizi teknik ekibimiz değerlendirir. Talebinizde şunları belirtin:

- Bobin biçimi, iç açıklık ölçüleri, köşe yarıçapı ve izin verilen en büyük dış ölçüler.
- İletken genişliği ve kalınlığı, yalıtım tipi, tur sayısı ve sarım yönü.
- Uçların çıkış yönü ve uzunluğu; delikli uçta delik çapı ve konumu, varsa kaplama isteği.
- Sürekli (RMS) ve tepe akım, dalgalanma akımı ve çalışma frekansı.
- Hedef endüktans ve en yüksek DC direnç; nüve kullanılacaksa tipi ve malzemesi.
- Çalışma gerilimi, ortam sıcaklığı ve soğutma koşulu.
- Numune adedi ve öngörülen seri adet; varsa teknik çizim.

Hazırlık için [özel indüktör teklif rehberine](https://www.ferritnuve.com/blog/ozel-induktor-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Yassı tel mi yuvarlak tel mi daha düşük dirençlidir?

Kesit alanı ve iletken boyu aynıysa DC dirençleri aynıdır. Yassı telin üstünlüğü, aynı yüksekliğe veya aynı sargı penceresine daha fazla bakır sığdırabilmesidir; bu sayede verilen hacimde daha düşük DC direnç elde edilir. Yüksek frekanslı akımda ise sonuç sargı düzenine ve nüve aralığına bağlıdır, ayrıca hesaplanmalı veya ölçülmelidir.

### Edgewise bobin ile helisel bobin aynı şey midir?

Yassı tel söz konusu olduğunda iki ad genellikle aynı yapıyı anlatır: şerit dar kenarı üzerine bükülür ve turlar eksen boyunca üst üste dizilir. Helisel sözcüğü tek başına yuvarlak telden sarılmış bobinler için de kullanılabildiğinden, talepte dik sarım veya edgewise ifadesini ve şerit ölçülerini birlikte yazmak karışıklığı önler.

### Teknik çizim olmadan yassı tel bobin talebi gönderilebilir mi?

Evet. Çizim yoksa bobinin dış ölçülerini, telin genişliğini ve kalınlığını, tur sayısını ve adedi paylaşabilirsiniz. Uçların yönünü ve delikleri gösteren bir fotoğraf veya ölçülü bir eskiz de değerlendirmeyi kolaylaştırır.

## Teknik kaynaklar

- [1] [Vishay: IHDC-1107BB-x0 dik sarımlı yassı tel yüksek akım bobini (belge 34701)](https://www.vishay.com/docs/34701/ihdc-1107bb-x0.pdf).
- [2] [TDK: ERU 33 yüksek akım yassı tel bobinleri (B82559A serisi)](https://www.tdk-electronics.tdk.com/inf/30/db/ind_2008/b82559_a033.pdf).
- [3] [Bourns: Yüksek frekans ve yüksek akım tasarımlarında yassı tel bobinlerin avantajları](https://www.bourns.com/docs/technical-documents/technical-library/inductive-components/application-notes/bourns_ic046_flatwire_inductor_appnote.pdf).
- [4] [Bourns: Yüksek akımlı kompakt DC-DC dönüştürücüler için yassı tel bobinlerin analitik tasarımı](https://bourns.com/docs/technical-documents/technical-library/inductive-components/publications/analytic_design_of_flat-wire_inductors_for_high-current_and_compact_dc-dc_converters.pdf).
- [5] [Texas Instruments: Manyetik tasarım 3 — sargılar (SLUP125)](https://www.ti.com/lit/ml/slup125/slup125.pdf).
- [6] [Texas Instruments: Bobin ve flyback transformatörü tasarımı (SLUP127)](https://www.ti.com/lit/ml/slup127/slup127.pdf).
