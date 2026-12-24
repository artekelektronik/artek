# Kaçak endüktans nedir? Transformatörde ölçümü, formülü ve etkileri

Kaçak endüktans, bir transformatörde bir sargının ürettiği akının diğer sargıya bağlanmayan bölümünün devrede sargıya seri bir endüktans olarak görünmesidir. Sekonder kısa devre edilip primerin endüktansı ölçülerek bulunur ve kuplaj katsayısıyla ilişkisi k = √(1 − Lkısa / Laçık) bağıntısıdır. Flyback devresinde gerilim sıçramasına ve kayba yol açtığı için küçük tutulur, LLC rezonans dönüştürücüde ise rezonans bobini olarak bilinçli biçimde kullanılabilir.

## Kaçak endüktans neden oluşur, kuplaj katsayısıyla ilişkisi nedir?

Texas Instruments'a (TI) göre kaçak endüktans, akının sargılar arasında kusursuz bağlanmaması yüzünden sargıların arasındaki manyetik olmayan bölgelerde depolanan enerjiyi temsil eder. Eşdeğer devrede sargılara seridir ve depolanan enerji yük akımının karesiyle orantılıdır. [1]

Kuplaj katsayısı (k) aynı olguyu oran olarak anlatır. onsemi, k değerini iki ölçümden hesaplar: [2]

**k = √(1 − Lkısa / Laçık)**

- Laçık: sekonder açıkken primerden ölçülen endüktans
- Lkısa: sekonder kısa devreyken primerden ölçülen endüktans

Kaçak endüktans sıfır olsaydı k = 1 olurdu. TI, flyback trafolarında kaçak endüktansın çoğu zaman mıknatıslanma endüktansının yüzde 1'i mertebesinde olduğunu yazar. [3]

## Kaçak endüktans nasıl ölçülür?

Ölçüm, devreden sökülmüş ve hiçbir kaynağa bağlı olmayan transformatörde LCR metreyle yapılır: önce tüm sekonderler açıkken primer endüktansı, sonra tüm sekonderler kısa devreyken kaçak endüktans ölçülür. [4] Sonucu en çok şu noktalar bozar:

- **Kısa devre bağlantısı:** Bourns, ölçüm ile simülasyon arasındaki farkın nedenleri arasında kısa devre çubuğunun direncini de sayar. [5]
- **Hangi sargının kısa devre edildiği:** Çok çıkışlı trafoda her seçim başka bir değer verir. onsemi'nin üç sargılı örneğinde primerden, yardımcı sargı kısa devreyken 199 µH, güç sargısı kısa devreyken 127 µH ölçülür. [2]
- **Test frekansı:** Değer, frekansıyla birlikte yazılmalıdır; Bourns numunelerini 80 kHz'de ölçmüştür. [5]
- **Model farkı:** onsemi'ye göre kısa devre ölçümü her devre modelinde doğrudan primer kaçak endüktansı vermez. Kaçağın iki sargıya paylaştırıldığı modelde primer payı (1 − k) × Laçık olur. [2]

## Flyback devresinde kaçak endüktans ne yapar?

MOSFET kesime geçtiğinde kaçak endüktanstaki akım sekondere aktarılamaz. TI'a göre bu, savak gerilimini çıkıştan yansıyan gerilimin üzerine çıkarır; bu yüzden direnç, kondansatör ve diyottan oluşan bir kenetleme (RCD snubber) devresi eklenir. [3] Kaçak endüktans anahtarlama geçişlerini de yavaşlatır ve çıkışa gidecek enerjinin bir bölümünü alır. [6]

Kaçak endüktansta her saniye depolanan enerji şöyle hesaplanır: [3]

**P = 1/2 × Lk × I² × f**

**Örnek (varsayımsal değerler):** Laçık = 500 µH, Lkısa = 10 µH, primer tepe akımı 1,2 A, anahtarlama frekansı 100 kHz olsun.

- Kuplaj katsayısı: k = √(1 − 10 / 500) = √0,98 ≈ 0,990.
- Çevrim başına enerji: 1/2 × 10 µH × 1,2² = 7,2 µJ.
- Güç: 7,2 µJ × 100 kHz = 0,72 W.
- Kaçak endüktans 5 µH'ye indirilirse aynı koşulda 0,36 W.

