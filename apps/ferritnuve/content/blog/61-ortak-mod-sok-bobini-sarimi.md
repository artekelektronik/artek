# Ortak mod şok bobini sarımı: sektörel sarım, bifilar sarım ve kaçak endüktans

Ortak mod şok bobini sarımı, eşit sarım sayılı iki sargının aynı nüveye nasıl yerleştirildiğini belirler: bifilar sarımda iki tel yan yana, birlikte sarılır; sektörel sarımda her sargı nüvenin ayrı bir bölgesine, aralarında boşluk bırakılarak sarılır. Sarım biçimi sargılar arasındaki kuplajı, dolayısıyla kaçak endüktansı ve sargılar arası kapasiteyi belirler. Veri hatlarında simetri için bifilar, şebeke ve güç filtrelerinde diferansiyel mod bastırması için çoğunlukla sektörel sarım tercih edilir.

## Bifilar sarım ile sektörel sarım arasındaki fark nedir?

Würth Elektronik iki biçimi şöyle ayırır. Bifilar sarımda iki ya da daha fazla tel nüveye sıkıca paralel sarılır; kuplaj çok iyidir, ortak mod akım için endüktans yüksektir, parça küçük ve üretimi kolaydır. Aynı yakınlık diferansiyel mod akım için endüktansı sıfıra götürür ve sargılar arası kapasiteyi artırır; bu kapasite çok yüksek frekansta başarımı düşürür. Sektörel sarımda sargılar nüvenin ayrı bölgelerine, aralıklı yerleştirilir; sargılar arası kapasite düşer, yüksek frekans davranışı iyileşir, azalan kuplaj bir miktar diferansiyel mod endüktansı bırakır ve ısı daha iyi dağılır. Karşılığında ortak mod endüktansı bifilar sarıma göre daha düşüktür ve parça çoğunlukla büyür. [1]

