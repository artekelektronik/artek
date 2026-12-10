# EMI filtre devresi nasıl çalışır? X ve Y kondansatörü, şok bobini ve boşaltma direnci

EMI filtre devresi, şebeke ile cihaz arasına bağlanan; bobin, kondansatör ve dirençlerden oluşan alçak geçiren bir devredir. 50/60 Hz şebeke akımını geçirir, yüksek frekanslı paraziti ise iki yönde de zayıflatır. X kondansatörü diferansiyel mod parazite, Y kondansatörleri ile ortak mod şok bobini ortak mod parazite karşı çalışır; boşaltma direnci de fiş çekildikten sonra X kondansatöründe kalan yükü boşaltır.

## EMI filtresi nedir, neyi geçirir, neyi durdurur?

TDK'ya göre EMC filtresi neredeyse her zaman alçak geçiren bir devredir: kullanılan frekansı (tipik olarak DC ile 60 Hz arası) genel olarak etkilemeden geçirir, girişim frekanslarını zayıflatır. [1] Günlük adıyla [EMI filtresi](https://www.ferritnuve.com/sozluk#emi-filtresi) çoğunlukla girişim enerjisini yansıtarak çalışır: toprağa bağlı kondansatörler yüksek frekansta kısa devre gibi davranır, seri bobinler yüksek empedans gösterir. [1]

Filtre iki yönde çalışır: Vishay'e göre X ve Y kondansatörleri hem cihazın ürettiği radyo frekanslı gürültüyü cihazda tutar hem de cihazı şebekeden gelen gürültüye karşı korur. [4]

## X kondansatör ile Y kondansatör arasındaki fark nedir?

Fark bağlandıkları yerdedir; bu yer bastırdıkları parazit türünü ve arızanın sonucunu belirler.

- **X kondansatörü:** Faz ile nötr arasına bağlanır; daha çok düşük frekans bölgesindeki simetrik (diferansiyel mod) girişimi zayıflatır. [1] TDK'ya göre arızası elektrik çarpması tehlikesi doğurmaz, ancak kısa devre nedeniyle yangın riski oluşturabilir. [3]
- **Y kondansatörü:** Faz veya nötr ile toprak arasına bağlanır; daha çok yüksek frekans bölgesindeki asimetrik (ortak mod) girişimi zayıflatır. [1] Arızası tehlikeli bir elektrik çarpmasına yol açabileceği için güvenilirliği artırılmış, kapasitesi sınırlı kondansatörlerdir. [3]

## Y kondansatörün değeri neden kaçak akımla sınırlıdır?

