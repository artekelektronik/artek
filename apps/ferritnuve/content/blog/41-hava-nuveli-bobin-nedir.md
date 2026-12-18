# Hava nüveli bobin nedir, nerede kullanılır? Endüktans hesabı ve ferrit nüveli bobinle farkı

Hava nüveli bobin, sarımın içinde manyetik malzeme bulunmayan bobindir; nüvesiz bobin veya havalı bobin olarak da anılır ve endüktansı yalnızca sarımın geometrisinden gelir. Nüve olmadığı için doyma ve nüve kaybı yoktur, endüktans akımla düşmez ve yüksek frekansta yüksek Q elde edilir. Bedeli sarım başına düşük endüktanstır: aynı değer için daha çok sarım ya da daha büyük bir bobin gerekir ve manyetik alan bobinin dışına yayılır. Tek katlı bir hava nüveli bobinin endüktansı Wheeler formülüyle yaklaşık olarak hesaplanır.

## Hava nüveli bobin nedir, nüvesiz bobinden farkı var mı?

Hava nüveli bobin ile nüvesiz bobin aynı şeydir: sarımın ortasında ferrit, demir tozu veya sac gibi manyetik bir malzeme yoktur. TDK'ya göre boşlukta bağıl geçirgenlik (µr) 1'dir, ferrimanyetik malzemelerde ise 1'den çok büyüktür; TDK hava aralığını da geçirgenliği 1 olan bölge olarak ele alır. [1] Nüve geçirgenliğinin endüktansa etkisi için [manyetik geçirgenlik rehberine](https://www.ferritnuve.com/blog/manyetik-gecirgenlik-nedir) bakın.

“Hava nüveli” adı, bobinin havada asılı durduğu anlamına gelmez. Vishay'e göre seramik veya fenolik bir gövde üzerindeki bobinler de çoğu zaman hava nüveli diye anılır: bu malzemelerin manyetik özelliği yoktur ve geçirgenliği artırmaz; gövdenin asıl işi bobine biçim vermek, bazı tasarımlarda da bağlantı uçlarını tutmaktır. [2] Kalın telden veya bakır borudan yapılan bobinler gövdesiz, kendi kendini taşıyan biçimde de kullanılır; Ambrell, endüksiyon ısıtma bobinlerinin bakır borunun bir kalıp mili çevresinde helis biçiminde şekillendirilmesiyle yapıldığını anlatır. [3]

## Hava nüveli bobinin avantajları nelerdir?

Hava nüveli bobinin avantajları, nüveden gelen sınırlamaların ortadan kalkmasından doğar:

- **Doyma yok:** Vishay'e göre DC akımla endüktans düşüşü nüvenin manyetik özelliklerinden kaynaklanır ve nüve doyması hava nüveli bobinlerde söz konusu değildir. [2] Endüktans bu yüzden akım arttıkça düşmez.
- **Nüve kaybı yok:** Vishay, seramik ve fenolik gövdeli hava nüveli bobinlerin düşük endüktans, çok düşük nüve kaybı ve yüksek Q gereken yüksek frekans uygulamalarında kullanıldığını yazar. [2]
- **Sıcaklıkta kararlılık:** Seramiğin ısıl genleşme katsayısı çok düşüktür; Vishay bunun çalışma sıcaklığı aralığında görece yüksek endüktans kararlılığı sağladığını belirtir. [2]
- **Dar tolerans ve yüksek Q:** Coilcraft, ferrit nüvenin endüktansın sıcaklıkla daha çok değişmesi, daha geniş tolerans, daha düşük Q ve daha düşük doyma akımı gibi yeni sınırlamalar getirebileceğini yazar; ayarlı devrelerde ve empedans uyumlamada ise dar endüktans toleransı istenir. [4]

## Hava nüveli bobinin dezavantajları nelerdir?

