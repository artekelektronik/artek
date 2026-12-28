# Demir nüve ile ferrit nüve farkı: hangi frekansta hangisi kullanılır?

Demir nüve, trafo ve bobinlerde birbirinden yalıtılmış ince silisli çelik sacların üst üste dizilmesiyle yapılan metal nüvedir; ferrit nüve ise demir oksit esaslı, elektriği neredeyse iletmeyen bir seramiktir. Demir nüve çok daha fazla manyetik akı taşır ama metal olduğu için frekans yükseldikçe girdap akımı kaybı hızla artar; bu yüzden şebeke frekansında (50/60 Hz) ve birkaç yüz hertze kadar demir nüve, yaklaşık 10 kHz'den megahertz bölgesine kadar ferrit nüve kullanılır. Aradaki bölgede ince şerit metal nüveler ile toz nüveler devreye girer.

## Demir nüve ne demek? Sac nüve ile demir tozu nüve karışmasın

Türkçede “demir nüve” denince çoğu zaman şebeke trafolarındaki sac paket kastedilir. Vishay bu yapıyı “laminasyonlu nüve” olarak tanımlar: çok sayıda sac üst üste dizilir, her sacın yüzeyi genellikle oksit tabakasıyla yalıtılmıştır, bazı saclar kaybı azaltmak ve geçirgenliği yükseltmek için tane yönlendirilmiş üretilir. [4]

