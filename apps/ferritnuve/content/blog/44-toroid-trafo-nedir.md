# Toroid trafo nedir? Avantajları, kalkış akımı, montajı ve kullanım alanları

Toroid trafo, sargıları halka biçimindeki bir nüvenin çevresine yayılmış transformatördür; şebeke frekansında kullanılan türünde nüve, silisyumlu çelik şeridin halka biçiminde sarılmasıyla yapılır. Aynı güçteki E-I saclı trafoya göre genellikle daha küçük, hafif ve sessizdir, çevresine daha az manyetik alan yayar. Bedeli, ilk enerji verildiğinde çekilen yüksek kalkış akımıdır; sigorta ve montaj buna göre planlanır.

## Toroid trafo nasıl yapılır ve nasıl çalışır?

Toroid trafo diğer transformatörler gibi elektromanyetik indüksiyonla çalışır; güç primer sargıdan sekonder sargıya aktarılır. [1] İlkenin ayrıntısı [transformatör nedir, nasıl çalışır](https://www.ferritnuve.com/blog/transformator-nedir-nasil-calisir) rehberindedir. Bu rehber 50/60 Hz'de çalışan çelik nüveli toroid trafoyu anlatır.

Farkı yapısındadır. Nüve sıkıca sarılır, punta kaynağıyla tutturulur, tavlanır, ardından epoksi reçineyle kaplanır ya da Mylar bantla yalıtılır. Düzgün sarım, hava aralığı ve titreyecek gevşek sac bırakmaz. Sargılar nüvenin tamamına simetrik dağıtıldığı için tel boyu kısalır. [1]

Manyetik akı, tane yönlendirilmiş çeliğin haddeleme yönünde ilerler; bu, daha yüksek akı yoğunluğunda çalışmaya izin verir. [1] E-I, C ve toroid nüvelerin farkı [sac nüveli şebeke trafosu rehberinde](https://www.ferritnuve.com/blog/sac-nuveli-sebeke-trafosu) karşılaştırılır.

## Toroid trafonun avantajları nelerdir?

Aşağıdaki sayılar toroid trafo üreticisi Talema'nın verdiği tipik değerlerdir; belirli bir trafonun değerleri kendi veri sayfasından okunmalıdır.

- **Boyut ve ağırlık:** Kısa tel boyu, yüksek akı yoğunluğu ve sargıların nüve yüzeyi boyunca soğuması, trafoyu küçültür ve hafifletir. [1]
- **Verim:** Toroid trafolarda tipik olarak %90–95, E-I saclı trafolarda %90'ın altındadır. Daha az sarım ya da daha küçük nüve kesiti yettiği için kayıp azalır. [1]
- **Düşük kaçak alan:** Kaçak manyetik alan geleneksel saclı trafolardan yaklaşık %85–95 daha düşüktür. [1] Yakında hassas elektronik varsa bu fark önemlidir.
- **Düşük uğultu:** Gevşek sac bulunmaması ve çeliğin düşük manyetostriksiyonu uğultuyu azaltır; enerji verildiğinde duyulan ses birkaç saniye içinde hafifler. [1] Sesin nedenleri için [trafo neden ses yapar](https://www.ferritnuve.com/blog/trafo-neden-ses-yapar) rehberine bakın.
- **Düşük boşta kayıp:** Nüvedeki demir kaybı 1,7 T ve 50 Hz'de tipik olarak 1,1 W/kg'dır; mıknatıslanma akımı ve yüksüz kayıp küçük kalır. [1]
- **Boyut esnekliği:** Nüve hemen her çap ve yükseklikte üretilebilir. [1] Böylece trafo alçak ve geniş ya da dar ve yüksek tasarlanabilir.

## Toroid trafonun kalkış akımı neden yüksektir?

Toroid nüvede hava aralığı olmadığı için enerji kesildikten sonra kalan mıknatıslanma, E-I nüveye göre çok daha belirgin olabilir. Enerji elverişsiz bir anda kesilirse nüvede güçlü bir kalıcı mıknatıslanma kalır; yeniden enerji verildiğinde akım tepesi, primer tepe geriliminin primer DC direncine bölümü kadar yükselebilir. [2]

**Hesap örneği (varsayımsal değerler):** 230 V girişli, 300 VA bir trafonun primer direnci 5 Ω olsun. Tam yük akımı 300 / 230 ≈ 1,3 A'dır. Gerilimin tepe değeri 230 × 1,414 ≈ 325 V olduğundan, kalkış akımının üst sınırı 325 / 5 = 65 A'dır. Şebeke ve kablo direnci gerçek değeri düşürür.

Sonuç, enerjinin şebeke dalgasının hangi anında verildiğine bağlıdır: trafo bazen sorunsuz açılır, bazen sigortayı attırır. Aşırı akım nadiren yarım periyottan uzun sürer. [3] Alınabilecek önlemler:

- Besleme hattında yavaş (gecikmeli) sigorta kullanmak. [2][3]
- Gecikmeli devre kesici veya yumuşak kalkış devresi kullanmak. [3]
- Primere seri bir NTC termistör eklemek. [2]
- Tasarımda nüvedeki kalıcı mıknatıslanmayı azaltmak; bunun yollarından biri nüveye bir hava aralığı eklemektir. [2]

## Toroid trafo nasıl monte edilir? Kısa devre sarımı uyarısı

1000 VA'ya kadar standart montaj, metal bir merkezleme pulu ve tek vida veya cıvatayla yapılır. Reçineyle doldurulmuş merkez, basınçsız montaj plakası, plastik veya metal muhafaza, baskılı devre ve DIN ray montajı diğer seçeneklerdir. [1] Örneğin Hammond'un 182 serisinde 160 VA ve altındaki modeller iki kauçuk yalıtım pedi ve metal merkezleme puluyla verilir; 225 VA üzerindekilerde merkez, dayanım için reçineyle doldurulmuştur. [3]

Montajda en önemli kural, nüvenin ortasından geçen cıvatanın iki ucunu iletken bir yolla birleştirmemektir. Cıvata altta şaseye, üstte metal kapağa değerse nüveyi kuşatan kapalı bir halka oluşur. Nüve akısını kuşatan her sarımda sarım başına gerilim indüklenir. [4] Bu halka kısa devre edilmiş tek sarımlık bir sekonder gibi davranır, yüksek akım taşır ve ısınır. Cıvatanın yalnızca bir ucu metal şaseye bağlanmalı, diğer ucu ile kapak arasında yalıtım veya yeterli açıklık bırakılmalıdır.

Boyut seçilirken ortam sıcaklığı ve montaj yerinin ısıyı atma yeteneği de hesaba katılmalıdır; anma yükünde 60–70 °C sıcaklık artışına göre tasarlanan standart toroid trafolar vardır. [2] Bkz. [transformatör neden ısınır](https://www.ferritnuve.com/blog/transformator-neden-isinir).

## Toroid trafo nerelerde kullanılır?

Üretici örnekleri arasında genel amaçlı güç kaynakları, ses ve görüntü cihazları, tıbbi cihazların izolasyon trafoları, eviriciler ve şarj cihazları, kaynak makineleri ve üç fazlı endüstriyel güç uygulamaları bulunur. [1] İzolasyon görevinin neyi sağlayıp neyi sağlamadığı [izolasyon trafosu nedir](https://www.ferritnuve.com/blog/izolasyon-trafosu-nedir) rehberindedir.

## Toroid nüve mi, E-I sac nüve mi uygun?

- **Toroid nüve** yer ve ağırlık sınırlıysa, yakında kaçak alandan etkilenecek devre varsa ya da uğultu istenmiyorsa öne çıkar. [1] Kalkış akımı baştan hesaba katılmalıdır.
- **E-I sac nüve** kalkış akımının sorun olduğu yerlerde değerlendirilebilir; kalıcı mıknatıslanma toroiddeki kadar belirgin değildir. [2] Boyut ve kaçak alan sınırları izin vermelidir.

## Artek’te projenize özel toroid trafo üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar. 50/60 Hz toroid trafolar, 1 W ile 10 kVA arasında projenize özel üretilir; sac nüveli transformatörler ve izolasyon transformatörleri de üretim kapsamındadır. Teklif en geç 2 gün içinde verilir, minimum adet yoktur; ücretli numune onaylandıktan sonra seri üretime geçilir. Ayrıntılar [toroid trafo imalatı sayfasındadır](https://www.ferritnuve.com/ozel-uretim/toroid-trafo-imalati). Teknik ekibimizin talebinizi değerlendirebilmesi için şunları belirtin:

- Giriş gerilimi ve frekansı; her çıkışın gerilimi ve akımı.
- Toplam güç (VA) ve yükün türü (dirençli, doğrultuculu, motor).
- Boyut ve ağırlık sınırları, montaj biçimi.
- Kaçak alan, uğultu ve kalkış akımı için varsa özel gereksinim.
- Yalıtım gereksinimi ve uyulacak standart.
- Numune adedi ve öngörülen seri adet.

Hazırlık için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Toroid trafo neden sigorta attırır?

İlk enerji verildiğinde nüve kısa süreliğine doyabilir ve akımı neredeyse yalnızca primer sargının düşük DC direnci sınırlar. Bu tepe akım, enerjinin şebeke dalgasının hangi anında verildiğine göre değişir; sigorta bu yüzden bazen atar, bazen atmaz. Yavaş sigorta, gecikmeli devre kesici veya yumuşak kalkış devresi sorunu azaltır.

### Toroid trafo saclı trafodan daha mı verimli?

Tipik değerlere bakıldığında evet: toroid trafolarda %90–95, E-I saclı trafolarda %90'ın altında verim verilir. Kesin karşılaştırma için aynı güçteki iki trafonun veri sayfasındaki boşta ve yükte kayıp değerlerine bakılmalıdır.

### Toroid trafonun cıvatası neden kısa devre yapar?

Nüvenin ortasından geçen cıvatanın iki ucu da metal şaseye veya kapağa değerse nüveyi kuşatan kapalı bir iletken halka oluşur. Bu halka tek sarımlık kısa devre edilmiş bir sekonder gibi davranır ve yüksek akım taşır. Cıvatanın yalnızca bir ucu şaseye bağlanmalıdır.

### Toroid trafo ile toroid bobin aynı şey midir?

Hayır. Toroid trafoda güç, ortak nüve üzerindeki bir sargıdan diğerine aktarılır. Toroid bobin ise enerji depolamak veya paraziti bastırmak için kullanılır ve çoğu zaman tek sargılıdır. Ortak yanları halka biçimindeki nüvedir.

## Teknik kaynaklar

- [1] [Talema: Toroid trafolara giriş](https://talema.com/introduction-to-toroidal-transformers/).
- [2] [Talema: Toroid trafo tasarımında 12 adım](https://talema.com/12-steps-for-designing-toroidal-transformers/).
- [3] [Hammond Manufacturing: 182 serisi toroid trafo veri sayfası](https://www.farnell.com/datasheets/2239258.pdf).
- [4] [Texas Instruments: Anahtarlamalı güç kaynakları için manyetik tasarım, 1. bölüm (SLUP123)](https://www.ti.com/lit/ml/slup123/slup123.pdf).
