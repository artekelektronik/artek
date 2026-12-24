# Transformatör nedir, nasıl çalışır? Dönüştürme oranı, mıknatıslanma akımı ve kayıplar

Transformatör (trafo), ortak bir manyetik nüve üzerindeki iki veya daha fazla sargıdan oluşan ve alternatif akım enerjisini bir sargıdan diğerine manyetik akı yoluyla aktaran cihazdır. Gerilimi sarım sayılarının oranında yükseltir ya da düşürür; akım ters oranda değişir, ideal durumda güç aynı kalır. Sabit doğru gerilimle çalışmaz, çünkü sekonderde gerilim oluşması için akının sürekli değişmesi gerekir.

## Transformatör nasıl çalışır? Faraday ve Ampère yasaları

Gerçek bir transformatörün amacı enerji depolamak değil, enerjiyi girişten çıkışa anında aktarmaktır; sargılar çoğu zaman giriş ile çıkış arasında yüksek gerilim yalıtımı da sağlar. [1] Bu aktarımı iki yasa açıklar.

**Faraday yasası** gerilimi akıya bağlar: bir sargıdan geçen akının değişim hızı, sargıya uygulanan sarım başına gerilime eşittir. A sargısına sarım başına 2,5 V uygulanırsa akı saniyede 2,5 weber değişir; bu akının tamamını kuşatan B sargısında da sarım başına 2,5 V indüklenir. [1] İki sargı aynı akıyı paylaştığı için sarım başına gerilim ikisinde de aynıdır; toplam gerilimi sarım sayısı belirler.

**Ampère yasası** manyetik alanı akıma bağlar: kapalı bir yol boyunca toplam manyetik alan, o yolun kuşattığı toplam amper-sarıma (N × I) eşittir. [1]

Bu yasalardan iki pratik sonuç çıkar. Akı anında değişemez, her akı değişimi zaman ister. Sargıya uygulanan en küçük DC gerilim bile, sargı direncindeki gerilim düşümüyle dengelenmedikçe nüveyi sonunda doyurur. [1] Transformatör bu yüzden alternatif veya darbeli gerilimle çalıştırılır.

## Dönüştürme oranı: gerilim ve akım nasıl değişir?

Sarım oranı, sekonder sarım sayısının primer sarım sayısına bölümüdür. İdeal transformatörde gerilim oranı sarım oranıyla doğru, akım oranı ters orantılıdır; gerilimi yükselten transformatör (step-up) akımı düşürür, gerilimi düşüren (step-down) akımı yükseltir. [3] Örneğin 100 sarımlı primer ve 200 sarımlı sekonder, 100 V girişi 200 V çıkışa yükseltir. [2]

**Hesap örneği (varsayımsal değerler):** 230 V girişten 12 V elde etmek için sarım oranı 12 / 230 ≈ 1 / 19,2 olmalıdır. Primer 960 sarımsa sekonder 960 × 12 / 230 ≈ 50 sarım olur. Sekonder 2 A verirken güç 12 × 2 = 24 VA'dır; primer ideal durumda 24 / 230 ≈ 0,10 A çeker.

