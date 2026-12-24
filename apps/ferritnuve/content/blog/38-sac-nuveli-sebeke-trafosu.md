# Sac nüveli şebeke trafosu nedir, nasıl seçilir? 50/60 Hz güç trafosu rehberi

Sac nüveli şebeke trafosu, 50 veya 60 Hz şebeke gerilimini cihazın ihtiyaç duyduğu bir ya da birkaç gerilime dönüştüren ve sargıları birbirinden yalıtan, nüvesi ince elektrik çeliği saclardan oluşan güç transformatörüdür. EI, toroid ve C nüveli olarak yapılır; bu yapılar boyut, kaçak manyetik alan ve ilk çalıştırma akımı bakımından ayrılır. Doğru trafo için her sekonderin gerilimi ve akımı, yükün türü, ortam sıcaklığı ve uyulacak güvenlik standardı birlikte belirtilir. Bu rehber birkaç watt'tan birkaç kVA'ya kadar cihaz, kart ve pano trafolarını anlatır; trafo merkezlerindeki dağıtım trafolarını kapsamaz.

## Şebeke trafosu nedir, dağıtım trafosundan farkı nedir?

Şebeke trafosu, bir cihazın veya panonun içinde duran ve şebeke gerilimini elektronik devrenin, rölelerin ya da kumanda devresinin kullanacağı gerilime çeviren transformatördür. Bu ürün “220 V 24 V trafo”, “güç trafosu”, “sac trafo” veya “EI trafo” diye de aranır. Trafo merkezlerinde kullanılan dağıtım trafoları ise elektrik şebekesinin parçasıdır, çok daha büyük güçlerde çalışır ve bu yazının konusu değildir.