Başlıca bedel, sarım başına düşük endüktanstır. Vishay'e göre aynı nüve biçimi, boyutu ve sargıda geçirgenliği yüksek malzeme daha yüksek endüktans verir. [2] Coilcraft da ferrit nüveli bir bobinin daha az sarımla daha yüksek akım kapasitesine ve daha düşük DC dirence ulaşabildiğini belirtir. [4] Hava nüveli bobinde aynı endüktans için daha çok sarım veya daha büyük çap gerekir; daha çok sarım daha uzun tel, dolayısıyla daha yüksek DC direnç demektir.

- **Alan bobinin dışına yayılır:** Vishay, nüvenin manyetik alanın çoğunu içinde tuttuğu bobinleri ekranlı sayar; toroid, pot ve E nüveler bu türdendir. [2] Hava nüveli bobinde alanı toplayan bir nüve yoktur. TI, endüktif algılama bobinlerinde kaybı artırmamak için sensör çapının en az %30'u kadar mesafede toprak ve besleme düzlemleri dahil iletken bulundurulmamasını önerir. [5] Yakındaki metal parçalar ve başka bobinler bu alandan etkilenir; yerleşim buna göre planlanmalıdır.
- **Mekanik destek gerekir:** İnce telli bir sarım kendini taşıyamıyorsa bir gövde gerekir; Vishay'in örnek verdiği seramik ve fenolik gövdeler manyetik değildir. [2]

## Hava nüveli bobin nerelerde kullanılır?

Hava nüveli bobin, düşük ve kararlı endüktansın, düşük kaybın ve yüksek Q'nun gerektiği yüksek frekans devrelerinde kullanılır. [2]

- **RF ayarlı devreler ve filtreler:** Coilcraft'a göre yüksek Q dar bant genişliği sağlar; bu, bobin bir LC tank (osilatör) devresinin parçası olduğunda veya dar bant geçiren filtrelerde önemlidir. Yüksek Q ayrıca düşük araya girme kaybı demektir. [4] Wheeler'ın 1928 tarihli formülleri de radyo frekansı bobinleri için yayımlanmıştır. [6]
- **Endüksiyon ısıtma:** Ambrell'e göre iş bobinindeki alternatif akım alternatif bir manyetik alan oluşturur, bu alan iş parçasında akım indükler ve parça I²R kaybıyla ısınır; bobinler su soğutmalı bakır borudan yapılır. [3] Bazı bobinlerde alanı yoğunlaştırmak için yüksek frekansta ferrit yoğunlaştırıcılar eklenir. [3]
- **Endüktif sensörler:** TI'nin endüktif algılama notundaki sensörler baskılı devre üzerindeki spiral bobinlerdir; algılama mesafesini bobinin dış çapı belirler ve çap, beklenen en büyük algılama mesafesinin iki katından büyük olmalıdır. [5] TI, ferrit boncuğun sensör bobini olarak kullanılmamasını da belirtir. [5]

## Hava nüveli bobin endüktansı nasıl hesaplanır?

Havalı bobin hesabında en çok kullanılan bağıntı, Harold A. Wheeler'ın 1928'de yayımladığı tek katlı (helis, solenoid) bobin formülüdür: [6]

**L = a² × n² / (9a + 10b)**

- L: endüktans, mikrohenri (µH)
- a: bobinin yarıçapı, inç
- b: sargının uzunluğu, inç
- n: sarım sayısı

Wheeler'a göre formül, b > 0,8a olan bobinlerde yüzde 1 içinde doğrudur. Sarım sayısı çok az olduğunda, sarımlar arası boşluk çok büyük olduğunda ya da deri etkisi ve dağılmış kapasite önem kazandığında doğruluk düşer. [6] Daha kısa bobinler için aynı makale paydası 8a + 11b olan ikinci bir formül verir ve 2a > b > 0,2a aralığında yüzde 5 doğruluk belirtir. [6]