Gerçek transformatörde gerilim oranı fiziksel sarım oranından sapabilir. Nedenleri sargıların kaçak endüktansı ve direnci, sargılar arası kapasite, mıknatıslanma endüktansı ve nüve kaybıdır. [3] Sekonder geriliminin yüksüz ve tam yüklü değerleri arasındaki farka regülasyon denir; ayrıntısı [sac nüveli şebeke trafosu rehberinde](https://www.ferritnuve.com/blog/sac-nuveli-sebeke-trafosu).

## Mıknatıslanma akımı ve kaçak endüktans nedir?

Pratik bir transformatör, mıknatıslanma endüktansında ve kaçak endüktanslarında bir miktar enerji depolar. Bunlar genellikle istenmeyen parazitik etkiler sayılır ve en aza indirilmeleri tasarımın önemli hedeflerindendir. [1]

- **Mıknatıslanma akımı:** Nüvede akıyı kuran akımdır ve sekonder boştayken de primerden geçer. Ferrit nüveli transformatörde kesin değerini belirlemek zordur; nüve malzemesine, sıcaklığa ve nüve yarılarının temas yüzeylerinin düzgünlüğüne göre değişir. [1]
- **Kaçak endüktans:** Yalnızca bir sargıyı kuşatan kaçak akı gerilim dönüşümüne katkı yapmaz, o sargının [kaçak endüktansı](https://www.ferritnuve.com/sozluk#kacak-enduktans) olarak görünür. Sekonder kısa devre edilip primer endüktansı ölçülerek belirlenir. [2] Anahtarlamalı güç kaynaklarında anahtarlar ile doğrultucular arasındaki akım geçişini geciktirir ve gerilim sıçramalarına yol açar. [4] Ayrıntı için [kaçak endüktans nedir](https://www.ferritnuve.com/blog/kacak-enduktans-nedir) rehberine bakın.

## Neden bazı transformatörler sac, bazıları ferrit nüvelidir?

Nüve malzemesini öncelikle çalışma frekansı belirler. Düşük frekansta en önemli sınır genellikle nüvenin doymasıdır; 100 kHz ve üzerindeki anahtarlama frekanslarında ise transformatörü nüve kaybı sınırlar. [5]

Metal alaşımlı nüveler ferritten daha yüksek akı yoğunluğunda doyar, ancak özdirençleri düşüktür. Girdap akımını sınırlamak için birbirinden yalıtılmış ince katmanlardan yapılırlar; şerit sarımlı olanlar esas olarak 50, 60 ve 400 Hz'de kullanılır. [5] Laminasyonların yalıtkan yüzeyi çoğunlukla bir oksit tabakasıdır; bazı kalitelerde kaybı azaltmak için taneler yönlendirilir. [6]

Ferritin doyma akı yoğunluğu yaklaşık 0,3 T ile düşüktür, buna karşılık yüksek frekansta kaybı metal alaşımlı şerit nüvelerden belirgin biçimde azdır. [5] Şebeke transformatörlerinin sac, SMPS transformatörlerinin ferrit nüveli olmasının nedeni budur; bkz. [SMPS nedir](https://www.ferritnuve.com/blog/smps-nedir).

## Transformatör kayıpları ve ısınma

Transformatörde güç iki yerde ısıya dönüşür: nüvede ve sargılarda.

- **Nüve kaybı:** Nüvedeki alternatif manyetik alandan doğar, frekansa ve toplam akı salınımına bağlıdır; histerezis, girdap akımı ve artık kayıplardan oluşur. [6]
- **Girdap akımı:** Nüve, bütün sargılara bağlı tek sarımlık bir sekonder gibi davranır. Çevresinde sarım başına gerilim kadar gerilim indüklenir ve oluşan akım nüvenin direncinde I²R kaybı üretir. [5]
- **Bakır kaybı:** Akımın karesi ile tel direncinin çarpımıdır (I²R). [6]

Nüvenin kayıpla sınırlandığı anahtarlama frekanslarında toplam kayıp, nüve kaybı sargı kaybına yaklaşık eşit ya da ondan biraz küçük olduğunda en düşük düzeydedir. Sıcaklık artışı, kayıp güç ile ısıl direncin çarpımıdır. [4] Örneğin 2 W kayıp ve 20 °C/W ısıl direnç, 2 × 20 = 40 °C artış demektir. Devamı [histerezis, çekirdek ve bakır kaybı](https://www.ferritnuve.com/blog/histerezis-cekirdek-kaybi-bakir-kaybi) ve [transformatör neden ısınır](https://www.ferritnuve.com/blog/transformator-neden-isinir) rehberlerinde.

## Transformatör türleri

- **Şebeke transformatörü:** 50/60 Hz'de çalışır, nüvesi elektrik çeliğindendir; halka nüveli türü için [toroid trafo nedir](https://www.ferritnuve.com/blog/toroid-trafo-nedir).
- **SMPS transformatörü:** Anahtarlama frekansında çalışır, nüvesi ferrittir; bkz. [ferrit trafo sarım hesabı](https://www.ferritnuve.com/blog/ferrit-trafo-sarim-hesabi).
- **İzolasyon transformatörü:** Asıl görevi giriş ile çıkışı galvanik olarak ayırmaktır; bkz. [izolasyon trafosu nedir](https://www.ferritnuve.com/blog/izolasyon-trafosu-nedir).
- **Akım transformatörü:** Akımı ölçüm için küçültür; bkz. [akım trafosu nedir](https://www.ferritnuve.com/blog/akim-trafosu-nedir).
- **Flyback transformatörü:** Aslında çok sargılı bir indüktördür; enerjiyi anahtarlama periyodunun bir bölümünde depolar, sonraki aralıkta çıkışa verir. [1] Bkz. [flyback trafosu için nüve ve hava aralığı](https://www.ferritnuve.com/blog/flyback-trafosu-nuve-hava-araligi).

## Artek’te projenize özel transformatör üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar. SMPS ve yüksek frekans ferrit transformatörleri, 50/60 Hz sac nüveli ve toroid transformatörler, izolasyon transformatörleri ve akım transformatörleri projenize özel üretilir; güç aralığı 1 W ile 10 kVA arasındadır. Teklif en geç 2 gün içinde verilir, minimum adet yoktur; ücretli numune onaylandıktan sonra seri üretime geçilir. Teknik ekibimizin talebinizi değerlendirebilmesi için şunları belirtin:

- Giriş gerilimi ve frekansı (şebeke veya anahtarlamalı).
- Her çıkışın gerilimi ve akımı; toplam güç.
- Yalıtım gereksinimi: çalışma gerilimi, istenen test gerilimi, uyulacak standart.
- Ortam sıcaklığı, soğutma koşulu ve çalışma süresi (sürekli veya aralıklı).
- Boyut ve montaj sınırları, bağlantı biçimi.
- Numune adedi ve öngörülen seri adet.

Hazırlık için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Transformatör doğru akımla çalışır mı?

Hayır. Sekonderde gerilim indüklenmesi için akının değişmesi gerekir; sabit doğru gerilim ise nüveyi doymaya götürür ve doyduktan sonra akımı yalnızca sargı ve kaynak direnci sınırlar. DC kaynaktan beslenen güç kaynaklarında gerilim önce anahtarlanarak darbeli hale getirilir, transformatör bu değişen gerilimle çalışır.

### Transformatör gücü artırır mı?

Hayır. Gerilimi yükselten transformatör akımı aynı oranda düşürür, bu yüzden ideal durumda giriş ve çıkış gücü eşittir. Gerçek transformatörde nüve ve sargı kayıpları nedeniyle çıkış gücü giriş gücünden biraz küçüktür.

### Primer ve sekonder sargı ne demektir?

Primer, enerjinin verildiği giriş sargısıdır; sekonder, yükün bağlandığı çıkış sargısıdır. Bir transformatörün birden fazla sekonderi olabilir ve her birinin gerilimini kendi sarım sayısı belirler.

### Transformatörün sarım oranı nasıl ölçülür?

Enerjisi kesilmiş ve devreden ayrılmış transformatörde test cihazı bir sargıya bilinen düşük bir gerilim uygular ve diğer sargıda indüklenen gerilimi ölçer. Bu oran kayıpların etkisini de içerir. İki sargının endüktansları ayrı ayrı ölçülüp oranlarının karekökü alınırsa fiziksel sarım oranına daha yakın bir sonuç elde edilir.

## Teknik kaynaklar

- [1] [Texas Instruments: Anahtarlamalı güç kaynakları için manyetik tasarım, 1. bölüm (SLUP123)](https://www.ti.com/lit/ml/slup123/slup123.pdf).
- [2] [Hioki: Elektrik transformatörleri ve LCR metre ile ölçümü](https://www.hioki.com/global/learning/usage/lcr-meters_8.html).
- [3] [Voltech: Sarım oranı ve test türleri](https://www.voltech.com/resources/technical-articles/turns-ratio/).
- [4] [Texas Instruments: Güç transformatörü tasarımı (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [5] [Texas Instruments: Manyetik nüve özellikleri (SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [6] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