Adı benzeyen [demir tozu nüve](https://www.ferritnuve.com/sozluk#demir-tozu-nuve) başka bir üründür. Vishay'e göre demir tozu nüve yaklaşık yüzde yüz demirden yapılır, tanecikler birbirinden yalıtılıp bağlayıcıyla preslenir ve bu yapı nüveye yayılmış bir hava aralığı kazandırır. [4] Demir tozu bir bobin malzemesidir; ferritle karşılaştırması [ferrit ve demir tozu toroid rehberinde](https://www.ferritnuve.com/blog/ferrit-demir-tozu-toroid) anlatılır. Nüve kavramının kendisi ve malzeme ailelerinin genel tablosu için [nüve nedir](https://www.ferritnuve.com/blog/nuve-nedir) yazısına bakın.

## İki malzemeyi iki sayı ayırır: doyma ve özdirenç

Magnetics'in malzeme karşılaştırma tablosunda tane yönlendirilmiş silisli çelik için başlangıç geçirgenliği 1500, en yüksek akı yoğunluğu 20 kilogauss (2 T), Curie sıcaklığı 740 °C ve özdirenç 50 mikro-ohm·cm verilir; MnZn ferrit için ise geçirgenlik 750–15.000, akı yoğunluğu 3–5 kilogauss (0,3–0,5 T), Curie sıcaklığı 100–300 °C ve özdirenç 10–100 ohm·cm'dir. [2] Yani demir nüve dört kata kadar fazla akı taşır, ferritin özdirenci ise milyonlarca kat yüksektir.

Bu iki sayı iki sınır demektir. Magnetics'e göre yüksek güçte yüksek akı yoğunluğu gerekiyorsa demir ve silisli demir rakipsizdir; toplam akı, akı yoğunluğu ile kesitin çarpımı olduğundan ferritte aynı akı ancak kesit büyütülerek taşınır. [2] Texas Instruments da düşük frekanslarda en önemli kısıtın genellikle [doyma](https://www.ferritnuve.com/sozluk#doyma-aki-yogunlugu) olduğunu, SMPS frekanslarında ise nüve kaybının öne geçtiğini belirtir. [1]

## Sac neden işe yarar, nereye kadar yarar?

Metal nüvede değişen akı, nüvenin çevresinde tek sarımlık bir sekonder gibi gerilim indükler; nüvenin direnci düşükse bu gerilim büyük bir [girdap akımı](https://www.ferritnuve.com/sozluk#girdap-akimi) sürer. TI, metal alaşımlı nüvelerin özdirencini 50–150 mikro-ohm·cm olarak verir ve nüve yekpare olsaydı kısa devre edilmiş bir sarım gibi davranacağını, alanın içeri giremeyeceğini yazar. Çözüm nüveyi yalıtılmış saclara bölmektir: TI'nin örneğinde 1,2 cm kalınlığındaki bir nüve 1000 saca bölündüğünde her sac akının binde birini taşır ve etkin girdap akımı direnci, özdirenci 500.000 kat yüksek yekpare bir nüveye eşdeğer olur; TI bunun yekpare ferrit nüveye yaklaşmaya başladığını belirtir. [1]

Sınır da buradadır. TI'ye göre metal alaşımlı nüvelerde girdap akımı kaybı birkaç yüz hertzin üzerinde baskın hale gelir; şerit sarımlı metal nüveler esas olarak 50, 60 ve 400 Hz'de kullanılır ve 100 kHz ve üzerinde 12,5 mikrometrelik şeritle bile kayıp çok büyüktür. [1] Magnetics de metal nüvede sacın sınırsızca inceltilemeyeceğini, ferritin ise aynı sonucu özdirenci birçok basamak yükselterek aldığını, bu yüzden en yüksek frekanslarda tek seçeneğin ferrit olduğunu yazar. [2] TDK'ya göre ferritin özdirenci 1 ile 100.000 ohm·m arasındadır ve 1 kHz–2 MHz aralığında girdap akımı kaybı, büyük kesitli nüveler dışında ihmal edilebilir. [5] Kayıp türlerinin ayrıntısı [histerezis, çekirdek ve bakır kaybı rehberindedir](https://www.ferritnuve.com/blog/histerezis-cekirdek-kaybi-bakir-kaybi).

## Frekans merdiveni: hangi aralıkta hangi nüve?

Aşağıdaki aralıklar Magnetics'in malzeme tablosundaki çalışma frekanslarıdır; sınırlar akı yoğunluğuna ve kabul edilen kayba göre kayar. [2]

- **Silisli çelik sac (demir nüve):** 60–1000 Hz. Şebeke trafoları, motorlar ve jeneratörler bu gruptadır. [2] Seçim ölçütleri [sac nüveli şebeke trafosu rehberinde](https://www.ferritnuve.com/blog/sac-nuveli-sebeke-trafosu) anlatılır.
- **Nikel-demir şerit (Permalloy):** 1–75 kHz. [2]
- **Amorf şerit:** 250 kHz'e kadar. [2] TI amorf alaşımlı şerit nüvelerin SMPS'lerde 100–200 kHz'e kadar kullanıldığını yazar. [1]
- **MnZn ferrit:** 10 kHz–2 MHz. [Ferrit nüvenin](https://www.ferritnuve.com/blog/ferrit-nuve-nedir) güç trafosu ve bobinlerdeki ana malzemesidir. [2] Örnek olarak TDK'nın N87 malzemesi 25–500 kHz için tanımlanır; başlangıç geçirgenliği 2200, doyma akı yoğunluğu 25 °C'de 490 mT ve 100 °C'de 390 mT'dir. [6]
- **NiZn ferrit:** 200 kHz–100 MHz. Parazit bastırma ve RF bobinleri. [2]

## 1–20 kHz arası: ikisinin de zorlandığı bölge

Sac için fazla yüksek, ferrit için henüz avantajın tam oturmadığı bir ara bölge vardır. Magnetics'e göre ince şeritten sarılmış nikel alaşımlı nüveler yaklaşık 20 kHz'e kadar, düşük akı yoğunluğunda daha yukarıya kadar etkilidir; 20 kHz ve üzerinde ise ferritin nüve kaybında sağladığı azalma, büyüyen kesitin getirdiği ek bakır kaybından fazladır ve yüksek frekansta aynı gerilim için daha az sarım gerektiğinden bakır kaybı da düşük kalır. [3]

## Frekans dışındaki farklar

- **Sıcaklık:** Magnetics'in tane yönlendirilmiş yüzde 3 silisli demir alaşımı Magnesil, yüksek Curie sıcaklığı sayesinde 500 °C'yi aşan ortamlarda kullanılır. [8] Ferritte sınır çok daha aşağıdadır; N87 için Curie sıcaklığı 210 °C'nin üzerindedir. [6]
- **Biçim:** Magnetics'e göre metal, haddelenip şerit olarak sarılır ya da sac olarak kesilir; ferrit ise seramik tekniğiyle doğrudan toroid, E, U, pot, çubuk ve boncuk biçimlerinde kalıplanır ve pişirildikten sonra taşlanabilir. [2]
- **Hava aralığı:** TI'ye göre ferrit ve laminasyonlu metal nüvede aralık ayrık bir kesmedir; toz nüvede ise tanecikler arasına yayılmıştır. [7]
- **Mekanik:** Ferrit kırılgandır ve dikkatli taşınır; metal şerit nüveler kırılgan değildir ama gerilme ve darbeye duyarlıdır. [2]

## Seçerken: trafo mu, bobin mi?

Trafoda kural açıktır: şebeke frekansında sac, anahtarlamalı güç kaynağında ferrit. Bobinde tablo biraz farklıdır. TI'ye göre 250 kHz altındaki anahtarlama frekanslarında ferrit nüve genellikle kayıpla değil doymayla sınırlanır; dalgalanma akımı küçük olan boost ve flyback bobinlerinde, daha kayıplı ama doyma akı yoğunluğu daha yüksek toz nüveler veya hava aralıklı laminasyonlu metal nüveler boyutu ve maliyeti düşürebilir. [7] Doyma ve aralık ilişkisi [nüve doyması ve hava aralığı rehberinde](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi) anlatılır.

## Artek’te sac nüveli ve ferrit nüveli trafo talebi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar. Sac nüveli 50/60 Hz trafolar ile ferrit nüveli SMPS trafoları ve bobinleri projenize özel üretilir; trafolarda güç aralığı 1 W–10 kVA'dır. Teklif en geç 2 gün içinde verilir, adet alt sınırı yoktur; ücretli numune onaylandıktan sonra seri üretime geçilir. Talebinizde çalışma frekansını, giriş ve çıkış gerilimleri ile akımları, ortam sıcaklığını ve varsa mevcut parçanın fotoğrafını belirtmeniz yeterlidir; nüve malzemesini teknik ekibimiz önerir.

Katalogdaki [ferrit nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit), [özel üretim sayfasına](https://www.ferritnuve.com/ozel-uretim) bakabilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Demir nüveli trafo 50 kHz'de çalışır mı?

Verimli çalışmaz. Metal nüvede girdap akımı kaybı birkaç yüz hertzin üzerinde baskın hale gelir ve sacı inceltmenin pratik bir sınırı vardır. Onlarca kilohertzde çalışan trafolar bu yüzden ferrit nüveyle yapılır.

### Ferrit nüve 50 Hz şebeke trafosunda kullanılabilir mi?

Teknik olarak mümkün ama mantıklı değildir. Ferritin doyma akı yoğunluğu silisli sacın yaklaşık dörtte biri olduğundan aynı gücü taşımak için çok daha büyük kesit gerekir; şebeke frekansında girdap akımı kaybı zaten düşük olduğu için ferritin üstünlüğü de kullanılamaz.

### Demir tozu nüve demir nüve midir?

Hayır. Demir nüve, yalıtılmış silisli çelik saclardan dizilmiş trafo nüvesidir. Demir tozu nüve ise yalıtılmış demir taneciklerinin preslenmesiyle yapılır, yayılmış hava aralığı içerir ve enerji depolayan bobinlerde kullanılır.

## Teknik kaynaklar

- [1] [Texas Instruments: Manyetik nüve özellikleri (Magnetics Design, bölüm 2, SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [2] [Magnetics: Ferritlerin diğer manyetik malzemelerle karşılaştırması (CG-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/Ferrite%20Literature/cg-01.pdf?ext=.pdf).
- [3] [Magnetics: Anahtarlamalı güç kaynakları için manyetik nüveler (PS-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/General%20Information/ps-01.pdf?ext=.pdf).
- [4] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [5] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [6] [TDK: SIFERRIT N87 malzeme verileri](https://www.tdk-electronics.tdk.com/download/528882/990c299b916e9f3eaf7c5d2bd6e3d0ea/pdf-n87.pdf).
- [7] [Texas Instruments: Bobin ve flyback transformatörü tasarımı (SLUP127)](https://www.ti.com/lit/ml/slup127/slup127.pdf).
- [8] [Magnetics: Şerit sarımlı nüveler ve Magnesil malzemesi](https://www.mag-inc.com/Products/Tape-Wound-Cores).
