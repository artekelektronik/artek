# Transformatör ve bobin nasıl test edilir? Multimetre, LCR metre, sarım oranı ve yalıtım testi

Bir transformatör veya bobin, devreden sökülmüş ve enerjisiz durumdayken sargı direnci, endüktans ve Q, sarım oranı ve yalıtım ölçülerek test edilir. Multimetre kopuk sargıyı gösterir, ancak kısa devre olmuş tek bir sarımı çoğu zaman göstermez; bunun için LCR metre gerekir. Yüksek gerilimli yalıtım (hipot) testini yalnızca yetkin personel uygun cihazla yapmalıdır.

## Ölçümden önce güvenlik

Bu rehberdeki ölçümler yalnızca devreden sökülmüş, hiçbir kaynağa bağlı olmayan parçalar içindir. Şebekeye bağlı veya çalışan bir cihazın içinde ölçüm yapmayın.

- Cihazın fişini çekin; sabit bağlantılı cihazda enerjiyi yetkili bir elektrikçi kesmelidir.
- Devrede kondansatör varsa direnç ölçümünden önce boşaltılmış olmalıdır. [1] Güç kaynaklarındaki kondansatörler fiş çekildikten sonra da tehlikeli gerilim tutabilir; bu işi yetkin personele bırakın.
- Parçayı devreden ayırın. Devrede bırakılan parçaya paralel yollar okumayı değiştirir. [1]
- Veri sayfasını veya sağlam olduğu bilinen aynı tip bir parçayı karşılaştırma için hazır bulundurun.

## Multimetre ile sargı direnci nasıl ölçülür?

Multimetre direnç (Ω) konumuna alınır ve uçlar aynı sargının iki ucuna bağlanır. Açık devrede ekran OL gösterir. Düşük dirençlerde göreli (REL) kip, tipik olarak 0,2–0,5 Ω olan ölçüm ucu direncini sonuçtan çıkarır. Uçların metal kısmına dokunulmaz, çünkü vücut paralel bir yol oluşturur. [1]

Sonuç, veri sayfasındaki DC dirençle (DCR) karşılaştırılır; DCR genellikle en büyük değer olarak verilir. [4]

- **Sargıda OL okunuyor:** Sargı veya uç bağlantısı kopuktur ya da sargıya seri bir ısıl sigorta açmıştır.
- **Beklenenden yüksek:** Zayıf lehim, ince tel veya kısmi kopukluk olabilir.
- **Beklenenden düşük:** Yanlış tel, eksik sarım veya sarımlar arası kısa devre olabilir.
- **Yalıtılmış iki sargı arasında değer okunuyor:** Yalıtım hatası veya ortak bir bağlantı vardır. Ototransformatörde sargılar zaten bağlıdır; bu kural ona uygulanmaz.

