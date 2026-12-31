# İletilen ve yayılan emisyon nedir? EMC testinde frekans aralıkları ve ferritin yeri

İletilen emisyon, bir cihazın ürettiği yüksek frekanslı gürültünün şebeke veya sinyal kabloları üzerinden dışarı çıkan kısmıdır; yayılan emisyon ise aynı gürültünün kablolardan ve devre kartından elektromanyetik dalga olarak boşluğa yayılan kısmıdır. EMC testinde iletilen emisyon genellikle 150 kHz–30 MHz aralığında hat üzerindeki gerilim olarak, yayılan emisyon ise 30 MHz–1 GHz ve üzerinde belirli bir mesafedeki alan şiddeti olarak ölçülür. Ferrit elemanlar iki bölgede de kullanılır; hangisinin işe yarayacağı gürültünün hangi yoldan çıktığına bağlıdır.

## Gürültü neden iki ayrı yoldan çıkar?

TDK'ya göre bir girişim kaynağının yaydığı elektromanyetik enerji iletilerek veya ışıyarak yayılır; düşük frekanslarda girişimin yalnızca iletken yapılar boyunca, megahertz bölgesinde ise giderek elektrik ve manyetik alanlar ile elektromanyetik ışıma yoluyla yayıldığı kabul edilebilir. [3] Murata aynı olguyu akım tarafından açıklar: bir iletkenden alternatif akım geçtiğinde radyo dalgası yayılır ve frekans yükseldikçe yayılma kolaylaşır; kare dalga harmonikleri ve anahtarlama gürültüsü bu yüzden düzenlemelerin konusudur. [5]

Anahtarlamalı güç kaynağında kaynak bellidir. Texas Instruments'a göre güç anahtarlarının açılıp kapanması süreksiz akımlar üretir; bu akımlar buck dönüştürücünün girişinde, boost dönüştürücünün çıkışında, flyback ve buck-boost topolojilerinde iki uçta da bulunur ve giriş kondansatöründe oluşturdukları gerilim dalgalanması iletkenler üzerinden kaynağa taşınır. [6] Kavramların tanımı için [EMI, EMC ve RFI rehberine](https://www.ferritnuve.com/blog/emi-emc-rfi-nedir) bakın; bu yazı ölçümün kendisini ve ferritin hangi bölgede devreye girdiğini anlatır.

## İletilen emisyon nasıl ölçülür?

İletilen emisyon ölçümünde cihaz şebekeye doğrudan değil, bir hat empedansı dengeleme devresi (LISN) üzerinden bağlanır. TDK'ya göre LISN her iletken ile referans potansiyeli arasındaki empedansı "V biçiminde" tanımlar; girişim gerilimi bu devreden ayrıştırılıp CISPR 16-1-1'e uygun bir ölçüm alıcısıyla ölçülür. Sınır değerler çoğunlukla 150 kHz–30 MHz aralığı için verilir; bazı ürünlerde ve müşteri şartnamelerinde 9 kHz–150 kHz aralığı da kapsanır. [3]

Texas Instruments'a göre CISPR tabanlı test standartlarının hemen hepsi iletilen emisyon sınırını 30 MHz'e kadar tanımlar; istisna otomotiv standardı CISPR 25'tir, orada üst sınır 108 MHz'e uzanır ve ölçüm AM, FM ve mobil hizmet bantlarına dağılmış belirli frekans bantlarında yapılır. Aydınlatma cihazları için CISPR 15'te alt sınır bazı cihazlarda 9 kHz'e iner. Kuzey Amerika'da FCC Part 15 Bölüm 15.107, eşdeğer sınırları 50 µH/50 Ω V tipi LISN ile ölçer. [1]

## Tepe, yarı tepe ve ortalama: aynı gürültü için üç sayı

Ölçüm alıcısı aynı frekanstaki gürültüyü üç dedektörle değerlendirir. TDK'nın tanımıyla tepe değeri (PK) her frekansta ölçülen en yüksek değerdir; yarı tepe (QP) alıcıdaki ara frekans geriliminin zarfından ağırlıklandırılmış bir tepe değeri verir; ortalama (AV) ise aynı zarfın aritmetik ortalamasıdır. Pratikte önce tepe dedektörüyle hızlı tarama yapılır, sınıra yakın noktalar yarı tepe dedektörüyle yeniden ölçülür. [3]

Sınır çizgileri de bu dedektörlere göre ayrılır. Texas Instruments'a göre EN 55032 (eski EN 55022) iletilen emisyon sınırlarını 150 kHz–30 MHz aralığında yarı tepe ve ortalama dedektörler için ayrı ayrı verir ve ikisi birden sağlanmalıdır; evde kullanılması öngörülen cihazlar daha sıkı B sınıfına, diğerleri A sınıfına tabidir. [1]

