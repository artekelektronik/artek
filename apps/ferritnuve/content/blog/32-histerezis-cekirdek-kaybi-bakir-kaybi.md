# Histerezis eğrisi nedir? Çekirdek kaybı ve bakır kaybı nasıl oluşur?

Histerezis eğrisi, manyetik bir nüvede akı yoğunluğunun (B) alan şiddetine (H) göre çizildiği kapalı eğridir; alan artarken ve azalırken farklı yollar izlenir ve eğrinin içinde kalan alan, her çevrimde nüvede ısıya dönüşen enerjiyi gösterir. Çekirdek kaybı (nüve kaybı, demir kaybı) bu histerezis kaybı ile girdap akımı ve artık kayıpların toplamıdır; bakır kaybı ise sargı direncinden geçen akımın I²R ısısıdır. Bir trafonun veya bobinin sıcaklık artışını bu iki kaybın toplamı belirler.

## Histerezis eğrisi (B-H eğrisi) neyi gösterir?

TDK'ya göre manyetik bir malzemede B, H'ye göre ölçüldüğünde önce ilk mıknatıslanma eğrisi elde edilir; doymadan sonra H azaltılırsa B bambaşka bir yol izler ve [histerezis](https://www.ferritnuve.com/sozluk#histerezis) eğrisi ortaya çıkar. [1] Eğride üç nokta okunur:

- **Doyma akı yoğunluğu (BS):** belirli bir sıcaklıkta ulaşılabilen en yüksek akı yoğunluğu. [1]
- **Kalıcı akı yoğunluğu (BR, remanans):** alan sıfıra indirildiğinde malzemede kalan akı yoğunluğu. [1]
- **Koersif alan şiddeti (HC):** akı yoğunluğunu yeniden sıfıra indirmek için gereken ters alan. [1]

Doymayı [nüve doyması ve hava aralığı rehberi](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi), yumuşak ve sert ferrit ayrımını [ferrit nüve nedir](https://www.ferritnuve.com/blog/ferrit-nuve-nedir) yazısı anlatır.

## Eğrinin içindeki alan neden kayıp demektir?

Texas Instruments'a göre histerezis eğrisinin alanı enerji kaybını temsil eder; güç kaybı eğrinin saniyede kaç kez dolaşıldığına bağlıdır, bu yüzden histerezis kaybı frekansla doğru orantılıdır. [2] Çoğu ferritte histerezis kaybı, akı salınımının 2,5 ile 3,0 arasındaki bir kuvvetiyle değişir. [2]

## Çekirdek kaybı hangi bileşenlerden oluşur?

TDK, [nüve kaybını](https://www.ferritnuve.com/sozluk#nuve-kaybi) üç bileşenin toplamı olarak yazar: histerezis, girdap akımı ve artık kayıp. [1]

Girdap akımı kaybını TI şöyle açıklar: nüve, sargılara bağlı tek sarımlık bir sekonder gibidir; çevresinde sarım başına volt kadar gerilim endüklenir ve malzemenin sonlu özdirenci üzerinden akan akım I²R kaybı üretir. [2] Güç ferritlerinde bu kayıp histerezis kaybını 200-300 kHz dolayında geçer. [2]

## Çekirdek kaybı frekansa, akı yoğunluğuna ve sıcaklığa nasıl bağlıdır?

TDK'ya göre nüve kaybı sıcaklığın, frekansın ve akı yoğunluğunun fonksiyonudur. [1]

- **Frekans:** kayıp, frekansın 1 ile 2 arasındaki bir kuvvetiyle artar [1]; buna göre frekans iki katına çıkınca 2 ile 4 kat olur.
- **Akı yoğunluğu:** kayıp, akı yoğunluğunun 2 ile 3 arasındaki bir kuvvetiyle artar [1]; buna göre iki katında 4 ile 8 kat olur.
- **Sıcaklık:** TDK'nın N87 malzemesi için 100 kHz'de verdiği eğride kayıp 25 °C'den başlayarak düşer, 100 °C dolayında en düşük değerine iner ve sonra yeniden yükselir. [3]

## Veri sayfasındaki kayıp değeri neden üç koşulla verilir?

TDK, güç nüvelerinde toplam kaybın veri sayfasında belirli bir frekans, akı yoğunluğu ve sıcaklık için verildiğini belirtir. [1] Değer birim hacim başına güçtür: mW/cm³ veya kW/m³; ikisi sayıca eşittir. [2] Nüvenin kaybı, bu değerin nüve hacmiyle çarpımıdır; TI'nin örneğinde 110 mW/cm³ × 7,64 cm³ = 0,84 W eder. [4]

N87'de tipik kayıp 100 °C'de, 25 kHz ve 200 mT'de 57 kW/m³, 100 kHz ve 200 mT'de 375 kW/m³, 500 kHz ve 50 mT'de 215 kW/m³'tür. [3] İlk iki değer arasında yalnızca frekans değişir ve kayıp yaklaşık 6,6 katına çıkar; koşulu yazılmamış bir kayıp rakamı bu yüzden karşılaştırılamaz. Bu değerler yalnızca N87'ye aittir.

Eğrilerdeki akı yoğunluğu, simetrik sinüs uyarımındaki tepe değerdir; SMPS'te eğriye tepeden tepeye salınımın yarısıyla girilir. [2] Malzeme seçimi için [SMPS trafosunda nüve ve karkas seçimine](https://www.ferritnuve.com/blog/smps-trafosu-nuve-karkas-secimi) bakın.

## Bakır kaybı nedir, nasıl hesaplanır?

Vishay'e göre bakır kaybı, sargıdan akan akımın yol açtığı güç kaybıdır: akımın karesi ile tel direncinin çarpımına (I²R) eşittir ve ısıya dönüşür. [5] Hesaba giren değer sargının [DC direncidir (DCR)](https://www.ferritnuve.com/sozluk#dc-direnc-dcr); TI bunu bakırın özdirencinden, iletkenin uzunluğundan ve kesitinden hesaplar. [6]

Yuvarlak sayılarla: 0,05 Ω'luk sargıda 2 A etkin akım 2² × 0,05 = 0,2 W, 4 A ise 0,8 W kayıp verir. Bu ölçüm verisi değil, aritmetiktir: akım iki katına çıkınca kayıp dört katına çıkar.

Direnç sıcaklıkla artar: TI bakırın özdirencini 1,724 × (1 + 0,0042 × (T − 20)) × 10⁻⁶ Ω·cm olarak verir; 100 °C'de 2,30 × 10⁻⁶ Ω·cm eder. [6] Bu bağıntıya göre aynı sargı aynı akımda 100 °C'de, 20 °C'dekinden yaklaşık üçte bir fazla kayıp üretir. Yüksek frekansta deri ve yakınlık etkisi buna AC payını ekler [1]; ayrıntısı [deri etkisi ve litz teli rehberindedir](https://www.ferritnuve.com/blog/deri-etkisi-litz-teli).

## Sarım sayısı seçilirken iki kayıp nasıl dengelenir?

TI'nin örneğinde sarım sayısını aşağı yuvarlamak sarım başına voltu, akı salınımını ve nüve kaybını büyütür; yukarı yuvarlamak nüve kaybını düşürür, sargı kaybını artırır. [4] SMPS frekanslarında toplam kayıp, nüve kaybı sargı kaybına yaklaşık eşit veya ondan biraz küçük olduğunda geniş bir minimumdadır. [4]

## Toplam kayıp sıcaklık artışını nasıl belirler?

TI'ye göre sıcaklık artışı, ısıl direnç ile güç kaybının çarpımıdır. [4] Vishay'e göre bu kayıp hem bakır hem nüve kayıplarını içerir. [5]

TI'nin forward dönüştürücü trafosu örneğinde ısıl direnç 19 °C/W, izin verilen artış 40 °C'dir; kayıp sınırı 40/19 = 2,1 W çıkar ve yaklaşık yarısı nüveye, yarısı sargılara ayrılır. Sonuçta nüve kaybı 0,84 W, bakır kaybı 1,32 W, toplam 2,16 W'tır; sınırın biraz üzerindedir. [4]

## Artek’e kayıp koşullarıyla nüve sorarken

Talebinizde şunları belirtin:

- Uygulama, çalışma frekansı ve dalga biçimi.
- Hedef tepe akı yoğunluğu veya akı salınımı.
- Nüve tipi, tam ölçüsü ve malzeme işareti; karşılaştırdığınız malzemenin kayıp değeri ve koşulları.
- Sargıların etkin (RMS) akımı, izin verilen sıcaklık artışı ve adet.

Artek kataloğunda EE nüveler (örneğin EE 42 / 21 / 15 - CF139) ve ETD nüveler (örneğin ETD 44 / 22 / 15 - CF139) bulunur. Katalog kayıp eğrisi veya kayıp değeri belirtmez; beklentiniz koşullarıyla birlikte talepte yazılmalıdır. Katalogdaki [ferrit nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit) veya ihtiyacınızla birlikte [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Demir kaybı ile bakır kaybı arasındaki fark nedir?

Demir kaybı, çekirdek (nüve) kaybının yaygın adıdır: alternatif manyetik alanın nüvede yol açtığı kayıptır. Bakır kaybı ise sargıdan akan akımın I²R kaybıdır. [5]

### Histerezis kaybı frekansla nasıl değişir?

Doğru orantılı olarak artar. Eğrinin alanı bir çevrimde kaybedilen enerjidir; güç kaybı bu çevrimin saniyede kaç kez dolaşıldığına bağlıdır. [2]

### Bakır kaybı sıcaklıkla artar mı?

Evet. TI'nin bağıntısına göre bakırın 100 °C'deki özdirenci 20 °C'dekinden yaklaşık üçte bir fazladır; aynı akımda kayıp aynı oranda artar. [6]

## Teknik kaynaklar

- [1] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [2] [Texas Instruments: Manyetik nüve özellikleri (SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [3] [TDK: SIFERRIT N87 malzeme verileri](https://www.tdk-electronics.tdk.com/download/528882/990c299b916e9f3eaf7c5d2bd6e3d0ea/pdf-n87.pdf).
- [4] [Texas Instruments: Güç transformatörü tasarımı (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [5] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [6] [Texas Instruments: Bobin ve flyback transformatörü tasarımı (SLUP127)](https://www.ti.com/lit/ml/slup127/slup127.pdf).
