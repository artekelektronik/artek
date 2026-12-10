# Ferrit nüveli trafo karkası nedir, nasıl seçilir? Pin, sarım alanı ve yalıtım

Trafo karkası, ferrit nüveli bir trafoda sargıların üzerine sarıldığı, nüvenin orta bacağının içinden geçtiği ve pinleriyle sargı uçlarını baskı devreye bağlayan plastik parçadır. Her karkas tek bir nüve biçimi ve ölçüsü için yapılır; yatay veya dikey montajı, pin düzeni, sarım alanı ve malzeme sınıfı veri sayfasında ayrı ayrı verilir. Şebeke yalıtımlı trafolarda yalıtım mesafeleri de bu sarım alanının içinden karşılanır.

## Karkasın parçaları nelerdir?

TDK'nın ETD 39/20/13 belgesindeki [karkas](https://www.ferritnuve.com/sozluk#karkas) (coil former) dört parçadan oluşur: orta bacağın geçtiği delikli gövde borusu, sargıyı iki yandan sınırlayan flanşlar, bunların arasındaki sarım alanı ve alttaki pin sıraları. [1] TDK'ya göre aşırı sarım kuvveti flanşları kırabilir veya boruyu nüve takılamayacak kadar sıkıştırabilir. [1]

## Karkas neden tek bir nüve ölçüsüne aittir?