Şebeke trafosunun iki işi vardır: gerilimi sarım oranına göre değiştirmek ve primer ile sekonderi elektriksel olarak ayırmak. Yalıtımın neden önemli olduğu [izolasyon trafosu rehberinde](https://www.ferritnuve.com/blog/izolasyon-trafosu-nedir) ayrıca anlatılır.

## Şebeke trafosunda nüve neden ferrit değil de sactır?

Şebeke frekansında asıl sınır nüvenin doymasıdır; bu yüzden doyma akı yoğunluğu yüksek metal sac kullanılır. TI'ye göre düşük frekanslarda en önemli sınır genellikle doymadır ve şerit sarımlı metal nüvelerin doyma akı yoğunluğu yaklaşık 0,8 T iken ferritinki yaklaşık 0,3 T'dir. [1]

Metalin zayıf yanı düşük özdirençtir. TI'ye göre metal alaşımlı nüvelerin özdirenci yalnızca 50–150 mikro-ohm·cm'dir; bu yüzden nüve birbirinden yalıtılmış ince katmanlara bölünür ve bu nüveler esas olarak 50, 60 ve 400 Hz'de kullanılır. [1] Örneğin Cleveland-Cliffs'in tane yönlendirilmiş elektrik çeliği kaliteleri 0,23 ile 0,35 mm nominal kalınlıktadır. [2]

Frekans yükseldikçe tablo tersine döner. TI'ye göre metal alaşımlı nüvelerde birkaç yüz hertzin üzerinde girdap akımı kaybı baskın hale gelir; güç ferritlerinin özdirenci ise 200–2000 ohm·cm'dir. [1] Onlarca kHz'de çalışan trafoların ferrit nüveli olmasının nedeni budur; ayrıntı için [SMPS nedir](https://www.ferritnuve.com/blog/smps-nedir) ve [ferrit nüve nedir](https://www.ferritnuve.com/blog/ferrit-nuve-nedir) yazılarına, kayıp türleri için [histerezis, çekirdek ve bakır kaybı rehberine](https://www.ferritnuve.com/blog/histerezis-cekirdek-kaybi-bakir-kaybi) bakın.

## EI, toroid ve C nüveli trafo arasındaki fark nedir?

Üçü de elektrik çeliğinden yapılır; fark, sacın nüveye nasıl biçimlendirildiği ve sargının nüveye nasıl yerleştirildiğidir.

- **EI nüve:** E ve I biçiminde kesilmiş saclar, karkasa sarılmış bobinin içine dizilir. Talema'ya göre EI sac trafoların verimi tipik olarak %90'ın altındadır ve kaçak manyetik alanları toroide göre yüksektir. [4] Nüvedeki birleşim yerleri sayesinde kalıcı mıknatıslanma toroiddeki kadar güçlü olmaz. [3]
- **Toroid nüve:** Elektrik çeliği şerit halka biçiminde sarılır, sargı da halkanın üzerine sarılır. Talema'ya göre toroid aynı güçte daha hafif ve küçüktür, verimi tipik olarak %90–95'tir ve kaçak alanı sac trafolardan yaklaşık %85–95 düşüktür. [4] Bedeli ilk çalıştırma (inrush) akımıdır: nüvede hava aralığı olmadığı için kalıcı mıknatıslanma EI nüveye göre çok daha güçlü olabilir. Talema, primere seri bir NTC termistör ve gecikmeli sigorta önerir. [3]
- **C nüve:** Şerit sarılıp ikiye kesilen nüvedir; yarılar ayrı sarılmış bobinin içine geçirilip birleştirilir. Şerit sarımlı nüvelerde akı haddeleme yönünde ilerler; Cleveland-Cliffs'e göre tane yönlendirilmiş çelik bu yönde daha yüksek geçirgenlik ve daha düşük kayıp verir. [2]

Seçim tek bir ölçüte göre yapılmaz: montaj biçimi, yakındaki hassas devreler ve sigorta seçimi birlikte değerlendirilir.

## Şebeke trafosunun gücü (VA) nasıl hesaplanır?

Trafo gücü, her sekonderin efektif gerilimi ile efektif akımının çarpımlarının toplamıdır; yük doğrultucu ve kondansatör içeriyorsa sekonder akımı DC yük akımından büyüktür. Hammond'un doğrultucu kılavuzu DC yük akımı ile sekonder AC akımı arasındaki oranı doğrultucu ve filtre tipine göre verir; bu oranlar diyot düşümü gibi kayıpları içermez. [5]

- **Köprü doğrultucu, kondansatör girişli:** I(DC) = 0,62 × I(AC); tepe DC gerilim 1,41 × V(AC). [5]
- **Orta uçlu tam dalga, kondansatör girişli:** I(DC) = 1,00 × I(AC); tepe DC gerilim, sargının toplam geriliminin 0,71 katı. [5]
- **Yarım dalga, kondansatör girişli:** I(DC) = 0,28 × I(AC). [5]
- **Köprü doğrultucu, dirençli yük:** I(DC) = 0,90 × I(AC). [5]

Örnek: köprü ve kondansatörle 2 A DC çeken bir devre, 18 V'luk sekonderden 2 / 0,62 ≈ 3,2 A efektif akım çeker. Bu sargının payı 18 × 3,2 ≈ 58 VA'dır; 18 × 2 = 36 VA hesabı trafoyu küçük seçtirir. Aynı trafoda 0,5 A çeken 12 V'luk dirençli bir ikinci çıkış varsa 12 × 0,5 = 6 VA eklenir ve toplam yaklaşık 64 VA olur. Tepe DC gerilim, diyot düşümü hariç, 1,41 × 18 ≈ 25 V'tur.

Hammond ayrıca en düşük şebeke gerilimi ve regülatör girişi için pay bırakılmasını ister ve kondansatördeki efektif dalgalanma akımının DC yük akımının 2–3 katı olabileceğini belirtir. [5] Talema da doğrultmalı yüklerde hesabın kondansatör büyüklüğüne bağlı olduğunu, kullandığı biçim katsayısının küçük kondansatörlerde 1,1, büyüklerde 2,5'e kadar çıktığını yazar. [3]

## Regülasyon nedir, trafo boşta neden daha yüksek gerilim verir?

Regülasyon, sekonderin boştaki gerilimi ile tam yükteki gerilimi arasındaki farktır ve yüzde olarak verilir. Talema bunu yüksüz (VNL) ve tam yük (VFL) sekonder gerilimleri üzerinden tanımlar; etiketteki gerilim nominal yük içindir ve kısmi yükte çıkış gerilimi, trafonun büyüklüğüne bağlı olarak bunun üzerine çıkar. [3]

Üretici veri sayfaları bu davranışı kısa devre gerilimi (uk) ile de verir; örneğin Block'un 100 VA'lık bir kumanda ve güvenlik yalıtım trafosunda uk %9,5'tir. [6] Hammond da kondansatör gerilimi seçilirken trafo regülasyonundan gelen DC gerilim yükselişinin hesaba katılmasını ister. [5] Talepte etiket geriliminin hangi yükte istendiğini ve boşta izin verilen en yüksek gerilimi yazın.

## 50 Hz için yapılan trafo ile 60 Hz için yapılan trafo aynı mıdır?

Hayır; frekans düştükçe aynı gerilimde nüve doymaya yaklaştığı için yalnızca 60 Hz için yapılmış bir trafo 50 Hz şebekede sınırlı kullanılabilir. Schneider Electric'e göre 50 Hz veya 50/60 Hz etiketli bir trafo iki frekansta da kullanılabilir; yalnızca 60 Hz etiketli bir trafo ise 50 Hz'de ancak uygulanan gerilim etiket geriliminin yaklaşık %83'ünü aşmıyorsa çalıştırılabilir ve bu durumda çıkış gerilimi ile gücü düşer. [7] Bu oran 50 / 60 ≈ 0,83 bölümüyle aynıdır.

Talema da 60 Hz'lik bir toroid trafonun 50 Hz'lik eşdeğerinden yaklaşık %20 küçük olduğunu belirtir. [3] Cihaz iki şebekede de kullanılacaksa talepte “50/60 Hz” yazın. Doymanın etkileri için [nüve doyması ve hava aralığı rehberine](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi) bakın.

## Sıcaklık, yalıtım sınıfı ve termik koruma nasıl belirtilir?

Bunlar trafonun nerede ve nasıl çalışacağına bağlı gereksinimlerdir ve talepte açıkça yazılmalıdır. Talema kendi standart toroidlerinin nominal yükte 60–70 °C sıcaklık artışına göre tasarlandığını belirtir. [3] Block'un örnek veri sayfası ise yalıtım sınıfını B (130 °C), ortam sıcaklığını -20 °C ile 40 °C arası olarak verir ve trafonun kısa devreye dayanıklı olmadığını not eder. [6]

- **Ortam sıcaklığı:** Trafonun çalışacağı kutu veya panonun içindeki en yüksek sıcaklık.
- **Yalıtım sınıfı:** Sargı yalıtımının dayanması gereken sıcaklık; veri sayfalarında harf ve °C ile verilir. [6]
- **Termik koruma:** Talema'ya göre bu elemanlar aşırı ısınmada trafoyu devreden çıkarır; tek kullanımlık termik sigorta bir kez açar, termik anahtar soğuyunca yeniden kapanır. [3]
- **Kısa devre davranışı:** Trafonun kısa devreye dayanıklı olması gerekip gerekmediği; değilse koruma sigortasının nerede olacağı. [6]

## Şebeke trafosu için hangi güvenlik standardı istenmeli?

Belirleyici olan cihazın tabi olduğu ürün standardıdır; trafonun kendisi için sık başvurulan aile IEC 61558 (Avrupa'da EN 61558) serisidir ve talepte hangi bölümün istendiği yazılmalıdır. Üretici veri sayfaları trafonun hangi bölümlere göre yapıldığını gösterir; Block'un örneğinde EN 61558-2-2 ve EN 61558-2-6 yazar. [6] Talema da toroid trafoları için EN 61558-1, -2-4 ve -2-6 bölümlerini anar. [4]

“Yalıtımlı olsun” demek yerine standardı ve bölümünü, koruma sınıfını ve gerekiyorsa test gerilimini yazın. Bir standarda göre tasarlanmış olmak ile o standarda göre test edilip belgelenmiş olmak ayrı konulardır; belge gerekiyorsa teklif aşamasında ayrıca sorulmalıdır.

## Artek’te projenize özel sac nüveli şebeke trafosu üretimi

Artek Elektronik 1987'den beri faaliyettedir ve 2008'den beri sipariş üzerine üretim yapmaktadır. Projenize özel transformatör ve bobin üretimi kapsamında sac nüveli 50/60 Hz güç transformatörleri 1 W ile 10 kVA aralığında üretilir; daha yüksek güçler için de talep iletilebilir. Teklif en geç 2 gün içinde verilir ve adet sınırı yoktur; ücretli numune onaylandıktan sonra seri üretime geçilir, teslim süresi teklifte bildirilir. Özel trafo yaptırmak için talebinizde şunları belirtin:

- Primer gerilim(ler)i ve frekans: tek veya iki gerilimli primer; 50 Hz ya da 50/60 Hz.
- Her sekonder için gerilim, akım ve bu gerilimin hangi yükte istendiği.
- Yükün türü: dirençli yük, köprü veya orta uçlu doğrultucu ve kondansatör, röle ya da motor.
- Montaj ve ölçüler: kart (PCB), şasi veya uçlu kablo bağlantısı; en büyük boyutlar.
- Ortam sıcaklığı, istenen yalıtım sınıfı ve termik koruma.
- Uyulacak standart ve bölümü; numune ve seri adet.

Sayfanın altındaki ilgili ürünler katalogdaki ferrit nüvelerdir; bunlar yüksek frekanslı trafo ve bobinler içindir, hazır trafo değildir. Genel kontrol listesi için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi), süreç için [özel üretim sayfasına](https://www.ferritnuve.com/ozel-uretim), halka nüveli trafo için [toroid trafo imalatı sayfasına](https://www.ferritnuve.com/ozel-uretim/toroid-trafo-imalati) bakabilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Toroid trafo mu, EI trafo mu seçilmeli?

Kaçak alan, ağırlık ve boyut önemliyse toroid öne çıkar; Talema toroidin kaçak alanını sac trafolara göre yaklaşık yüzde 85–95 daha düşük verir. [4] Toroidin ilk çalıştırma akımı daha yüksek olabileceği için Talema primere seri NTC termistör veya gecikmeli sigorta önerir. [3] Karar montaj biçimi, sigorta ve yakındaki devrelerle birlikte verilir.

### Kondansatörlü doğrultucu besleyen trafo neden daha büyük seçilir?

Kondansatör girişli filtrede sekonderden çekilen efektif akım DC yük akımından büyüktür. Hammond'un köprü doğrultucu için verdiği I(DC) = 0,62 × I(AC) oranına göre 1 A DC yük yaklaşık 1 / 0,62 ≈ 1,6 A efektif sekonder akımı ister ve trafonun VA değeri bu akımla hesaplanır. [5]

### Şebeke trafosu neden uğultu yapar?

Uğultunun bir kaynağı, çeliğin mıknatıslanırken boyutunun çok az değişmesidir (manyetostriksiyon); Cleveland-Cliffs, bazı sac kalitelerinin faydaları arasında manyetostriksiyon kaynaklı trafo gürültüsünü azaltma potansiyelini sayar. [2] Talema'ya göre toroid yapı akustik gürültüyü sönümlemeye yardımcı olur, çünkü düzgün sargı nüvede hava aralığı bırakmaz. [4]

## Teknik kaynaklar

- [1] [Texas Instruments: Manyetik nüve özellikleri (Magnetics Design, bölüm 2)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [2] [Cleveland-Cliffs: CARLITE tane yönlendirilmiş elektrik çelikleri, ürün verileri](https://www.clevelandcliffs.com/_assets/_55901e6ecec4b7127f2b520e9bb71227/clevelandcliffs/db/1190/10487/file/CLF_ProductData_CARLITE_052021.pdf).
- [3] [Talema: Toroid trafo tasarımında 12 adım](https://talema.com/12-steps-for-designing-toroidal-transformers/).
- [4] [Talema: Toroid trafolara giriş](https://talema.com/introduction-to-toroidal-transformers/).
- [5] [Hammond: Doğrultucu kullanımı için tasarım kılavuzu](https://www.hammfg.com/files/products/700/hammond-recitifier-guide.pdf).
- [6] [Block: USTE 100/2x12 kumanda ve güvenlik yalıtım trafosu, teknik veriler](https://www.block.eu/en_EN/productversion/uste-1002x12).
- [7] [Schneider Electric: 60 Hz trafo 50 Hz şebekede kullanılabilir mi?](https://www.se.com/us/en/faqs/FA174756/).