Sargılar arasında OL okunması yalıtımın yüksek gerilime dayandığını kanıtlamaz. Beklenen direncin hesabı [bobin teli seçimi rehberindedir](https://www.ferritnuve.com/blog/bobin-teli-secimi). Bakırın direnci sıcaklıkla değiştiği için ölçüm sıcaklığını not edin.

## LCR metre ile endüktans ve Q nasıl ölçülür?

LCR metre küçük bir AC sinyalle endüktansı ve Q değerini ölçer. Bir ölçü cihazı üreticisinin transformatör için örnek ayarları şunlardır: Ls, Q ve Rdc parametreleri, öz rezonans frekansını aşmayan ölçüm frekansı, kapalı DC öngerilim ve anma akımını aşmayan sinyal. Ölçülen sargı dışındaki bütün sargılar açık bırakılır. [2]

Ölçüm frekansı veri sayfasındaki test frekansıyla aynı olmalıdır. Öz rezonans frekansında Q sıfıra iner; [4] bu bölgedeki okuma sargının kullanılabilir endüktansını göstermez.

Beklenen endüktans L = AL × N² ile hesaplanır. [5] **Örnek (varsayımsal değerler):** AL değeri 2000 nH ve sarım sayısı 40 ise L = 2000 × 40² = 3.200.000 nH, yani 3,2 mH beklenir. Ölçülen değer AL toleransı içinde kalmalıdır. Okuma çok düşükse sarım sayısı eksik, nüve yanlış veya çatlak, nüve yarımları tam kapanmamış ya da hava aralığı fazla olabilir. Çok yüksekse sarım sayısı fazla, nüve farklı veya öngörülen hava aralığı eksik olabilir.

## Sarımlar arası kısa devre nasıl bulunur?

Yüzlerce sarımlı bir sargıda tek bir sarımın kısa devre olması toplam direnci çok az değiştirir. Örneğin 200 sarımda bir sarımın payı yalnızca yüzde 0,5'tir; bu fark ölçüm hatasının ve sıcaklık etkisinin içinde kaybolabilir.

Buna karşılık kısa devre sarım, kısa devre edilmiş küçük bir sekonder gibi davranır. Sekonder kısa devre edildiğinde primerde kaçak endüktans kalır; [2] bu nedenle arızalı sargıda endüktans ve Q belirgin biçimde düşer. En güvenilir yöntem, aynı ayarlarla sağlam bir parçayı ölçüp sonuçları karşılaştırmaktır.

Üretimde kullanılan darbe (surge) testinde sargıya yüksek gerilimli darbe verilir ve sönüm süresi sağlam bir örnekle karşılaştırılır; kısa devre sarım enerjinin bir bölümünü tükettiği için sönüm kısalır. [7] Bu test de yalnızca uygun cihazla ve yetkin personelce yapılır.

## Sarım oranı ve kaçak endüktans nasıl ölçülür?

Devreden sökülmüş parçada en güvenli yol, sarım oranını endüktanstan hesaplamaktır. Primer ve sekonder endüktansı ayrı ayrı ölçülür; oran, endüktansların oranının kareköküdür. Bu yöntem kayıpların etkisini azaltır ve fiziksel sarım oranına yakın sonuç verir. [6] Manyetik kaçak nedeniyle sonuç yine yaklaşıktır. [2]

**Örnek (varsayımsal değerler):** Primer 3,2 mH, sekonder 0,032 mH ölçülürse oran √(3,2 / 0,032) = √100 = 10, yani 10:1'dir.

Trafo test cihazları ise bir sargıya düşük gerilim uygulayıp diğerinde oluşan gerilimi okur ve fazı da belirler. Bir üreticinin bu testteki gerilim aralığı 1 mV–5 V'tur. [6] Sarım oranını bulmak için sargıya şebeke gerilimi uygulamayın: bilinmeyen bir transformatörde diğer sargıda tehlikeli yükseklikte gerilim oluşabilir.

Kaçak endüktans, sekonder uçları kısa devre edilip primerin endüktansı LCR metreyle ölçülerek bulunur. İki sargı arasındaki kapasite de LCR metrenin uçları ayrı sargılara bağlanarak ölçülür. [2] Sonuçların yorumu [kaçak endüktans rehberindedir](https://www.ferritnuve.com/blog/kacak-enduktans-nedir).

## Yalıtım (hipot) testi nedir, kim yapmalıdır?

Hipot testi, yalıtımın belirli bir gerilime delinmeden dayandığını doğrular. Yalıtılmış iki nokta arasına, örneğin primer ile sekonder arasına yüksek gerilim uygulanır ve kaçak akım ölçülür. Akımın belirlenen sınırı aşması, kontrolsüz yükselmesi veya ark oluşması arızadır. [3]

Test tehlikeli gerilim içerir; yalnızca eğitimli ve yetkin kişilerce, bu iş için yapılmış cihazla ve üreticinin talimatına uyularak yapılmalıdır. Gerilim veya süre fazla seçilirse sağlam yalıtım da zarar görebilir. [3] Megger (yalıtım direnci) ölçümü de yüksek gerilim kullandığı için aynı kural geçerlidir.

Test gerilimi, cihazın bağlı olduğu güvenlik standardına göre belirlenir. Sık anılan kaba kural, çalışma geriliminin iki katı artı 1000 V'tur: 220 V için 2 × 220 + 1000 = 1440 V. Süre genellikle 60 saniyedir. [3] Bu kural standardın yerine geçmez; bkz. [izolasyon trafosu nedir rehberi](https://www.ferritnuve.com/blog/izolasyon-trafosu-nedir).

## Artek’te projenize özel transformatör ve bobin üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar; SMPS transformatörleri, 50/60 Hz saclı güç transformatörleri, izolasyon ve akım transformatörleri, ortak mod şok bobinleri ile toroid, çubuk ve hava nüveli bobinler 1 W ile 10 kVA arasında projenize özel üretilir. Teklif en geç 2 gün içinde verilir; ücretli numune onaylandıktan sonra seri üretime geçilir. Teknik ekibimizin talebinizi değerlendirebilmesi için kabul ölçütlerinizi de belirtin:

- Her sargının endüktansı, toleransı ve ölçüm frekansı.
- İzin verilen en yüksek DC direnç.
- Sarım oranı, toleransı ve faz (nokta) işaretleri.
- Varsa kaçak endüktans sınırı.
- Uyulacak güvenlik standardı ile istenen yalıtım test gerilimi ve süresi.
- Numune adedi ve öngörülen seri adet.

Arızalı bir parçanın yerine yenisi gerekiyorsa etiket bilgilerini, ölçüleri ve bağlantı şemasını ekleyin. Hazırlık için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Transformatör multimetre ile nasıl ölçülür?

Transformatör devreden sökülür, multimetre direnç konumuna alınır ve her sargı ayrı ayrı ölçülür. Sargıda OL okunması kopukluğu, yalıtılmış iki sargı arasında direnç okunması yalıtım sorununu düşündürür. Multimetre sarımlar arası kısa devreyi ve yüksek gerilim dayanımını güvenilir biçimde göstermez.

### Transformatörün sağlam olduğu nasıl anlaşılır?

Tek bir ölçüm yetmez. Sargı dirençleri, endüktans, Q ve sarım oranı veri sayfasıyla veya sağlam bir örnekle uyuşmalı, yalıtım testi de yetkin personelce yapılıp geçilmelidir. Yanık izi, erimiş bant veya çatlak nüve varsa parça kullanılmamalıdır.

### Kısa devre sarım nasıl anlaşılır?

En belirgin işaret, endüktansın ve Q değerinin aynı tip sağlam bir parçaya göre çok düşük çıkmasıdır. Sargı direnci normale yakın görünebilir. Ölçüm, diğer sargılar açıkken ve iki parçada aynı frekansla yapılmalıdır.

### Hipot testi kaç volt yapılır?

Gerilimi, ürünün uyması gereken güvenlik standardı ve yalıtım türü belirler; tek bir genel değer yoktur. Çalışma geriliminin iki katı artı 1000 V yalnızca kaba bir kuraldır. Test tehlikeli gerilim içerdiği için yetkin personel tarafından uygun cihazla yapılmalıdır.

## Teknik kaynaklar

- [1] [Fluke: Dijital multimetre ile direnç nasıl ölçülür](https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-measure-resistance).
- [2] [Hioki: Transformatörlerin LCR metre ile ölçümü](https://www.hioki.com/global/learning/usage/lcr-meters_8.html).
- [3] [Coilcraft: Manyetik bileşenlerde hipot testi (belge 1226)](https://www.coilcraft.com/getmedia/0a2a7ef0-3fd8-4823-a32e-92df227208b9/Doc1226_Hipot_Testing.pdf).
- [4] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [5] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [6] [Voltech: Sarım oranı ve ölçüm yöntemleri](https://www.voltech.com/resources/technical-articles/turns-ratio/).
- [7] [Voltech: Kısa devre sargıların tespiti](https://www.voltech.com/resources/technical-articles/detecting-shorted-windings/).
