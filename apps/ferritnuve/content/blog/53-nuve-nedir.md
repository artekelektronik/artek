# Nüve nedir? Trafo ve bobin nüvesi ne işe yarar, çeşitleri nelerdir?

Nüve, trafo ve bobinlerde sargının içinde veya çevresinde duran, manyetik akıya kolay bir yol sağlayan manyetik malzemeden yapılmış parçadır. Trafoda sargıları manyetik olarak birbirine bağlar, bobinde aynı sarımla daha yüksek endüktans elde edilmesini sağlar. Başlıca nüve malzemeleri silisli sac, ferrit ve demir tozudur; hangisinin uygun olduğunu öncelikle çalışma frekansı belirler.

## Nüve ne demek, trafoda ve bobinde ne işe yarar?

Nüve “çekirdek” demektir; İngilizce teknik belgelerde “core” olarak geçer. Texas Instruments'a göre manyetik nüvenin temel görevi akıya kolay bir yol sağlamak ve böylece manyetik elemanlar arasındaki bağı kolaylaştırmaktır. [1] Bu görev, parçanın türüne göre iki farklı sonuç verir:

- **Trafo nüvesi:** Primer sargının oluşturduğu akıyı sekonder sargıya taşır. Sargılar elektriksel olarak ayrı kalabilir, gerilim de sarım oranıyla değiştirilir. Trafoda nüvede enerji depolanması istenmez; yüksek geçirgenlikli malzemede bu enerji çok azdır. [1]
- **Bobin nüvesi:** Enerji depolayan bir bobinde nüve, sargı ile manyetik olmayan bir hava aralığı arasında akı yolu kurar; enerjinin neredeyse tamamı bu aralıkta depolanır. [1]

Nüvenin akıyı toplama yeteneğine geçirgenlik denir. Vishay'e göre aynı nüve biçimi, boyutu ve sargıda geçirgenliği yüksek malzeme daha yüksek endüktans verir. [2] Kavramın ayrıntısı [manyetik geçirgenlik rehberindedir](https://www.ferritnuve.com/blog/manyetik-gecirgenlik-nedir).

## Nüve endüktansı ne kadar artırır? Sayısal örnek

TDK, ince halka biçimli bir bobinin endüktansını şöyle verir: [6]

**L = µr × µ0 × N² × A / l**

Burada µr bağıl geçirgenlik, µ0 boşluğun geçirgenliği (4π × 10⁻⁷ H/m), N sarım sayısı, A kesit, l manyetik yol uzunluğudur.

**Örnek (varsayımsal ölçüler):** A = 50 mm², l = 60 mm ve N = 20 sarım olsun; halkada hava aralığı bulunmasın.

- **Manyetik malzeme yok (µr = 1):** L = 4π × 10⁻⁷ × 400 × 50 × 10⁻⁶ / 0,06 ≈ 0,42 µH.
- **Demir tozu (µr = 75):** L ≈ 0,42 × 75 ≈ 31 µH.
- **Ferrit (µr = 2300):** L ≈ 0,42 × 2300 ≈ 960 µH, yani yaklaşık 0,96 mH.

Seçilen 75 ve 2300 değerleri, Magnetics'in demir tozu ve güç ferriti için yayımladığı başlangıç geçirgenlikleri arasındadır. [4] En yüksek endüktansı veren malzeme her iş için en iyisi değildir: akım, kayıp ve [doyma](https://www.ferritnuve.com/sozluk#doyma) da hesaba katılır.

## Nüve çeşitleri: hangi malzeme hangi frekansta kullanılır?

Nüve malzemeleri dört başlıkta toplanabilir. Aşağıdaki aralıklar üreticilerin genel değerleridir; Magnetics, sınırın akı yoğunluğuna ve kabul edilen nüve kaybına bağlı olduğunu belirtir. [4]

