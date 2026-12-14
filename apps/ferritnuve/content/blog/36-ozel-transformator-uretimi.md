# Özel trafo üretimi nasıl yapılır? Talepten seri üretime süreç ve üretici seçimi

Özel trafo üretimi, katalogdaki hazır bir trafo projenin elektriksel veya mekanik gereksinimlerini karşılamadığında, transformatörün tek bir müşterinin şartnamesine göre tasarlanıp sipariş üzerine imal edilmesidir. Süreç genellikle beş adımda ilerler: gereksinimlerin toplanması, nüve, karkas, sargı yapısı ve yalıtımın belirlendiği tasarım incelemesi, numune, müşterinin numuneyi kendi devresinde test edip onaylaması ve seri üretim. Maliyeti ve termini en çok malzemenin bulunabilirliği, sargı karmaşıklığı, yalıtım ve test gereksinimleri ile sipariş adedi belirler.

## Özel trafo nedir, hazır trafo yerine ne zaman gerekir?

Özel trafo, tek bir müşterinin gereksinimleri için tasarlanıp üretilen transformatördür; Vishay'e göre özel manyetik bileşen çoğunlukla yumuşak manyetik bir nüve üzerine bakır tel sarılarak yapılan bir transformatör, indüktör veya şok bobinidir. [1] Tasarımcı önce üreticilerin veri sayfası bulunan katalog ürünlerini dener; elektriksel veya mekanik gereksinimlerine uyan bir ürün bulamazsa özel üretim yapan bir üreticiyle çalışır. [1]

Özel trafo yaptırmak pratikte şu durumlarda gündeme gelir: gerilim ve sargı sayısı kombinasyonu katalogda yoktur, parça belirli bir hacme veya pin düzenine sığmalıdır, belirli bir yalıtım düzeyi istenir ya da üretimden kalkmış bir trafonun yenisi gerekir. Vishay'e göre özel bileşenler genellikle standart çözümlerden pahalıdır; bu yüzden bazı tasarımcılar standart parçada kalmak için boyut, performans veya verimden ödün verir. [1]

## Özel trafo üretim süreci hangi adımlardan oluşur?

Sipariş üzerine trafo üretimi bir taleple başlar ve onaylanan numuneyle seri üretime bağlanır:

- **Talep:** Müşteri çalışma koşullarını, sınırlarını ve önceliklerini paylaşır.
- **Tasarım incelemesi:** Üreticinin teknik ekibi nüveyi, karkası, sargı yapısını ve yalıtımı belirler, eksik bilgileri sorar.
- **Numune:** Tasarım fiziksel olarak üretilir ve ölçülür.
- **Müşteri testi ve onay:** Numune müşterinin kendi devresinde, gerçek yük altında denenir.
- **Seri üretim:** Onaylanan yapı aynı malzemelerle tekrarlanır.

## Talep aşamasında üretici neyi bilmek ister?

Üreticinin bilmek istediği, trafonun hangi koşullarda ne iş yapacağıdır; ayrıntı düzeyi müşterinin deneyimine bağlıdır. Vishay'e göre çizimi hazır taleplerde müşteri endüktans, DC direnç, kaçak endüktans, sarım oranı gibi değerleri toleranslarıyla, nüveyi, çizimleri ve test gereksinimlerini verir; “kara kutu” talepte yalnızca giriş ve çıkış gerilimleri ile akımları bilinir; çoğu talep ikisinin arasındadır ve üretici eksik kısımlarda tasarım yönlendirmesi yapar. [1]

Würth Elektronik proje bilgisi, elektriksel özellikler, topoloji ve boyut sınırlarının yanında önceliği de sorar: numune hızı, boyut, verim veya maliyet; test gereksinimleri ve güvenlik standartları da bu listededir. [2] Vishay, tasarımın gizliliği için karşılıklı gizlilik sözleşmesi imzalanmasını önerir. [1] Gönderilecek bilgilerin tam listesi için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakın.

## Tasarım incelemesinde nüve, karkas, sargı ve yalıtım nasıl belirlenir?

Tasarım incelemesi, elektriksel hedefleri ve güvenlik mesafelerini aynı anda sağlayan bir yapı arar. Bourns'un takviyeli yalıtımlı 70 W'lık bir flyback güç kaynağı örneğinde birincil endüktans enerji bağıntısından hesaplanır, trafonun ölçülerini öncelikle hedef güç belirler ve mesafeler IEC 62368-1 gibi standartlara göre kontrol edilir. [3] Farklı sargı sıraları kaçak endüktans açısından karşılaştırılır; yalıtım ve kenar bantları da hesaba katılır. [3]