TDK aynı halka nüveli çift şok bobinini iki sarımla da sunar. Bifilar sürüm hatlara binen asimetrik paraziti bastırırken birkaç MHz'e kadar veri işaretini etkilemeden geçirir; sektörel sürüm kaçak endüktansıyla simetrik paraziti de bastırır ve veri işaretinin yüksek frekanslı bileşenlerini kırpar. [3] TDK'nın veri hattı rehberine göre bifilar sarım, mükemmel simetri için diğer sarım biçimlerinden daha elverişlidir; sonuç, anma değerinin binde biri mertebesinde çok düşük kaçak endüktanstır ve bu, diferansiyel mod veri işaretinin en az zayıflatılması için istenir. [2] Hangi gürültünün hangi mod olduğu [ortak mod ve diferansiyel mod gürültü rehberinde](https://www.ferritnuve.com/blog/ortak-mod-diferansiyel-mod-gurultu) anlatılır.

## Kaçak endüktans nereden gelir, sarım biçimi onu nasıl değiştirir?

Coilcraft'ın filtre tasarım rehberine göre diferansiyel akım için iki sargı arasında kuplajlanan net akı sıfırdır; diferansiyel işaretin gördüğü her endüktans kusurlu kuplajın sonucudur. Sargılar bu işarete karşı bağımsız parçalar gibi davranır ve onu zayıflatan şey kaçak endüktanslarıdır; ortak işareti ise karşılıklı endüktans zayıflatır. [8] Coilcraft'ın analiz belgesi ekler: kaçak endüktans her sargıya seri bir endüktans gibi davranır ve çok sargılı her şok bobininde bulunur. Transformatörde istenmez; alçak geçiren filtrede ise zayıflatmaya katkı yapar ve şebeke frekanslı ortak mod bobinlerinde yüksek frekanslı diferansiyel gürültünün bastırılmasına yardım eder. [6]

Würth bunu kuplaj katsayısıyla ölçer: K = M / √(L1 · L2), tipik değer 0,80 ile 0,95 arasındadır. Yüksek K güçlü kuplaj ve en az kaçak endüktans demektir; ortak mod empedansını en üst düzeye çıkarır ama diferansiyel mod zayıflatmasını düşürür. Düşük K kaçak endüktansı büyütür ve diferansiyel mod bastırmasını iyileştirir; bu [kaçak endüktans](https://www.ferritnuve.com/sozluk#kacak-enduktans) bir X kondansatörüyle birlikte diferansiyel mod filtresi olarak kullanılabilir. Bu denge yalnızca sektörel sarımda ayarlanabilir; bifilar sarımda K doğası gereği yüksektir, diferansiyel mod için ferrit boncuk gibi ek elemanlar gerekir. [1]

Sayılar farkı gösterir. TDK'nın 0,025 mH anma endüktanslı veri hattı bobininde kaçak endüktans bifilar sürümde 60 nH, sektörel sürümde 1400 nH'dir; 0,051 mH'lik tipte 70 nH'ye karşı 2100 nH. [3] Şebeke tarafında sektörel sarılmış TDK B82720S bobinleri anma değerinin yaklaşık yüzde 0,7'si kadar kaçak endüktans verir; 22 mH'lik tipte 130 µH. [4] TDK'nın genel bilgisine göre akım dengelemeli halka nüveli bobinlerde çalışma akımı yalnızca bu kaçak endüktansı ve düşük omik direnci görür. [5] Transformatördeki karşılığı [kaçak endüktans rehberindedir](https://www.ferritnuve.com/blog/kacak-enduktans-nedir).

## Kaçak endüktans ve kuplaj nasıl ölçülür?

Würth'ün yöntemi şudur: önce iki sargı paralel bağlanıp toplam endüktans L0 ölçülür; sonra ikincil sargı kısa devre edilerek birincil sargının empedansına bakılır. Kuplajlı endüktans birincil tarafından kısa devre görünür ve geriye iki sargının kaçak endüktanslarının toplamı LS kalır. Ölçüm, faz açısının 80°'nin üzerinde olduğu, endüktansın baskın olduğu bir frekans bölgesinde yapılmalıdır. Örnek parçada L0 18,91 µH ve LS 2,01 µH ölçülmüş, kuplaj K = (L0 − LS) / L0 = 0,89 çıkmıştır. Sargı kapasitesi ise diferansiyel mod empedansının rezonans frekansından hesaplanır; örnekte 241,77 MHz'lik rezonans 1,26 pF vermiştir. [1]

Veri sayfaları aynı mantığı kullanır. Coilcraft'ın CMT serisinde kaçak endüktans, 2 ve 3 numaralı uçlar kısa devre edilerek 1 ile 4 numaralı uçlar arasında ölçülür; endüktans her sargı için 15,75 kHz'de verilir. [7] TDK, kaçak endüktansı 5 mA'de ölçer [3] ve empedans eğrisini sargılar paralel bağlıyken çıkarır. [4] Ölçtüğünüz bobinin nüvesini seçerken [ortak mod şok bobini seçimi rehberi](https://www.ferritnuve.com/blog/ortak-mod-sok-bobini-secimi) yol gösterir.

## Tek kat, çok kat ve kademeli sarım: sargı kapasitesi neyi belirler?

Coilcraft her bir sargının kendi içindeki yerleşimini üç biçimde inceler. Tek katlı sarımda başlangıç ile bitiş birbirinden olabildiğince uzaktır ve dağılmış kapasite en düşüktür. Çok katlı sarımda katlar arasında ve birbirine yaklaşan başlangıç ile bitiş uçları arasında kapasite oluşur; kapasite en yüksek, yüksek frekanstaki zayıflatma en düşüktür. Kademeli sarımda birkaç sarım ileri gidilip birkaç sarım geri dönülerek ilerlenir; sarım sayısı çok katlı sarım kadar olurken kapasite tek kat ile çok kat arasında kalır. [6]

Ölçümler bunu doğrular: kademeli sarılmış bobinler tek katlı eşdeğerleriyle aynı rezonans frekansını gösterir, çift katlı sürümlerin rezonansı düşer ve yüksek frekansta daha az zayıflatma verir. Kaçak endüktansı 6,6 µH'den 30,6 µH'ye çıkarmak ortak mod zayıflatmasında belirgin bir eğilim yaratmamıştır. Coilcraft'ın sonucu açıktır: her sargının kendi sarım deseni, iki sargı arasındaki ilişkiden çok daha önemlidir; tek kat şartı gereksiz maliyet ve boyut getirebilir. [6] Toroid üzerinde tek katlı sarımın sınırları [toroid bobin sarımı rehberinde](https://www.ferritnuve.com/blog/toroid-bobin-sarimi) anlatılır.

## Sarım dengesi ve nüve: dengesiz akım ne yapar?

Magnetics'e göre ferrit toroidde hava aralığı yoktur ve kesit düzgündür; ortak mod şok bobinleri için çok yüksek geçirgenlikli malzemeler, toroid ve E nüve biçiminde önerilir. [9] Bu nüveleri doymadan koruyan şey sarım dengesidir: TDK'ya göre bobinden geçen akımların vektörel toplamı sıfır olmalıdır. Anma akımının küçük bir yüzdesi bile başka bir yoldan, örneğin toprak üzerinden dönerse bobin artık dengelenmemiştir, nüve kısmen doyar ve endüktans düşer; TDK'nın eğrisinde yüzde 2'lik akım farkı bile kısmen dengelenmemiş durum olarak gösterilir. [5] Şok bobini türleri için [şok bobini rehberine](https://www.ferritnuve.com/blog/sok-bobini-nedir) bakın; sözlükteki tanım [ortak mod şok bobini](https://www.ferritnuve.com/sozluk#ortak-mod-sok-bobini) maddesindedir.

## Artek'e ortak mod şok bobini sarımı sorarken

Artek kataloğunda bu bobinlerde nüve olarak kullanılan ferrit toroidler (örneğin T 25 / 15 / 10 - CF199, T 36 / 23 / 15 - CF199 ve T 63 / 38 / 25 - CF199) ve UU ferrit nüveler (örneğin UU 10.5, UU 16 ve UU 25 / 19 / 7.5) bulunur. Sarımlı bobin sipariş üzerine üretilir: [şok bobini imalatı](https://www.ferritnuve.com/ozel-uretim/sok-bobini-imalati). Talebinizde şunları paylaşın:

- Sarım biçimi tercihi (bifilar veya sektörel) ya da hedef kaçak endüktans.
- Hat akımı, hat gerilimi ve hat sayısı.
- Sargı başına ortak mod endüktansı ve bastırılacak frekans bandı.
- Sargılar arası izolasyon gereksinimi, boyut sınırı ve adet.

Katalogdaki [ferrit toroid nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit&productTypes=TOROID) veya bilgilerinizle [Artek'e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Bifilar sarımlı ortak mod şok bobini diferansiyel mod gürültüyü bastırır mı?

Çok az bastırır. İki tel yan yana sarıldığı için kuplaj çok yüksektir ve diferansiyel mod akım için endüktans neredeyse sıfıra iner; kaçak endüktans anma değerinin binde biri mertebesinde kalır. Diferansiyel mod gürültü için sektörel sarım ya da ferrit boncuk, X kondansatörü gibi ek elemanlar gerekir.

### Ortak mod şok bobininin kaçak endüktansı nasıl ölçülür?

Bir sargı kısa devre edilir ve diğer sargının endüktansı LCR metreyle ölçülür. Kuplajlı endüktans kısa devre görünür, geriye iki sargının kaçak endüktanslarının toplamı kalır. Veri sayfaları da aynı yolu izler; örneğin bir sargının uçları kısa devre edilerek diğer sargının uçları arasında ölçüm yapılır.

### Sektörel sarımda kaçak endüktans anma değerinin yüzde kaçıdır?

Şebeke tipi halka nüveli bobinlerde anma endüktansının yaklaşık yüzde 1'i mertebesindedir; üretici veri sayfalarında yüzde 0,4 ile 1,2 arasında değerler görülür. Veri hattı bobinlerinde fark daha büyüktür: aynı nüve ve endüktansta sektörel sürümün kaçak endüktansı bifilar sürümün yirmi katından fazla olabilir.

## Teknik kaynaklar

- [1] [Würth Elektronik: ANP146, WE-CMDC ortak mod bobinleri, kuramsal temel ve uygulama](https://www.we-online.com/components/media/o868432v410%20ANP146a_WE-CMDC_EN.pdf).
- [2] [TDK Electronics: Veri ve işaret hattı bobinleri, seçim rehberi ve genel bilgiler](https://www.tdk-electronics.tdk.com/download/531396/f1e00a439b40479ddb1c362ce041c8fe/pdf-general.pdf).
- [3] [TDK Electronics: B82790C0/S0 halka nüveli ortak mod bobinleri, bifilar ve sektörel sarım](https://www.tdk-electronics.tdk.com/inf/30/db/ind_2008/b82790c0_s0.pdf).
- [4] [TDK Electronics: B82720S akım dengelemeli SMD halka nüveli çift bobinler](https://www.tdk-electronics.tdk.com/inf/30/db/ind_2008/b82720s.pdf).
- [5] [TDK Electronics: Şebeke şok bobinleri, akım dengelemeli halka nüveli bobinler, genel bilgiler](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
- [6] [Coilcraft: Ortak mod filtre bobini analizi (belge 200)](https://www.coilcraft.com/getmedia/2d8d9a4d-3057-46de-bd23-450985f43253/doc200_CMFiltAnalysis.pdf).
- [7] [Coilcraft: CMT serisi ortak mod hat bobinleri veri sayfası](https://www.coilcraft.com/getmedia/76bae3db-61c6-46b3-a704-e0609219dd4f/cmt.pdf).
- [8] [Coilcraft: Ortak mod filtre tasarım rehberi (belge 191)](https://www.coilcraft.com/getmedia/9c231e30-04a2-4463-b679-c38b99b2669e/doc191_cmfiltdesign.pdf).
- [9] [Magnetics: Ferrit nüve kataloğu 2021, toroidler ve uygulama tablosu](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/Ferrite%20Literature/Magnetics-2021-Ferrite-Catalog.pdf?ext=.pdf).