- **Silisli sac nüve (“demir nüve”):** Birbirinden yalıtılmış ince silisyumlu çelik saclar üst üste dizilir. Magnetics bu nüveler için 1000 Hz'in altını gösterir. [4] 50/60 Hz şebeke trafolarının nüvesi bu gruptandır; seçim ölçütleri [sac nüveli şebeke trafosu rehberinde](https://www.ferritnuve.com/blog/sac-nuveli-sebeke-trafosu) anlatılır.
- **Ferrit nüve:** Demir oksidin başka metal oksitleriyle pişirilmesiyle yapılan seramiktir. TI'ye göre MnZn ferritler 1–2 MHz'e kadar, NiZn ferritler 1 MHz'den birkaç yüz MHz'e kadar kullanılır. [1] Malzemenin kendisi için [ferrit nüve nedir](https://www.ferritnuve.com/blog/ferrit-nuve-nedir) yazısına bakın.
- **[Demir tozu](https://www.ferritnuve.com/sozluk#demir-tozu-nuve) ve diğer toz nüveler:** Yalıtılmış metal tanecikleri preslenir; tanecikler arasındaki boşluklar nüveye yayılmış bir hava aralığı oluşturur. [5] Magnetics güç uygulamalarındaki toz nüveler için 1 MHz'in altını verir. [4] Bu nüveler enerji depolayan bobinlerde kullanılır; düşük geçirgenlikleri nedeniyle gerçek trafolarda normalde tercih edilmez. [1]
- **Hava nüve:** Manyetik malzeme yoktur. Vishay, manyetik olmayan seramik gövdeli bobinleri de “hava nüveli” sayar ve bunların düşük endüktans, çok düşük nüve kaybı ve yüksek Q istenen yüksek frekans devrelerinde kullanıldığını belirtir. [2]

Bu dört grubun dışında amorf alaşımlı şerit nüveler de vardır; TI bunların anahtarlamalı güç kaynaklarında 100–200 kHz'e kadar kullanıldığını yazar. [1]

## Demir nüve mi, ferrit nüve mi?

Kısa yanıt: şebeke frekansında silisli sac, onlarca kHz ve üzerinde çoğunlukla ferrit. Nedeni, iki malzemenin farklı sınırlara takılmasıdır.

**Düşük frekansta sınır doymadır.** TI'ye göre düşük frekanslarda en önemli kısıt genellikle nüve doymasıdır. [1] Magnetics'in karşılaştırma tablosunda silisli sacın akı yoğunluğu 16.000 gauss (1,6 T), güç ferritlerininki 4600–5100 gauss (yaklaşık 0,5 T) olarak verilir. [4] Toplam akı, akı yoğunluğu ile kesitin çarpımıdır. [3] Bu değerlerle aynı akıyı taşımak için ferritin kesiti 1,6 / 0,5 = 3,2 kat büyük olmalıdır. 50 Hz trafoda sacın seçilmesinin nedeni budur.

**Yüksek frekansta sınır nüve kaybıdır.** Metalde [girdap akımı](https://www.ferritnuve.com/sozluk#girdap-akimi) kaybı frekansla hızla artar; ince sac ve yalıtılmış toz kullanmak bu kaybı azaltır, ancak malzeme sınırsızca inceltilemez. Ferritin elektriksel özdirenci çok yüksek olduğu için girdap akımı kaybı metallere göre çok daha düşüktür. [4] Magnetics'e göre 20 kHz ve üzerinde ferritin nüve kaybında sağladığı azalma, büyüyen kesitin getirdiği ek bakır kaybından fazladır. [4]

Ferrit seramik olduğu için kırılgandır; taşıma ve montajda buna dikkat edilir. [3]

## Nüve biçimleri: EI, E, U, toroid, çubuk

Biçim, malzemenin nasıl üretildiğine de bağlıdır. Metal levha şerit halinde sarılır veya sac olarak kesilir; ferrit ise doğrudan toroid, E, U, pot, çubuk ve boncuk gibi biçimlerde kalıplanabilir. [3]

Biçim, manyetik alanın ne kadarının nüvede kalacağını da belirler. Vishay toroid, E ve çoğu pot nüveyi kapalı manyetik yollu, çubuk ve ekransız makara nüveleri açık yollu sayar. [2] Açık yolda alan çevreye daha çok yayılır. Biçimlerin karşılaştırması [ferrit nüve çeşitleri rehberindedir](https://www.ferritnuve.com/blog/ferrit-nuve-cesitleri).

## Artek’te projenize özel trafo ve bobin üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar. Ferrit nüveli SMPS trafoları, sac nüveli 50/60 Hz trafolar, toroid ve çubuk nüveli bobinler ile hava nüveli bobinler projenize özel üretilir; trafolarda güç aralığı 1 W–10 kVA'dır. Teklif en geç 2 gün içinde verilir, adet alt sınırı yoktur; ücretli numune onaylandıktan sonra seri üretime geçilir. Teslim süresi malzemeye bağlıdır.

Nüveyi sizin seçmiş olmanız gerekmez. Teknik ekibimizin talebinizi değerlendirebilmesi için şunları belirtin:

- Parçanın görevi: trafo, bobin veya filtre elemanı.
- Çalışma frekansı; trafoda giriş ve çıkış gerilimleri ile akımları.
- Bobinde hedef endüktans, sürekli akım ve tepe akımı.
- En büyük ölçüler, bağlantı biçimi ve ortam sıcaklığı.
- Varsa mevcut parçanın fotoğrafı, ölçüleri ve üzerindeki işaretler.
- Numune adedi ve öngörülen seri adet.

Hazırlık için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Demir nüve ile ferrit nüve aynı şey mi?

Hayır. Trafolarda demir nüve denince genellikle silisli çelik saclardan dizilmiş metal nüve anlaşılır ve bu nüve şebeke frekansında kullanılır. Ferrit nüve ise demir oksit içeren bir seramiktir; elektriksel özdirenci çok yüksek olduğu için yüksek frekanslı trafo ve bobinlerde kullanılır.

### Trafo nüvesi neden ince saclardan yapılır?

Değişen manyetik akı metalin içinde girdap akımları oluşturur ve bu akımlar nüveyi ısıtır. Nüveyi birbirinden yalıtılmış ince saclara bölmek bu kaybı azaltır. Frekans yükseldikçe kayıp hızla arttığı için sac nüve düşük frekanslarda, ferrit nüve yüksek frekanslarda kullanılır.

### Her bobinde nüve olması gerekir mi?

Hayır. Hava nüveli bobinlerde manyetik malzeme yoktur; düşük endüktansın ve düşük kaybın yeterli olduğu yüksek frekans devrelerinde kullanılırlar. Aynı sarımla daha yüksek endüktans gerekiyorsa ferrit veya toz nüve kullanılır.

## Teknik kaynaklar

- [1] [Texas Instruments: Manyetik nüve özellikleri (Magnetics Design, bölüm 2, SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [2] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [3] [Magnetics: Ferritlerin diğer manyetik malzemelerle karşılaştırması (CG-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/Ferrite%20Literature/cg-01.pdf?ext=.pdf).
- [4] [Magnetics: Anahtarlamalı güç kaynakları için manyetik nüveler (PS-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/General%20Information/ps-01.pdf?ext=.pdf).
- [5] [Magnetics: İndüktör nüveleri, malzeme ve biçim seçenekleri](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/Powder%20Core%20Literature/Inductor-Cores-Material-and-Shape-Choices-08142013.pdf?ext=.pdf).
- [6] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