Yalıtım çoğu zaman yapının kendisini belirler. Würth Elektronik'e göre işlevsel yalıtım yalnızca devrenin doğru çalışması için gereklidir; temel, ek, çift ve takviyeli yalıtım ise elektrik çarpmasına karşı koruma sağlar. [4] Havadan (clearance) ve yüzey boyunca (creepage) ölçülen yalıtım mesafelerini başta çalışma gerilimi, kirlilik derecesi ve yalıtım sınıfı belirler; bu mesafeler kenar bandı, uzatılmış karkas veya üç kat yalıtımlı tel ile sağlanır. [4] Nüve ve karkas seçiminin ayrıntıları için [SMPS trafosu nüve ve karkas seçimi](https://www.ferritnuve.com/blog/smps-trafosu-nuve-karkas-secimi) ile [trafo karkası seçimi](https://www.ferritnuve.com/blog/trafo-karkasi-secimi) rehberlerine bakın.

## Numune neden yapılır, müşteri numunede neyi test eder?

Numune, hesaplanan tasarımın gerçekte aynı değerleri verip vermediğini gösteren ilk fiziksel parçadır. Bourns, ölçülen ve simülasyonla bulunan kaçak endüktans arasındaki farkın bir kısmını sargının karkas üzerindeki dağılımına ve yalıtım malzemesi kalınlığının toleransına bağlar; gerçek numuneyi test edip sonuçları doğrulamanın yerini hiçbir şeyin tutmadığı sonucuna varır. [3]

Müşteri numuneyi kendi devresinde, gerçek yük ve ortam koşullarında dener; üretici ise üzerinde anlaşılan ölçümleri bildirir. Yalıtım testi burada ayrıca tanımlanmalıdır. Coilcraft'a göre hipot (yüksek gerilim dayanım) testi, birbirinden yalıtılmış olması gereken iki nokta arasına, örneğin birincil ve ikincil sargı arasına gerilim uygulayıp kaçak akımı ölçer; test gerilimi yalıtım sınıfına, ortam koşullarına ve uygulamanın tabi olduğu güvenlik standardına göre belirlenir. [5] Coilcraft'ın verdiği pratik kural, çalışma geriliminin iki katına 1000 V eklemektir: 220 V için 2 × 220 + 1000 = 1440 V eder, bu yüzden 1500 V yaygın bir test gerilimidir. [5] Aynı nota göre aşırı veya tekrarlanan hipot testi yalıtıma zarar verebilir; tekrar testlerde daha düşük gerilim düşünülmelidir. [5]

## Numune onayından seri üretime geçişte ne olur?

Onaylanan numune seri üretimin referansıdır; seri parçalar aynı nüve malzemesi, karkas, tel, sargı sırası ve yalıtım katmanlarıyla tekrarlanmalıdır. Bourns'un saydığı ölçüm farkı nedenleri, sargı dağılımındaki veya yalıtım kalınlığındaki küçük değişikliklerin bile kaçak endüktansı etkileyebildiğini gösterir. [3] Bu yüzden yapı belgelenmeli, malzeme veya yöntem değişiklikleri önceden müşteriyle paylaşılmalıdır.

Seri üretimde testler numuneden farklı uygulanabilir. Coilcraft'a göre hipot testi genellikle 60 saniye sürer; ancak güvenlik standartları üretim hattında, gerilim yaklaşık %20 artırılmak koşuluyla bir veya iki saniyelik testlere izin verir. [5] Coilcraft, manyetik bileşenlerin genellikle tek başına UL, CSA, TÜV veya CE gibi kuruluşlarca sertifikalandırılmadığını, güvenlik listelemelerinin güç kaynağı gibi tamamlanmış cihazlara uygulandığını da belirtir. [5]

## Özel trafonun maliyetini ve terminini ne belirler?

- **Malzemenin bulunabilirliği:** Würth Elektronik numune hızı önemliyse stoktaki nüve, karkas ve teli kullanır; özel gereksinimlerde kalıpla üretilen nüve ve karkaslara geçer. [2] Vishay'e göre geliştirme, montaj aparatı ve özel nüve kalıbı masrafları genellikle tek seferlik mühendislik (NRE) bedeli olarak müşteriye yansır. [1]
- **Sargı karmaşıklığı:** Würth Elektronik'in trafo yapım örneğinde her sargı, ara bant ve kenar bandı ayrı bir işlemdir. [4] Vishay'e göre adet çok yüksek değilse özel bileşenlerde bir ölçüde el işçiliği vardır ve bu, maliyeti artırır. [1]
- **Yalıtım gereksinimi:** Würth Elektronik'e göre yalnızca işlevsel yalıtımlı bir trafoya kıyasla güvenlik yalıtımlı tasarım verimi düşürür, parçayı büyütür ve maliyeti artırır. [4]
- **Test kapsamı:** Testin numunede mi her parçada mı, hangi koşulda yapılacağı iş yükünü değiştirir; Coilcraft nemin, dalga biçiminin ve sürenin hipot sonucunu etkilediğini yazar. [5]
- **Adet:** Tek seferlik bedeller genellikle peşin ödenir; bazı üreticiler bunları birim fiyata yaymayı da önerir. [1]