Y kondansatörü şebeke frekansında da toprağa akım geçirir; bu, filtrenin [kaçak akımıdır](https://www.ferritnuve.com/sozluk#kacak-akim). TDK'nın iki hatlı filtre için verdiği bağıntıda kaçak akım 2π ile anma frekansının, anma geriliminin ve Y kondansatörü kapasitesinin çarpımıdır. [1] Bu bağıntıdan, 230 V ve 50 Hz'de 4,7 nF'lık bir Y kondansatörü için yaklaşık 0,34 mA çıkar.

Würth Elektronik'e göre kapasite büyüdükçe parazit genellikle daha çok düşer, ancak koruyucu toprağa akan kaçak akım da artar. Koruyucu iletkenli yaygın uygulamalarda pratik sınır 3,5 mA'dır; tıbbi cihazlarda yalnızca birkaç µA'ya izin verilir. [5]

## X1, X2, Y1 ve Y2 sınıfları ne anlama gelir?

TDK'nın aktardığı EN 60384-14 sınıflandırmasında X kondansatörleri, çalışırken karşılaşacakları darbe geriliminin tepe değerine göre ayrılır: X1, 2,5 kV'un üzerinde ve 4 kV'a kadar darbeler içindir; X2, 2,5 kV'a kadar darbeler içindir ve genel amaçlıdır. [3]

Y kondansatörlerinde ölçüt, köprüledikleri yalıtımın türüdür: Y1 çift veya güçlendirilmiş yalıtımı köprüler ve 8 kV darbe gerilimiyle sınanır; Y2 temel veya ek yalıtımı köprüler ve 5 kV ile sınanır. [3]

## Ortak mod şok bobini filtre devresinde ne yapar?

Kaçak akım sınırı Y kondansatörlerini küçük tuttuğu için ortak mod parazite karşı yüksek endüktans gerekir. [2] Ortak mod şok bobininde aynı nüveye eşit sarımlı iki sargı sarılır; çalışma akımının akıları birbirini götürür, ortak mod girişim ise yüksek bir endüktansla karşılaşır. [1][2] Ayrıntı için [ortak mod şok bobini rehberine](https://www.ferritnuve.com/blog/ortak-mod-sok-bobini-secimi) bakın.

Çalışma akımı yalnızca [kaçak endüktansı](https://www.ferritnuve.com/sozluk#kacak-enduktans) görür. TDK bunu anma değerinin yüzde 1'i mertebesinde verir; diferansiyel mod bastırma bu yüzden düşük kalır ve çoğu durumda X kondansatörleri veya toz nüveli bobinlerle birlikte kullanım gerekir. [2] Würth'ün tasarım örneğinde 3,3 mH'lik bobinin 14,6 µH'lik kaçak endüktansı, 2,2 µF'lık bir X2 kondansatörüyle diferansiyel mod kademesini oluşturur. [5] TDK, ayrı diferansiyel mod şok bobinlerini de filtrenin temel elemanları arasında sayar. [1]

## Boşaltma (deşarj) direnci ne işe yarar?

Würth'e göre güvenlik standartları (IEC 60950, 60335, 62368), fişli cihazlarda dokunulabilir gerilimin şebekeden ayrıldıktan sonra bir saniye içinde 60 V'un altına düşmesini ister; bunun için hat iletkenleri arasındaki kapasite bir dirençle boşaltılır. [5] Würth'ün örneğinde 2,1 µF için 240 kΩ seçilir ve bu direnç şebeke gerilimi altında 267 mW harcar. [5]

TDK, kendi filtrelerindeki iç boşaltma dirençlerinin tek başına ilgili bütün standartların gereklerini kural olarak karşılamadığını belirtir. [1] Güvenlik kuralları için [EMI filtre bağlantısı rehberine](https://www.ferritnuve.com/blog/emi-filtre-baglantisi) bakın.

## Tek kademeli ve iki kademeli filtre arasında ne fark vardır?

TDK'ya göre filtre birden çok kademeli kurulduğunda zayıflatma artar ve zayıflatma eğrisi daha dik yükselir. [1] Würth'e göre tek kademeli LC filtre frekansın her on katı için 40 dB, iki kademeli filtre 80 dB ekleme kaybı sağlar. [5] Würth'ün 300 kHz'de anahtarlanan bir flyback kaynağıyla yaptığı ölçümde iki filtre anahtarlama frekansında neredeyse aynı zayıflatmayı vermiş, iki kademeli filtre daha yüksek frekanslarda 30 dB'ye varan farkla daha iyi sonuç almıştır. [5]

## Ekleme kaybı neden 50 Ω'luk sistemde ölçülür?

Ekleme kaybı, filtrenin önündeki ve arkasındaki gerilimlerin oranıdır ve CISPR 17'ye (EN 55017) göre kaynak ve alıcı empedansı 50 Ω olan bir düzende ölçülür. [1] TDK'ya göre veri sayfasındaki eğriler, farklı filtreleri karşılaştırmak için bilgi niteliğindedir. [1]

Gerçek uygulamadaki empedanslar varsayılan değerlerden ayrılır. [1] Yansıtmalı bir filtre etkisini, parazit kaynağına ve etkilenen cihaza olabildiğince büyük empedans uyumsuzluğundan aldığı için bu fark sonucu değiştirir. Kesin değerlendirme ancak çalışan uygulamada parazit gerilimi ölçülerek yapılabilir. [1]

## Bir cihazın filtresi başka cihaza neden aynen taşınmaz?

Würth, filtrenin gereğinden büyük veya küçük boyutlandırılmaması için çoğu durumda cihazın filtresiz referans ölçümünün şart olduğunu yazar. [5] Hesap ile ölçüm arasındaki sapmaların olası nedenleri de cihaza özgüdür: kablo endüktansları, eleman toleransları, ortak mod şok bobininin doyması, baskı devrenin parazitik endüktansı ve yakındaki alanların elemanlara doğrudan bağlaşması. [5] Aday karşılaştırmak için [tek fazlı EMI filtre seçimi rehberine](https://www.ferritnuve.com/blog/tek-fazli-emi-filtre-secimi) bakın.

## Artek’e şebeke filtresi sorarken

Talebinizde şunları belirtin:

- Şebeke gerilimi, frekansı ve en yüksek sürekli akım.
- İzin verilen kaçak akım sınırı.
- Parazitin türü ve sorunlu frekans aralığı; varsa filtresiz ölçüm sonucu.
- Mevcut filtrenin model kodu ve etiket fotoğrafı.
- İstenen adet.

Artek kataloğunda üç şebeke filtresi kaydı bulunur; bunların arasında “6 A EMI Filter” ve “POWER FILTER” vardır. Katalog bu parçaların iç devresini, eleman değerlerini, kaçak akımını ve ekleme kaybı eğrilerini belirtmez; bu bilgiler talep sırasında parçanın kendi verisinden doğrulanmalıdır. Katalogdaki [güç ve EMI filtrelerini inceleyebilir](https://www.ferritnuve.com/products?categories=PEM) veya bilgilerinizle [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### EMI filtresi 50 Hz şebeke akımını etkiler mi?

Büyük ölçüde hayır. Alçak geçiren filtre, kullanılan frekansı genel olarak etkilemeden geçirir. [1] Ortak mod şok bobininde çalışma akımı yalnızca kaçak endüktansı ve genellikle düşük olan omik direnci görür. [2]

### Y kondansatörsüz EMI filtre olur mu?

Evet. Würth Elektronik, hazır şebeke filtrelerinde tıbbi cihazlar gibi kaçak akıma izin verilmeyen uygulamalar için Y kondansatörsüz tipler bulunduğunu belirtir. [5]

### İki kademeli EMI filtre her zaman daha mı iyidir?

Her frekansta değil. Würth'ün ölçümünde iki filtre 300 kHz'lik anahtarlama frekansında neredeyse aynı zayıflatmayı vermiş, fark daha yüksek frekanslarda görülmüştür. [5]

## Teknik kaynaklar

- [1] [TDK Electronics: EMC filtreleri, genel teknik bilgiler](https://www.tdk-electronics.tdk.com/download/528632/7f30b0110a521bb506ace36f0c56af5c/pdf-technical-information.pdf).
- [2] [TDK (EPCOS): Akım kompanzasyonlu halka nüveli bobinler, genel bilgiler](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
- [3] [TDK (EPCOS): EMI bastırma kondansatörleri, genel bilgiler ve standartlar](https://www.tdk-electronics.tdk.com/download/187708/73cd72e2e0c87913fbca16a2c9b597bb/pdf-emigeneralstandard.pdf).
- [4] [Vishay: Güvenlik kondansatörleri, film, seramik disk ve MLCC teknolojileri (belge 45023)](https://www.vishay.com/docs/45023/vishaysafetycapacitors.pdf).
- [5] [Würth Elektronik: ANP015, tek fazlı şebeke filtresi tasarımı](https://www.we-online.com/files/pdf1/anp015_en.pdf).
