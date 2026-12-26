# Ferrit çubuk nüve nedir, ne işe yarar? Anten, transponder bobini ve bobin uygulamaları

Ferrit çubuk nüve, sargının doğrudan üzerine sarıldığı silindir biçimli bir ferrit parçadır ve açık manyetik devre oluşturur: manyetik akı çubuğun bir ucundan çıkar, çevredeki havadan dolaşıp öbür ucundan geri girer. Bu açık yapı, çubuğu alan toplayan bir anten veya alıcı bobin nüvesi olarak ve enerji depolayan yüksek akımlı bobinlerde kullanışlı kılar. Aynı özellik, çubuğun bobine kazandırdığı geçirgenliğin malzemenin kendi geçirgenliğinden çok daha düşük olmasına yol açar.

## Açık manyetik devre ne demek?

Vishay, toroid, E nüve ve çoğu pot nüveyi kapalı manyetik yollu, [çubuk nüve](https://www.ferritnuve.com/sozluk#cubuk-nuve) ile ekransız makara nüveleri ise açık manyetik yollu nüveler olarak sınıflandırır. [1] TDK de [başlangıç geçirgenliğinin](https://www.ferritnuve.com/sozluk#baslangic-gecirgenligi) IEC 60401-3'e göre kapalı bir manyetik devrede, örneğin halka nüvede tanımlandığını belirtir; kapalı olmayan devrelerde ferrit bölgeleri ile geçirgenliği 1 olan hava bölgeleri birlikte bulunur ve nüvenin bütünü için ayrı bir etkin geçirgenlik tanımlanır. [2]

Çubukta bu hava bölgesi, nüvenin dışındaki bütün dönüş yoludur. Bu yüzden Fair-Rite, çubuk için malzeme geçirgenliği yerine uzunluk/çap oranına bağlı bir “çubuk geçirgenliği” (µrod) verir. Üreticinin örneğinde 3 mm çapında, 25 mm uzunluğundaki bir çubukta oran 8,33'tür; başlangıç geçirgenliği 125 olan 61 malzemede çubuk geçirgenliği 29 olarak okunur. [3] Aynı kaynağa göre oran küçüldükçe çubuk geçirgenliği düşer, buna karşılık sıcaklık kararlılığı iyileşir. [3] Geçirgenlik kavramının kendisi [manyetik geçirgenlik rehberinde](https://www.ferritnuve.com/blog/manyetik-gecirgenlik-nedir) anlatılır.

## Ferrit çubuk anten: akıyı toplayan nüve

Ferrit çubuğun en bilinen görevi antendir. Fair-Rite çubuklarını anten ve RFID transponder uygulamaları için sunar; üç malzemeyle 50 kHz ile 25 MHz arasını kapsar ve 200 kHz altı için 78, 0,2–5,0 MHz için 61, 5,0 MHz üzeri için 67 malzemeyi önerir. [4] Aynı üreticinin RFID broşürü iki yaygın bandı adlandırır: LF 125 kHz (50–200 kHz) ve HF 13,56 MHz (1–50 MHz). Uygulama olarak RFID etiket antenlerini, RFID okuyucu antenlerini ve işitme cihazı antenlerini sayar; taşlanmış anten çubuklarının yüksek Q istenen uygulamalar için tasarlandığını, çapın 0,45 mm'den, uzunluğun 2 mm'den başlayabildiğini belirtir. [5]

Burada geçen Q, TDK'nın tanımıyla bobinin reaktansının toplam direncine oranıdır ve frekansa, endüktansa, sıcaklığa, sargı teline ve nüve geçirgenliğine bağlıdır. [2] Alıcı antende yüksek Q, istenen frekansın çevresindeki dar bir bandın seçilmesi anlamına gelir. Hangi çubuk ölçüsünün ve malzemesinin seçileceği [ferrit çubuk nüve seçim rehberinde](https://www.ferritnuve.com/blog/ferrit-cubuk-nuve-secimi) ele alınır; bu yazı yalnızca ne işe yaradığını anlatır.

## Transponder bobinleri: araç anahtarı, immobilizer ve lastik basıncı

Ferrit nüveli küçük alıcı bobinler, araçlarda ve 125 kHz RFID sistemlerinde “transponder bobini” adıyla kullanılır. TDK'nın B82450A serisi 11,4 × 3,5 × 2,4 mm boyutunda, ferrit nüveli bir bobindir; anma endüktansı 1–7,2 mH, duyarlılığı 16–52 mV/µT olarak verilir ve uygulama olarak immobilizer, PEPS (anahtarsız giriş ve çalıştırma) ile TPMS (lastik basıncı izleme) sayılır. [6] Aynı üreticinin B82451L serisi 1–10 mH endüktans ve 7–23 mV/µT duyarlılıkla PEPS ve 125 kHz RFID sistemleri için listelenir. [7]

Duyarlılığın mV/µT biriminde verilmesi bu parçaların görevini açıklar: bobin, dış manyetik alanın her mikrotesla'sı için belirli bir gerilim üretir, yani alan algılayan bir alıcı gibi çalışır. TDK bu değeri 125 kHz'de Helmholtz bobini düzeneğinde ölçer. [6][7] Bu bobinlerin nüvesi, açık manyetik devre ilkesi bakımından anten çubuğuyla aynı ailedendir.

## Yüksek akımlı bobin ve şok bobini olarak çubuk nüve

Çubuğun ikinci büyük kullanım alanı enerji depolayan bobinlerdir. Fair-Rite preslenmiş çubuklarının yüksek enerji depolayan tasarımlarda yaygın olarak kullanıldığını, ayrıca sıcaklık kararlılığı gereken veya büyük DC ön akım taşıması gereken endüktif bileşenlerde de tercih edildiğini belirtir. [3] Vishay bunun nedenini açıklar: silindir çubuk biçimli nüvelerde manyetik enerjinin çoğu nüvenin çevresindeki havada depolanır; bu yüzden bu nüveler diğer biçimlere göre daha yüksek akı yoğunluğu değerleri gösterir. [1] Başka bir deyişle çubuk, kapalı nüvedeki hava aralığının işini kendi dış yolu ile görür ve [doymaya](https://www.ferritnuve.com/sozluk#doyma) daha geç ulaşır; hava aralığı kavramı [nüve doyması ve hava aralığı rehberinde](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi) anlatılır.

Würth Elektronik'in WE-RCIT çubuk nüveli endüktör serisi bu kullanımın örneğidir: üretici yüksek akım kapasitesini ve çok yüksek manyetik doymayı öne çıkarır; uygulama olarak standart filtreleri ve motor sürücü sistemlerinde EMC bastırmayı sayar. [8] Nüvesiz bobinle karşılaştırma için [hava nüveli bobin](https://www.ferritnuve.com/blog/hava-nuveli-bobin-nedir) yazısına, endüktansın temelleri için [bobin nedir](https://www.ferritnuve.com/blog/bobin-nedir-enduktans-nedir) yazısına bakabilirsiniz.

## Çubuk hangi ferritten yapılır?

Aynı ölçüdeki çubuk farklı malzemelerde üretilir. Ferroxcube'un ROD veri sayfası 1,5 mm çapında 10 mm boyundan 10 mm çapında 245 mm boya kadar on dokuz ölçüyü hem 3C90 hem 4B1 malzemede listeler. [9] 3C90, 0,2 MHz'e kadar güç ve genel amaçlı trafolar için tanımlanan, başlangıç geçirgenliği 2300 olan bir güç ferritidir. [10] 4B1 ise başlangıç geçirgenliği 250 olan orta geçirgenlikli bir NiZn ferrittir; üretici onu 30–1000 MHz geniş bantlı EMI bastırma ile RF ayar, geniş bant ve balun trafoları için tanımlar. [11] Yani aynı dış görünüşlü iki çubuktan biri düşük frekanslı güç bobini, öbürü RF anten veya EMI parçası olabilir. İki ferrit ailesinin farkı [MnZn ve NiZn ferrit rehberinde](https://www.ferritnuve.com/blog/mnzn-nizn-ferrit-farki) açıklanır.

Artek kataloğundaki ROD 5 x 20, ROD 6 x 30 DELİKLİ ve ROD 28 x 20 gibi kayıtlar malzeme sınıfını belirtmez; çalışma frekansınızı yazarsanız uygun malzeme talebinizde teyit edilir.

## Artek’te çubuk nüve ve çubuk nüveli bobin talebi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar; çubuk nüveli bobinler ve anten bobinleri projenize özel sarılır. Asgari sipariş adedi yoktur, teklif en geç 2 gün içinde verilir ve ücretli numune onaylandıktan sonra seri üretime geçilir. Talebinizin değerlendirilebilmesi için şunları belirtin:

- Parçanın görevi: anten, transponder veya alıcı bobini, filtre ya da enerji depolayan bobin.
- Çalışma frekansı veya frekans bandı.
- Hedef endüktans ve toleransı; alıcı bobinde beklenen Q veya duyarlılık.
- Bobinde sürekli akım ve DC ön akım.
- Çubuk ölçüsü biliniyorsa çap, uzunluk ve varsa delik çapı; mevcut parçanın fotoğrafı.
- Numune adedi ve öngörülen seri adet.

Katalogdaki [ferrit çubuk nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit&productTypes=CUBUK), [özel üretim sayfasına](https://www.ferritnuve.com/ozel-uretim) bakabilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Ferrit çubuk nüve neden açık manyetik devre sayılır?

Çünkü manyetik akının dönüş yolu nüvenin içinde değil, çubuğun dışındaki havadadır. Toroid veya E nüvede akı baştan sona ferrit içinde dolaşır; çubukta ise bir uçtan çıkıp öbür uca havadan döner. Bu yüzden çubuğun bobine kazandırdığı geçirgenlik malzemenin başlangıç geçirgenliğinden çok daha düşüktür ve uzunluk/çap oranına bağlıdır.

### Ferrit çubuk anten hangi frekanslarda kullanılır?

Üreticilerin anten çubukları yaklaşık 50 kHz ile 25 MHz arasını kapsar. En yaygın iki bant 125 kHz dolayındaki LF RFID ve 13,56 MHz HF RFID bantlarıdır; eski AM radyo alıcılarının çubuk antenleri de aynı ilkeyle çalışır. Her bant için farklı bir ferrit malzeme önerilir, bu yüzden çalışma frekansı bilinmeden çubuk seçilmez.

### Transponder bobini nedir?

Transponder bobini, araç anahtarı, immobilizer, anahtarsız giriş ve lastik basıncı izleme gibi sistemlerde 125 kHz dolayındaki manyetik alanı alan küçük ferrit nüveli bir bobindir. Veri sayfalarında endüktansın yanında mV/µT biriminde duyarlılık verilir; bu değer, bobinin dış alanın her mikroteslası için ürettiği gerilimi gösterir.

## Teknik kaynaklar

- [1] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [2] [TDK: Ferritler ve aksesuarlar, genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [3] [Fair-Rite: Rods 4061287011 ürün sayfası ve çubuk geçirgenliği açıklaması](https://fair-rite.com/product/rods-4061287011/).
- [4] [Fair-Rite: Antenna/RFID Rods 3061990871 ürün sayfası](https://fair-rite.com/product/antennarfid-rods-3061990871/).
- [5] [Fair-Rite: RFID ve anten uygulamaları için ferrit çubuklar](https://www.fair-rite.com/wp-content/uploads/2025/06/FR_RFID_Flyer_R01.pdf).
- [6] [TDK: B82450A*A transponder bobini veri sayfası](https://www.tdk-electronics.tdk.com/inf/30/db/ind_2008/b82450a_a.pdf).
- [7] [TDK: B82451L*E402 Z-transponder bobini veri sayfası](https://www.tdk-electronics.tdk.com/inf/30/ds/b82451l_e.pdf).
- [8] [Würth Elektronik: WE-RCIT çubuk nüveli endüktör](https://www.we-online.com/catalog/en/am/browse/filterchokes/we-rcit).
- [9] [Ferroxcube: ROD nüve verileri](https://www.ferroxcube.com/upload/media/product/file/Pr_ds/rod.pdf).
- [10] [Ferroxcube: 3C90 malzeme veri sayfası](https://www.ferroxcube.com/upload/media/product/file/MDS/3c90.pdf).
- [11] [Ferroxcube: 4B1 malzeme veri sayfası](https://www.ferroxcube.com/upload/media/product/file/MDS/4b1.pdf).