## Trafo sarımı yapan firmalar arasında seçim yaparken nelere bakılmalı?

Özel trafo üreticisi seçerken bakılacak ilk şey, üreticinin fiyat vermeden önce eksik bilgiyi sorması ve yapılacak işi yazıyla tanımlamasıdır:

- **Teknik soru soruyor mu?** Vishay, en iyi sonuç için müşterinin tasarım mühendisi ile üreticinin mühendisi arasında iyi iletişim gerektiğini yazar. [1]
- **Seri üretimden önce numune öneriyor mu?** Numune, tasarımı seri siparişten önce gerçek devrede doğrulamanın yoludur. [3]
- **Numunedeki testleri belirtebiliyor mu?** Hangi sargılar arasında, hangi gerilimde ve ne kadar süreyle test yapıldığı yazılı olmalıdır. [5]
- **Tasarımı belgeliyor mu?** Değerler toleranslarıyla, nüve biçimi ve malzemesi, çizimler ve test gereksinimleri kayıt altına alınmalıdır. [1]
- **Seride malzemeyi sabit tutuyor mu?** Nüve, tel veya yalıtım bandı değişikliklerinin bildirilip bildirilmediği sorulmalıdır.
- **Belgelerin neyi kapsadığını açıkça söylüyor mu?** Tek bir bileşenin belgesi, tamamlanmış cihazın güvenlik listelemesinin yerini tutmaz. [5]

## Hangi trafo ve bobin türleri genellikle sipariş üzerine üretilir?

Gerilim, güç, sargı ve ölçü kombinasyonu projeye göre değişen parçalar çoğunlukla sipariş üzerine üretilir:

- **SMPS ve flyback trafoları:** Topolojiye, frekansa ve hava aralığına göre tasarlanır; bkz. [flyback trafosu ve hava aralığı](https://www.ferritnuve.com/blog/flyback-trafosu-nuve-hava-araligi) ve [SMPS trafo sarım hesabı](https://www.ferritnuve.com/blog/ferrit-trafo-sarim-hesabi).
- **Sac nüveli 50/60 Hz şebeke trafoları, izolasyon ve akım trafoları:** Gerilimler, güç, akım aralığı ve montaj biçimi uygulamaya göre belirlenir; bkz. [sac nüveli şebeke trafosu](https://www.ferritnuve.com/blog/sac-nuveli-sebeke-trafosu), [izolasyon trafosu](https://www.ferritnuve.com/blog/izolasyon-trafosu-nedir) ve [akım trafosu](https://www.ferritnuve.com/blog/akim-trafosu-nedir).
- **Ortak mod şok bobinleri:** Bkz. [ortak mod şok bobini seçimi](https://www.ferritnuve.com/blog/ortak-mod-sok-bobini-secimi).
- **Toroid ve çubuk nüveli güç indüktörleri, hava nüveli bobinler:** Vishay, nüvesiz “hava nüveli” özel bileşenlerin kablosuz şarj gibi yüksek frekans uygulamalarında kullanıldığını belirtir. [1] Ayrıntılar için [hava nüveli bobin rehberine](https://www.ferritnuve.com/blog/hava-nuveli-bobin-nedir), teklif bilgileri için [özel indüktör teklif rehberine](https://www.ferritnuve.com/blog/ozel-induktor-teklif-rehberi) bakın.

## Artek’te projenize özel transformatör ve bobin üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapmaktadır. Projenize özel olarak SMPS ve yüksek frekans ferrit transformatörleri, sac nüveli 50/60 Hz güç transformatörleri, izolasyon ve akım transformatörleri, ortak mod şok bobinleri, toroid ve çubuk nüveli güç indüktörleri ile hava nüveli bobinler üretilir; otomotiv uygulamaları için AEC-Q200 nitelendirmeli transformatörler de bu kapsamdadır. Çalışılan güç aralığı 1 W ile 10 kVA arasıdır; daha yüksek güçler için talep iletilebilir. Ferrit nüve ve karkas tedariği üretimle aynı çatı altında yürütülür. Teklif en geç 2 gün içinde verilir; adet sınırı yoktur, sipariş adedi işe göre belirlenir ve teslim süresi istenen malzemeye göre teklifte bildirilir. Numuneler ücretlidir; seri üretime numune onayından sonra geçilir. Türkiye'deki ve yurt dışındaki müşterilere; savunma sanayii projeleri, üniversiteler ve robotik gibi büyük Ar-Ge projeleri için üretim yapılır.

Talebinizde şunları belirtin:

- İşin türü: yeni tasarım, çizime göre üretim veya mevcut bir trafonun yenisi; varsa çizim, numune fotoğrafı ve sarım bilgisi.
- Trafo veya bobin tipi ve çalışma frekansı: SMPS veya flyback, 50/60 Hz sac nüveli, izolasyon, akım trafosu ya da şok bobini.
- Önceliğiniz: numune hızı, boyut, verim veya maliyet.
- Numunede ve seride istediğiniz testler: hangi sargılar arasında, hangi gerilimde ve ne kadar süreyle; varsa uyulacak standart veya şartname.
- Numuneyi nasıl onaylayacağınız: hangi devrede, hangi yük ve ortam koşullarında deneyeceğiniz.
- Numune adedi ve öngörülen seri adet.

Aşağıdaki ilgili ürünler bölümündeki EE, ETD, toroid ve çubuk nüveler katalog parçalarıdır, tamamlanmış trafo değildir. Hizmetin kapsamı için [özel üretim sayfasına](https://www.ferritnuve.com/ozel-uretim), gönderilecek teknik bilgilerin tam listesi için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, hazır olduğunuzda [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Özel trafo tasarımını müşteri mi yapmalı, üretici mi?

İkisi de olabilir. Vishay'e göre bazı müşteriler değerleri, nüveyi ve çizimleri eksiksiz verir, bazıları yalnızca giriş ve çıkış gerilimlerini ve akımlarını bilir; taleplerin çoğu ikisinin arasındadır ve üretici eksik kısımlarda tasarım yönlendirmesi yapar. [1] Müşterinin mutlaka bilmesi gereken, trafonun hangi devrede ve hangi koşullarda çalışacağıdır.

### Özel trafo numunesi neden çoğu zaman ücretlidir?

Numune, tek bir müşteri için yapılan tasarım ve hazırlık işini içerir. Vishay'e göre özel bir bileşen için geliştirme, montaj aparatı ve gerekiyorsa nüve kalıbı masrafları oluşur ve bunlar genellikle tek seferlik bedel olarak müşteriye yansıtılır; düşük adetlerde üretimin bir ölçüde el işçiliğiyle yapılması da birim maliyeti artırır. [1]

### Numune onaylandıktan sonra seri üretimde malzeme değiştirilebilir mi?

Değiştirilebilir, ancak müşteriye bildirilmeden yapılmamalıdır. Sargının karkas üzerindeki dağılımı ve yalıtım malzemesinin kalınlık toleransı gibi ayrıntılar bile kaçak endüktans gibi ölçülen değerleri etkileyebildiğinden, nüve malzemesi, tel veya yalıtım bandı değiştiğinde yeni yapının onaylı numuneyle aynı sonucu verdiği yeniden doğrulanmalıdır. [3]

## Teknik kaynaklar

- [1] [Vishay: Özel manyetik bileşenler nedir, ne zaman gerekir?](https://www.vishay.com/docs/48131/_a098_custom_magnetics_what_are_they_and_when_do_you_need_them_ts_ebn_sep16.pdf).
- [2] [Würth Elektronik: Özel transformatör ve manyetik bileşen tasarım hizmeti](https://we-online.com/en/products/components/service/custom-transformers).
- [3] [Bourns (EEPower): Özel manyetik bileşenlerde prototip ve tasarımın iyileştirilmesi](https://eepower.com/technical-articles/optimizing-the-prototyping-and-design-of-custom-magnetics/).
- [4] [Würth Elektronik: Trafo emniyeti ve IEC 61558 standardındaki güncellemeler (sunum)](https://www.we-online.com/files/pdf1/transformer-safety-updates-on-iec-61558-standard.pdf).
- [5] [Coilcraft: Manyetik bileşenlerde hipot testi](https://www.coilcraft.com/getmedia/0a2a7ef0-3fd8-4823-a32e-92df227208b9/Doc1226_Hipot_Testing.pdf).
