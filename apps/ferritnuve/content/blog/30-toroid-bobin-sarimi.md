# Toroid bobin nedir, nasıl sarılır? Sarım sayısı, tel ve yerleşim kontrol listesi

Toroid bobin, halka biçimli bir nüvenin iç deliğinden tel geçirilerek sarılan bobindir. Manyetik yol kapalı bir halka olduğu ve sargı bütün çevreye yayılabildiği için alan büyük ölçüde nüvenin içinde kalır, çevreye saçılan akı düşük olur. Telin delikten her geçişi bir sarım sayılır; kullanılabilecek tel kalınlığını ve sarım sayısını da bu iç delik sınırlar.

## Toroid bobin nedir, toroid nüve neden kullanılır?

Toroid bobin, halka biçimli bir nüve olan [toroid nüve](https://www.ferritnuve.com/sozluk#toroid-nuve) üzerine sarılır. Texas Instruments'a (TI) göre sargıları bütün nüveye düzgün dağıtılmış toz metal toroidler her bobin ve flyback trafosu uygulamasında kullanılabilir; saçılan manyetik akı ve EMI yayılımı çok düşüktür. [1]

Nedeni, sargı ile hava aralığının örtüşmesidir: TI, saçılan akıyı azaltmak için sargı dağılımının aralığın dağılımına uyması gerektiğini belirtir; toz nüvede ise aralık nüvenin tamamına dağılmıştır. [1] Kesilerek aralık açılmış ferrit toroidde bu uyum kurulamaz; TI bunu büyük saçılan alan ve yayılan EMI nedeniyle çok kötü bir seçim sayar. [1]

Nüve seçimi için [ferrit toroid nüve seçimi](https://www.ferritnuve.com/blog/ferrit-toroid-nuve-secimi) ile [ferrit ve demir tozu toroid](https://www.ferritnuve.com/blog/ferrit-demir-tozu-toroid) rehberlerine bakın.

## Toroid bobin sarımında sarım sayısı nasıl sayılır?

KEMET'in halka nüveler için kuralı açıktır: sarım, telin nüvenin iç deliğinden geçiş sayısıyla sayılır; nüvenin dışında kalan sarımlar sayılmaz. [2] Delikten bir kez düz geçen tel bu yüzden bir sarımdır. [2]

Toroid bobin hesabı bu sayıya dayanır: endüktans L = N² × AL bağıntısıyla, yani sarım sayısının karesiyle büyür. [1] Birimler, tolerans ve örnek hesap [AL değeriyle sarım sayısı hesabı](https://www.ferritnuve.com/blog/al-degeri-sarim-sayisi-hesabi) rehberindedir. Toroid trafo sarım hesabında da sarımlar her sargı için aynı kuralla sayılır.

## Tek katlı ve çok katlı sarım arasındaki fark nedir?

Magnetics'e göre tek katlı sarımda sarım sayısı, nüvenin iç çevresinin tel çapına bölümüyle sınırlıdır. Üstünlükleri düşük sargı kapasitesi, tekrarlanabilir parazitikler, iyi soğuma ve düşük maliyet; sakıncaları daha düşük güç kapasitesi ve daha yüksek kaçak akıdır. [3]

Micrometals'in kendi T68 boyutu için verdiği tablolarda AWG 20 tel tek katta 27, tam sargıda 60 sarım sığar; AWG 14 telde bu sayılar 12 ve 16'dır. [4] Bu sayılar yalnızca o üreticinin o boyutuna aittir.

## İç delik ne kadar doldurulabilir, tel kalınlığını ne sınırlar?

Magnetics, sarım faktörünü (doluluk oranı) toplam iletken kesitinin nüve penceresinin alanına oranı olarak tanımlar. Toroidlerde bu oran %20 ile %60 arasında değişir, tipik değer %35–40'tır; %30–45 arasındaki “tam sargı”, pencereyi kullanmak ile üretim maliyeti arasında makul bir dengedir. [3] %65'e kadar doluluk mümkündür, ancak kalan delik sarım mekiğinin geçemeyeceği kadar küçüldüğünde her bobini elle tamamlamak gibi pahalı önlemler gerekir. [3]

Micrometals de tam sargı tablosunu, iç çapın %45'inin boş kalması koşuluna göre verir. [4] Bu orandan, delik alanının yaklaşık beşte birinin (0,45² ≈ 0,20) açık kaldığı sonucu çıkar. Tel kalınlaştıkça sığan sarım sayısı hızla düşer.

## Sargı bütün çevreye mi yayılmalı, bir bölgeye mi toplanmalı?

TI'ye göre toroidde sargılar bütün nüveye düzgün dağıtılmalıdır. [1] Micrometals, toroidlerini kaçak etkilerini en aza indirmek için eşit aralıklı, tam tek katlı bir sargıyla test ettiğini; az sayıda ve eşit dağıtılmamış sarımla ölçülen demir tozu nüvelerin beklenenden yüksek endüktans gösterdiğini belirtir. [4]

Aynı sarım sayılı iki numune farklı ölçülüyorsa önce yerleşime bakın.

## Nüve kenarı, kaplama ve tel gerginliği neden önemlidir?

TDK'ya göre kaplama kenarları korur ve yalıtım sağlar. Büyük toroidlerde kullanılan kalın teller sarım sırasında yüksek mekanik zorlanma görür; bu, tel yalıtımına ve nüve kaplamasına zarar vererek delinme gerilimini düşürebilir. TDK bu nedenle toroidlerinin kenarlarına pah kırar. [5]

Aynı belge, yüksek sarım kuvvetlerinin özellikle yüksek geçirgenlikli malzemelerde başlangıç geçirgenliğini düşürebileceğini belirtir. [5] Teli gereğinden sıkı çekmek bu yüzden hem yalıtımı hem endüktansı etkileyebilir.

## Ortak mod şok bobininde ve kuplajlı bobinde iki sargı nasıl yerleştirilir?

Würth Elektronik iki yerleşimi ayırır. Bifilar sarımda iki tel yan yana, birlikte sarılır; manyetik kuplaj çok iyidir, ancak tellerin yakınlığı sargılar arası kapasiteyi artırır. Bölmeli sarımda sargılar nüvenin ayrı bölgelerine, aralarında boşluk bırakılarak yerleştirilir; kapasite düşer, kuplaj azaldığı için bir miktar [kaçak endüktans](https://www.ferritnuve.com/sozluk#kacak-enduktans) oluşur ve parça çoğunlukla büyür. [6]

Sıkı kuplaj gereken yerde birlikte sarım, kaçak endüktanstan diferansiyel mod filtresi olarak yararlanılmak istenen [ortak mod şok bobininde](https://www.ferritnuve.com/blog/ortak-mod-sok-bobini-secimi) bölmeli sarım öne çıkar. [6]

## Sarımdan sonra ne ölçülür?

- **Endüktans, belirtilen frekansta:** Micrometals AL değerlerini 10 kHz'de ve 1 mT tepe akı yoğunluğunda verir; başka koşullardaki ölçüm farklı sonuç üretir. [4] Ölçüm frekansını sonuçla birlikte yazın.
- **DC direnç:** Magnetics'e göre tek katlı sargıda nominal [DC direnç](https://www.ferritnuve.com/sozluk#dc-direnc-dcr), ortalama sarım uzunluğundan (MLT) hesaplanır. [3] Micrometals'in T68 tablosundaki değerlerle (sarım başına 2,43 cm, AWG 20 için 0,333 mΩ/cm) 27 sarım yaklaşık 22 mΩ eder. [4]
- **Kaçak endüktans (iki sargılı parçada):** Würth'ün yönteminde bir sargı kısa devre edilir ve diğer sargının empedansı ölçülür. [6]

## Artek’e toroid bobin için nüve sorarken

Talebinizde şunları belirtin:

- Nüvenin dış çapı, iç çapı, yüksekliği ve malzeme işareti.
- Hedef endüktans, ölçüm frekansı ve tolerans.
- Tepe ve etkin akım, varsa DC bileşen.
- Sargı sayısı, sarım sayıları ve düşünülen tel çapı.
- Yalıtım gereksinimi ve istenen adet.

Artek kataloğunda ferrit toroidler (örneğin T 25 / 15 / 10 - CF199) ve demir tozu toroidler (örneğin T 106 - 26) bulunur. Katalog sarılmış bobin değil, sarımsız nüve listeler ve AL değeri belirtmez; başka bir üreticinin sarım tablosu bu parçalara uygulanmamalıdır. Katalogdaki [ferrit nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit) veya bu bilgilerle [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Telin toroid nüveden bir kez düz geçmesi sarım sayılır mı?

Evet. KEMET'in halka nüveler için verdiği kurala göre sarım, telin iç delikten geçiş sayısıdır; tek geçiş bir sarımdır. [2]

### Toroid bobin her zaman tek kat mı sarılmalıdır?

Hayır. Magnetics'e göre tek kat düşük sargı kapasitesi ve iyi soğuma sağlar, ancak güç kapasitesini düşürür; %30–45 doluluktaki tam sargı normalde makul bir dengedir. [3]

### Sarımlar toroidin bir tarafına toplanırsa ne olur?

Saçılan akı artar ve endüktans beklenenden yüksek ölçülebilir: TI sargıların bütün nüveye düzgün dağıtılmasını ister, Micrometals de eşit dağıtılmamış az sarımın yüksek endüktans okuttuğunu belirtir. [1][4]

## Teknik kaynaklar

- [1] [Texas Instruments: Bobin ve flyback transformatörü tasarımı](https://www.ti.com/lit/ml/slup127/slup127.pdf).
- [2] [KEMET: ESD-R halka (toroid) EMI nüveleri veri sayfası](https://yageogroup.com/content/datasheet/asset/file/KEM_E5001_ESD-R).
- [3] [Magnetics: Toz nüve hesapları tasarım rehberi](https://www.mag-inc.com/design/design-guides/powder-core-calculations).
- [4] [Micrometals: 2023 ürün kataloğu](https://s3.amazonaws.com/micrometals-production/filer_public/f4/da/f4da63c8-44fc-4d87-a290-bf3f5c8ae2de/micrometals_2023_catalog-final_122123.pdf).
- [5] [TDK: Toroidler (halka nüveler), genel bilgiler](https://www.tdk-electronics.tdk.com/download/531586/73928c3d18a19eefb58bf397e6c83a42/pdf-toroids-general-information.pdf).
- [6] [Würth Elektronik: ANP146, WE-CMDC ortak mod bobinleri uygulama notu](https://www.we-online.com/components/media/o868432v410%20ANP146a_WE-CMDC_EN.pdf).