Ölçüler santimetreyse 1 inç = 2,54 cm dönüşümüyle formül L ≈ a² × n² / (22,86a + 25,4b) olur; a ve b santimetre, L yine mikrohenridir.

**Örnek (varsayımsal değerler):** Yarıçapı 0,5 inç (12,7 mm, yani çapı 25,4 mm), sargı uzunluğu 1 inç (25,4 mm) olan 20 sarımlı bir bobin düşünelim. b = 1, 0,8a = 0,4'ten büyük olduğu için formül geçerlidir.

- L = 0,5² × 20² / (9 × 0,5 + 10 × 1) = 100 / 14,5 ≈ 6,9 µH.
- Santimetreyle: 1,27² × 400 / (22,86 × 1,27 + 25,4 × 2,54) ≈ 645,2 / 93,6 ≈ 6,9 µH.
- Aynı uzunluğa daha ince telle 40 sarım sığdırılırsa endüktans n² nedeniyle dört katına, yaklaşık 27,6 µH'ye çıkar.

Formül bir başlangıç değeridir; bitmiş bobinin endüktansı ölçülerek doğrulanır.

## Öz rezonans frekansı (SRF) ve Q neden önemlidir?

Her bobinin, üzerinde artık bobin gibi davranmadığı bir öz rezonans frekansı vardır. Vishay'e göre her sarım bir kondansatör plakası gibi davranır; bu dağılmış kapasite endüktansa paraleldir ve onunla öz rezonans frekansında (SRF) rezonansa girer. SRF'nin üzerinde kapasitif reaktans baskın hale gelir ve Q, SRF'de sıfırdır. [2]

Coilcraft SRF'yi f0 = 1 / (2π√(LC)) ile tanımlar. Filtre ve empedans uyumlama uygulamalarında SRF'nin çalışma frekansının en az 10 katı olmasını, şok bobini uygulamalarında ise bastırılacak frekansa yakın olmasını önerir; endüktans büyüdükçe sarım kapasitesi artar ve SRF düşer. [4] Örnekteki 6,9 µH'lik bobinin dağılmış kapasitesi varsayımsal olarak 2 pF olsaydı SRF = 1 / (2π × √(6,9 µH × 2 pF)) ≈ 42,8 MHz olurdu; 10 kat kuralıyla bobin yaklaşık 4,3 MHz'e kadar kullanılabilirdi.

Q, bobinin kayıplarının ölçüsüdür. Vishay'e göre Q = XL / Re = 2πfL / Re'dir; Re telin DC direnci, nüve kayıpları ve deri etkisinden oluşur, bu yüzden Q her zaman bir test frekansıyla verilir. [2] Hava nüveli bobinde nüve kaybı olmadığından Re'yi esas olarak tel belirler; yüksek frekansta telin direnci için [deri etkisi ve litz teli rehberine](https://www.ferritnuve.com/blog/deri-etkisi-litz-teli) bakın. Örneğin 1 MHz'de 6,9 µH'lik bobinin reaktansı 2π × 1 MHz × 6,9 µH ≈ 43 Ω'dur; etkin direnç varsayımsal olarak 0,5 Ω olsaydı Q ≈ 87 olurdu.

## Ferrit nüveli bobin ne zaman daha iyi bir seçimdir?

Gereken endüktans küçük bir hacimde, az sarımla ve düşük DC dirençle elde edilmek isteniyorsa ferrit nüve genellikle daha uygundur. [4] Vishay toroid, E ve çoğu pot nüveyi kapalı manyetik yollu, çubuk ve ekransız makara nüveleri açık yollu sayar. [2] Seçim şu sorulara göre yapılır:

- **Alan bobinin içinde kalmalı mı?** Kapalı manyetik yol gerekiyorsa [ferrit toroid nüve seçim rehberine](https://www.ferritnuve.com/blog/ferrit-toroid-nuve-secimi) bakın.
- **Endüktans artmalı ama yapı açık kalabilir mi?** Çubuk nüve açık manyetik yollu bir nüvedir; [2] ayrıntılar [ferrit çubuk nüve seçim rehberinde](https://www.ferritnuve.com/blog/ferrit-cubuk-nuve-secimi).
- **Bobin DC akım taşıyacak mı?** Ferrit nüveli güç bobininde doyma ve hava aralığı belirleyicidir; bkz. [nüve doyması ve hava aralığı rehberi](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi).

Yüksek Q, dar tolerans, sıcaklık kararlılığı ve akımla düşmeyen endüktans öne çıkıyorsa hava nüveli bobin daha uygundur. [2][4] Katalogdaki [ferrit ürünler](https://www.ferritnuve.com/products?categories=Ferrit) nüve parçalarıdır, bitmiş bobin değildir.

## Artek’te projenize özel hava nüveli bobin üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar; hava nüveli bobinler, projenize özel üretilen bobin ve indüktörler arasındadır. Teklif en geç 2 gün içinde verilir; ücretli numune onaylandıktan sonra seri üretime geçilir. Teknik ekibimizin talebinizi değerlendirebilmesi için şunları belirtin:

- Hedef endüktans, toleransı ve ölçüm frekansı.
- Çalışma frekansı; varsa istenen en düşük Q ve en düşük SRF.
- Sürekli (RMS) akım, tepe veya darbe akımı ve soğutma koşulu.
- Tel tipi ve çapı, bobin çapı ve uzunluğu için sınırlar, bağlantı uçlarının biçimi.
- Bobinin gövdesiz, kendi kendini taşıyan yapıda mı, yoksa bir gövde (karkas) üzerinde mi olacağı.
- Numune adedi ve öngörülen seri adet.

Hazırlık için [özel indüktör teklif rehberine](https://www.ferritnuve.com/blog/ozel-induktor-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Hava nüveli bobin doyar mı?

Hayır. Doyma, nüvenin taşıyabileceği akı yoğunluğunun sınırından kaynaklanır ve Vishay nüve doymasının hava nüveli bobinlerde söz konusu olmadığını belirtir. [2] Akımı sınırlayan, telin direncinde oluşan kayıp ve bunun yol açtığı sıcaklık artışıdır. [4]

### Nüvesiz bobin ile hava nüveli bobin aynı şey midir?

Evet, iki ad da manyetik nüvesi olmayan bobini anlatır. Seramik veya fenolik bir gövde üzerindeki bobinler de bu malzemeler geçirgenliği artırmadığı için çoğu zaman hava nüveli diye anılır. [2]

### Hava nüveli bobinin sarım sayısı nasıl bulunur?

Wheeler formülü sarım sayısı için çözülür: n = √(L × (9a + 10b)) / a; L mikrohenri, a yarıçap ve b uzunluk inç cinsindendir. [6] Örneğin yarıçapı 0,5 inç, uzunluğu 1 inç olan bir bobinde 10 µH için n = √(10 × 14,5) / 0,5 ≈ 24 sarım çıkar; sonuç ölçümle doğrulanmalıdır.

## Teknik kaynaklar

- [1] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [2] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [3] [Ambrell: Endüksiyon ısıtma iş bobinleri](https://www.ambrell.com/hubfs/Ambrell_PDFs/411-0168-10.pdf).
- [4] [Coilcraft: RF indüktör seçiminde temel parametreler (belge 671)](https://www.coilcraft.com/pdfs/doc671_Selecting_RF_Inductors.pdf).
- [5] [Texas Instruments: LDC ile endüktif algılama uygulamaları için sensör tasarımı (SNOA930)](https://www.ti.com/lit/an/snoa930c/snoa930c.pdf).
- [6] [Proceedings of the IRE: H. A. Wheeler, Radyo bobinleri için basit endüktans formülleri (1928)](https://doi.org/10.1109/JRPROC.1928.221309).