Çünkü ölçüleri nüveninkilere göre verilir. Bir [ETD nüve](https://www.ferritnuve.com/sozluk#etd-nuve) örneği: TDK'nın ETD 39/20/13 çiziminde orta bacak çapı en çok 12,8 mm, bir yarımın pencere derinliği en az 14,2 mm'dir; aynı belgedeki karkasın deliği en az 13,1 mm, boyu en çok 28,4 mm'dir. [1] İki yarımın penceresi 2 × 14,2 = 28,4 mm ettiğinden karkas bu pencereye tam sığacak biçimde ölçülendirilmiştir. Flanşlar arasındaki sarım genişliği en az 25,7 mm'dir [1]; pencere boyunun yaklaşık 2,7 mm'si flanşlara gider. Bu ölçüler TDK'nın kendi nüve ve karkasına aittir; başka bir üreticinin aynı adlı nüvesi için o üreticinin çizimine bakılır. Nüve ile karkasın birlikte seçimini [SMPS trafosunda nüve ve karkas seçimi rehberi](https://www.ferritnuve.com/blog/smps-trafosu-nuve-karkas-secimi) anlatır.

## Yatay karkas ile dikey karkas arasındaki fark nedir?

Fark, nüvenin manyetik ekseninin karta göre yönüdür. TDK, E 25/13/7 (EF 25) karkasını manyetik ekseni yatay ve dikey olan iki sürümde verir; ikisi de 10 pinlidir ve sarım kesiti aynıdır: 61 mm². [2]

Değişen, kart üzerindeki yerleşimdir: çizimlerde pin sıraları arası yatay sürümde 20,32 mm, dikey sürümde 12,7 mm; karkas yüksekliği yatayda en çok 17,8 mm, dikeyde en çok 26 mm'dir. [2] Dikey karkas kartta daha az yer kaplar, buna karşılık daha yüksektir.

## Pin sayısı ve pin aralığı baskı devreyle nasıl eşleşir?

Karkasın pin düzeni, kartın delik düzenidir. TDK'nın ETD 39/20/13 karkasında 16 pin sekizerli iki sıradadır: pin aralığı 5,08 mm, sıralar arası 30,48 mm, pinler 0,8 mm kare kesitli, önerilen delik 1,6 mm'dir. [1] TDK bu düzeni kart delme için öneri olarak verir ve delme konum toleransının delik çapı büyütülerek karşılanmasını ister. [1]

## Sarım alanına ne kadar tel sığar?

TDK, en çok sarım sayısını N = AN × fCu / Atel bağıntısıyla verir: AN karkasın sarım kesitidir (ETD 39/20/13 karkasında 178 mm²), fCu bakır doluluk katsayısıdır ve 0,05 mm tel için yaklaşık 0,55'tir. [1][3]

Karkas, nüve penceresinin bir bölümünü kendisi kullanır. Texas Instruments'ın ETD34 örneğinde pencere alanı, karkas ve kaçak mesafesi payı düşülünce 1,89 cm²'den 1,23 cm²'ye, genişlik 2,36 cm'den 1,5 cm'ye iner. [4] Litz telinde bakır alanı daha da azalır [4]; ayrıntı [deri etkisi ve litz teli rehberindedir](https://www.ferritnuve.com/blog/deri-etkisi-litz-teli).

## Şebeke yalıtımlı trafoda karkas nasıl değişir?

Würth Elektronik'e göre yalıtma aralığı (clearance) havadan, yüzeysel kaçak mesafesi (creepage) malzeme yüzeyi boyunca ölçülür; kaçak mesafesini çalışma gerilimi, kirlilik derecesi, yalıtım türü (temel, ek, güçlendirilmiş) ve malzeme grubu (CTI) belirler. [5] Aynı kaynak, sekonder pinleri ile primer sargı arasındaki mesafeyi artırmak için uzatılmış raylı karkası ve kenar (margin) bandını, ayrıca iki bölmeli karkası ve sekonderde üç kat izoleli teli gösterir. [5]

Fark karkas verisinde görülür: TDK'nın E 25/13/7 için verdiği şebeke yalıtımlı SMPS trafosu karkasında sarım kesiti 56,9 mm², ortalama sarım uzunluğu 69,2 mm, pin sayısı 9'dur; aynı nüvenin diğer karkaslarında bu değerler 61 mm², 50 mm ve 10'dur. [2]

## Karkas malzemesi ve sıcaklık sınıfı nasıl okunur?

TDK, ETD 39/20/13 karkasının malzemesini cam elyaf takviyeli politereftalat, yanmazlık sınıfını UL 94 V-0 olarak verir. IEC 60085'e göre yalıtım sınıfı sipariş koduna bağlıdır: bir sürüm F sınıfıdır (en yüksek çalışma sıcaklığı 155 °C), diğeri H sınıfıdır (180 °C). [1] Bu değerler yalnızca o karkasa aittir; başka karkas için kendi veri sayfasına bakılır.

## Nüve yarımları karkasa nasıl sabitlenir?

TDK, ETD 39/20/13 için 0,4 mm paslanmaz yay çeliğinden bir tutucu (yoke) listeler; bir takım için iki adet gerekir. [1] Ferroxcube, aynı ETD39 ölçüsü için tutucuyu klips (clip) adıyla listeler. [6]

TDK, montajda nüvelerin karkasa ait tutucularla sıkıştırılmasını önerir; yapıştırma kullanılırsa orta bacak yüzeyi yapıştırıcısız bırakılır. [3]

## Artek’e karkas sorarken

Talebinizde şunları belirtin:

- Nüve biçimi ve tam ölçüsü.
- Yatay veya dikey montaj, izin verilen yükseklik.
- Pin sayısı, pin aralığı ve sıralar arası mesafe; varsa kart delik çizimi.
- Bölme sayısı, gereken sarım alanı ve tel türü.
- Uygulanan standart ve yalıtım yapısı (kenar bandı, üç kat izoleli tel).
- Sıcaklık sınıfı, klips veya tutucu ihtiyacı, adet.

Artek kataloğunda EE, ETD ve UU ferrit nüveler bulunur (örneğin ETD 39 / 20 / 13- CF139 ve EE 42 / 21 / 15 - CF139); karkas ise katalogda listelenmez. Katalog bu nüvelere uyan karkasın pin düzenini, sarım alanını veya malzeme sınıfını belirtmez; karkası nüveyle birlikte, aynı talepte sorun. Katalogdaki [ferrit nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit) veya bu listeyle [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact). Sarılı parça gerekiyorsa [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakın.

## Sık sorulan sorular

### Ferrit nüve karkası hangi malzemeden yapılır?

TDK, ETD 39/20/13 ve E 25/13/7 karkaslarını cam elyaf takviyeli politereftalattan, UL 94 V-0 sınıfında ve F (155 °C) veya H (180 °C) yalıtım sınıfında verir. [1][2]

### Karkasta pin aralığı standart mıdır?

Karkas çizimindeki delik düzeni esas alınır. TDK'nın ETD 39/20/13 ve E 25/13/7 karkaslarında pin aralığı 5,08 mm'dir, ancak sıralar arası mesafe karkasa ve yatay ya da dikey sürüme göre değişir. [1][2]

### Üç kat izoleli tel kullanılırsa kenar bandı gerekir mi?

Texas Instruments'a göre üç kat izoleli tel yalıtım kalınlığı şartını karşılar ve kaçak mesafesi gereksinimini kaldırır. [4] Hangi yapının kabul edildiğini cihaza uygulanan standart belirler; Würth Elektronik, kenar bandı ile üç kat izoleli teli aynı yapıda birlikte de gösterir. [5]

## Teknik kaynaklar

- [1] [TDK: ETD 39/20/13 nüve ve aksesuar verileri](https://www.tdk-electronics.tdk.com/inf/80/db/fer/etd_39_20_13.pdf).
- [2] [TDK: E 25/13/7 (EF 25) nüve ve aksesuar verileri](https://www.tdk-electronics.tdk.com/inf/80/db/fer/e_25_13_7.pdf).
- [3] [TDK: Ferritler ve aksesuarlar, işleme notları](https://www.tdk-electronics.tdk.com/download/531538/d5537837a7b4f3cd2fc2e7da8e093820/pdf-processingnotes.pdf).
- [4] [Texas Instruments: Güç transformatörü tasarımı (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [5] [Würth Elektronik: Trafo emniyeti ve IEC 61558 standardındaki güncellemeler](https://www.we-online.com/files/pdf1/transformer-safety-updates-on-iec-61558-standard.pdf).
- [6] [Ferroxcube: ETD39/20/13 nüve verileri](https://www.ferroxcube.com/upload/media/product/file/Pr_ds/ETD39_20_13.pdf).