## Yayılan emisyon nasıl ölçülür?

TDK'ya göre en sık kullanılan yöntem, uygulamaya göre 10 m veya 3 m mesafede, 30 MHz'den 1 GHz'e veya daha yukarısına kadar girişim alan şiddetini ölçmektir; ölçüm CISPR 16-1-4'e göre tam veya yarı yansımasız odada yapılır ve alanın yatay ile dikey bileşenleri ayrı ayrı ölçülür. [3]

Texas Instruments düzeneği ayrıntılandırır: FCC Part 15 ve CISPR 32 ölçümünde cihaz yalıtkan bir döner tablaya konur ve alıcı antenden 3 m uzağa yerleştirilir. Önce geniş bantlı bir bilog antenle 30 MHz–1 GHz arasında tepe dedektörlü ön tarama yapılır, ardından sorunlu frekanslar yarı tepe dedektörüyle resmi olarak ölçülür; anten 1 m ile 4 m arasında yükseltilip cihaz 360 derece döndürülerek en yüksek okuma aranır. [2]

Üst frekans cihazın içindeki en yüksek frekansa bağlıdır: Texas Instruments'ın aktardığı tabloya göre en yüksek iç frekansı 1,705–108 MHz arasında olan bir cihaz 1 GHz'e, 108–500 MHz arasında olan 2 GHz'e, 500 MHz–1 GHz arasında olan 5 GHz'e kadar ölçülür. Aynı belgeye göre B sınıfı sınırları aynı mesafede A sınıfından genellikle 6–10 dB daha sıkıdır. [2]

## Hangi frekansta hangi mod baskındır?