Kenetleme devresindeki gerçek kayıp bundan büyüktür. TI, kenetleme geriliminin yansıyan gerilime oranı 1,5 olduğunda kaybın, kaçak endüktans enerjisinin neredeyse üç katına çıktığını belirtir. [3] Örnekte bu yaklaşık 2,2 W demektir. Oran büyüdükçe kayıp azalır, anahtarın gördüğü gerilim artar. [3] Nüve ve hava aralığı seçimi [flyback trafosu rehberindedir](https://www.ferritnuve.com/blog/flyback-trafosu-nuve-hava-araligi).

## Kaçak endüktans ne zaman istenir?

- **LLC transformatörü:** Infineon'a göre rezonans bobini, iki bölmeli karkas kullanılarak transformatörün içine alınabilir. Primer ve sekonder ayrı bölmelere sarıldığında kuplaj zayıflar, kaçak endüktans yükselir. [4]
- **Faz kaydırmalı tam köprü:** Kaçak endüktans, anahtarların sıfır gerilimde anahtarlanması için gereken rezonans endüktansını sağlar. TI, bu değerin yeterli doğrulukta tutturulmasının zor olabileceğini, çok düşük kaldığında ise harici bir bobin eklenebileceğini yazar. [7]
- **Ortak mod şok bobini:** Çalışma akımı yalnızca kaçak endüktansı görür; TDK bunu anma değerinin yüzde 1'i mertebesinde verir, bu nedenle diferansiyel mod bastırma düşüktür. [8] Ayrıntı [ortak mod şok bobini seçim rehberindedir](https://www.ferritnuve.com/blog/ortak-mod-sok-bobini-secimi).

## Sargı yapısı kaçak endüktansı nasıl değiştirir?

- **İç içe (interleaved) sarım:** Primer veya sekonder bölünüp diğer sargı araya alınır. TI'ın bir flyback örneğinde düz sarımda yaklaşık 5 µH kaçak endüktans ve 50 pF sargılar arası kapasite hesaplanır; iç içe sarımda kaçak endüktans yarının altına inerken kapasite iki katına çıkar. [6]
- **Sargı genişliği ve kat sayısı:** Geniş pencere kat sayısını, dolayısıyla kaçak endüktansı ve AC direnci azaltır. [1] Ayrıntı: [SMPS trafosu nüve ve karkas seçimi](https://www.ferritnuve.com/blog/smps-trafosu-nuve-karkas-secimi).
- **Yalıtım kalınlığı:** Enerji sargıların arasındaki bölgede depolandığından [1] bant kalınlaştıkça kaçak endüktans artar. Yalıtım gereksinimi ise sargıların ne kadar yaklaştırılabileceğini sınırlar; Bourns'un örneğinde iki sargı arasında en az bir kat bant zorunludur. [5]
- **Sarımların dağılımı:** Bourns'un ölçümünde aynı sargı sırası, sarımlar bir arada tutulduğunda 5,5 µH, karkasa yayıldığında 6,5 µH vermiştir. [5]

Bu yüzden hedef en düşük kaçak endüktans değil, kapasite ve yalıtımla birlikte sağlanabilen değerdir.

## Artek’te projenize özel transformatör: şartnameye ne yazılmalı?

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar; SMPS ve yüksek frekans ferrit transformatörleri projenize özel üretilir. Teklif en geç 2 gün içinde verilir; ücretli numune onaylandıktan sonra seri üretime geçilir, asgari sipariş adedi yoktur. Kaçak endüktans için şunları belirtin:

- Değerin türü: flyback için üst sınır (örneğin “en çok 10 µH”), LLC için hedef değer ve tolerans.
- Test frekansı ve gerilimi.
- Hangi sargıdan ölçüleceği, hangi sargıların kısa devre, hangilerinin açık olacağı.
- Primer endüktansı, sarım oranı, tepe akım ve çalışma frekansı.
- Yalıtım gereksinimi ve varsa sargılar arası kapasite sınırı.
- Numune adedi ve öngörülen seri adet.

Numune ve onay aşamaları için [özel transformatör üretimi rehberine](https://www.ferritnuve.com/blog/ozel-transformator-uretimi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Hava aralığını değiştirmek kaçak endüktansı azaltır mı?

Hayır, belirgin biçimde azaltmaz. Hava aralığı büyüdükçe mıknatıslanma endüktansı ve kuplaj katsayısı düşer, kaçak endüktans ise neredeyse sabit kalır. Kaçak endüktansı değiştirmek için sargı yapısı değiştirilir.

### Kaçak endüktans ile kaçak akım aynı şey midir?

Hayır. Kaçak endüktans, sargılar arasında bağlanmayan manyetik akının karşılığıdır ve henry ile ölçülür. Kaçak akım ise yalıtım ve kapasiteler üzerinden akan istenmeyen elektrik akımıdır ve amper ile ölçülür.

### LLC transformatöründe kaçak endüktans neden yüksek seçilir?

Çünkü rezonans devresinin seri bobini olarak kullanılır ve ayrı bir bobini ortadan kaldırabilir. Rezonans frekansını etkilediği için hedef değer toleransıyla birlikte tanımlanır.

## Teknik kaynaklar

- [1] [Texas Instruments: Güç transformatörü tasarımı (SLUP126)](https://www.ti.com/lit/pdf/slup126).
- [2] [onsemi: Flyback dönüştürücülerde kaçak elemanlar (AN1679/D)](https://www.onsemi.com/pub/Collateral/AN1679-D.PDF).
- [3] [Texas Instruments: Flyback dönüştürücüde snubber (SSZTCV6)](https://www.ti.com/lit/pdf/ssztcv6).
- [4] [Infineon: IRS2795 ile rezonans yarım köprü dönüştürücü tasarımı (AN-1160)](https://www.infineon.com/assets/row/public/documents/24/42/an-1160.pdf).
- [5] [Bourns: Özel manyetik prototiplerde tasarım ölçütleri](https://www.bourns.com/docs/technical-documents/technical-library/inductive-components/application-notes/bourns-custom-magnetics-application-note.pdf).
- [6] [Texas Instruments: İndüktör ve flyback trafosu tasarımı (SLUP127)](https://www.ti.com/lit/pdf/slup127).
- [7] [Texas Instruments: Faz kaydırmalı tam köprü tasarımı (SLUA107A)](https://www.ti.com/lit/pdf/slua107).
- [8] [TDK (EPCOS): Akım dengelemeli halka nüveli şok bobinleri](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