TDK'ya göre iletilen girişim birkaç yüz kilohertze kadar ağırlıkla [diferansiyel mod](https://www.ferritnuve.com/sozluk#diferansiyel-mod), daha yüksek frekanslarda ise [ortak mod](https://www.ferritnuve.com/sozluk#ortak-mod) karakterlidir; çünkü iletkenler arasındaki parazitik kapasite ve endüktansın etkisi frekansla artar. TDK'nın özet tablosunda diferansiyel mod için tipik aralık 1 MHz altı, ortak mod için 1 MHz üstü, ışıyan alan şiddeti için 30 MHz üstüdür. [3] İki modun tanımı ve ölçümde nasıl ayrıldığı [ortak mod ve diferansiyel mod gürültü rehberinde](https://www.ferritnuve.com/blog/ortak-mod-diferansiyel-mod-gurultu) anlatılır.

## Ferritin yeri: filtrede şok bobini, kabloda ferrit halka

TDK'ya göre [EMC filtreleri](https://www.ferritnuve.com/sozluk#emi-filtresi) ağırlıkla iletilen girişim bölgesinde etki eder; ışıyan girişim de uygun devrelerle etkilenir, ancak 30 MHz üzeri için TDK'nın önerdiği önlemler ekranlama ve geniş yüzeyli iyi topraklamadır. Aynı tabloya göre diferansiyel mod için X kondansatörleri ve seri şok bobinleri, ortak mod için Y kondansatörleri ve akım dengelemeli şok bobinleri kullanılır. [3] Filtrenin içindeki elemanlar [EMI filtre devresi rehberinde](https://www.ferritnuve.com/blog/emi-filtre-devresi), ferrit nüveli şok bobini seçimi ise [ortak mod şok bobini seçimi rehberinde](https://www.ferritnuve.com/blog/ortak-mod-sok-bobini-secimi) ele alınır.

Yayılan emisyon bölgesinde ferritin biçimi değişir. Murata'ya göre kabloya geçirilen ferrit nüve, iletkenle birlikte bir bobin oluşturur ve empedansı frekansla artan bir alçak geçiren filtre gibi davranır; parazit bastırma için seçilen malzemelerde direnç bileşeni çok büyüdüğünden gürültü enerjisinin önemli bölümü manyetik kayıp olarak tüketilir. Bir kablonun bütün telleri aynı nüveden geçirildiğinde eleman ortak mod şok bobini işlevi görür; bu yüzden ferrit nüveler çoğunlukla arayüz ve güç kablolarında kullanılır. Yüksek frekans özellikleri daha iyi olduğundan gürültü bastırmada genellikle NiZn ferrit tercih edilir. [4]

Murata iki pratik ayrıntı ekler: kabloyu nüveden birden fazla kez geçirmek endüktansı artırır ama sarımlar arasındaki kaçak kapasite yüksek frekans başarımını düşürür, bu yüzden düşük frekans hedefinde sarım artırılır, yüksek frekans hedefinde azaltılır; ölçüde ise mümkün olan en küçük iç çap ve en geniş kesit seçilir. Ferrit nüvenin asıl üstünlüğü, son testte sınır aşıldığında kartı değiştirmeden uygulanabilmesidir. [4] Parça ölçüsü için [klipsli ferrit ölçü seçimi](https://www.ferritnuve.com/blog/klipsli-ferrit-olcu-secimi) ve [kablo ferriti seçimi](https://www.ferritnuve.com/blog/kablo-ferriti-secimi) rehberlerine bakın.

Texas Instruments iki bölgenin birbirinden kopuk olmadığını da belirtir: 30 MHz üzerindeki iletilen diferansiyel mod gürültüsünü denetim altında tutmanın, ayrı test edilen yayılan emisyon şartlarını karşılamaya yardımcı olduğu gözlenmiştir. [6]

## Artek’e ölçüm sonucuyla gelirken

Bir EMC ön ölçümünde sınır aşımı varsa talebinizde şu bilgileri paylaşın:

- Hangi ölçümde aşıldığı: iletilen (LISN) mi, yayılan (anten) mi.
- Aşımın görüldüğü frekans ve sınırın kaç dB üzerinde olduğu; varsa ölçüm grafiği.
- Filtre için: şebeke gerilimi, hat akımı ve faz sayısı.
- Kablo ferriti için: kablo dış çapı veya yassı kablo genişliği ve kabloya kaç tur sarılabileceği.

Artek kataloğunda tek fazlı güç/EMI filtreleri, 6mm ile 14.5mm arasındaki yuvarlak kablo ferritleri ve yassı kablo ferritleri bulunur; ölçüm sonucuna göre hangi grubun deneneceğini teknik ekibimiz önerir. Katalogdaki [güç ve EMI filtrelerini inceleyebilir](https://www.ferritnuve.com/products?categories=PEM) veya [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### İletilen emisyon ile yayılan emisyon arasındaki fark nedir?

İletilen emisyon, cihazın ürettiği gürültünün şebeke ve sinyal kabloları üzerinden gerilim ve akım olarak dışarı çıkmasıdır; yayılan emisyon ise aynı gürültünün kablolardan ve devre kartından elektromanyetik dalga olarak boşluğa yayılmasıdır. İlki LISN ile hat üzerinde, ikincisi antenle belirli bir mesafede ölçülür.

### EMC testinde iletilen emisyon hangi frekans aralığında ölçülür?

Çoğu CISPR tabanlı standart iletilen emisyonu 150 kHz ile 30 MHz arasında ölçer. Bazı ürün gruplarında ve müşteri şartnamelerinde alt sınır 9 kHz'e iner, otomotiv standardı CISPR 25'te ise üst sınır 108 MHz'e kadar uzanır. Yayılan emisyon ölçümü genellikle 30 MHz'den başlar.

### Kablo ferriti iletilen emisyon testinde de işe yarar mı?

Sınırlı ölçüde. Kabloya takılan ferrit, bütün iletkenleri birlikte sardığı için ortak mod akımına karşı çalışır ve empedansı megahertz bölgesinde yükselir; iletilen ölçüm aralığının üst kısmındaki ortak mod aşımlarına katkı sağlayabilir. Birkaç yüz kilohertzdeki diferansiyel mod aşımları ise X kondansatörü ve seri şok bobini ister.

## Teknik kaynaklar

- [1] [Texas Instruments: Güç kaynakları için iletilen EMI şartnamelerine genel bakış (SLYY136)](https://www.ti.com/lit/wp/slyy136/slyy136.pdf).
- [2] [Texas Instruments: Güç kaynakları için yayılan EMI şartnamelerine genel bakış (SLYY142)](https://www.ti.com/lit/wp/slyy142/slyy142.pdf).
- [3] [TDK Electronics: EMC filtreleri, genel teknik bilgiler](https://www.tdk-electronics.tdk.com/download/528632/7f30b0110a521bb506ace36f0c56af5c/pdf-technical-information.pdf).
- [4] [Murata: Gürültü önlemlerinin temelleri, 8. ders — ferrit nüveler](https://article.murata.com/en-us/article/basics-of-noise-countermeasures-lesson-8).
- [5] [Murata: Gürültü önlemlerinin temelleri, 2. ders — gürültü nasıl önlenir](https://article.murata.com/en-us/article/basics-of-noise-countermeasures-lesson-2).
- [6] [Texas Instruments: AN-2162 — DC-DC dönüştürücülerde iletilen EMI (SNVA489C)](https://www.ti.com/lit/an/snva489c/snva489c.pdf).
