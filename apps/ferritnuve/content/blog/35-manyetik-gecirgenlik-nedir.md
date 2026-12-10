# Manyetik geçirgenlik (µ) nedir? Başlangıç ve etkin geçirgenlik, Curie sıcaklığı

Manyetik geçirgenlik (µ), bir malzemedeki manyetik akı yoğunluğunun (B) onu oluşturan alan şiddetine (H) oranıdır; bağıl geçirgenlik (µr) bu oranın boşluğun geçirgenliğinin kaç katı olduğunu gösterir. Ferrit veri sayfasındaki başlangıç geçirgenliği (µi) çok düşük alanda ölçülen değerdir; hava aralıklı bir nüvede geçerli olan ise daha düşük olan etkin geçirgenliktir (µe). Curie sıcaklığı, üzerinde malzemenin manyetik özelliklerini yitirdiği ve geçirgenliğinin 1'e düştüğü sıcaklıktır.

## Manyetik geçirgenlik ve bağıl geçirgenlik nedir?

Texas Instruments geçirgenliği µ = µ0 × µr = B / H bağıntısıyla verir ve elektrikteki iletkenliğe kabaca benzetir. [1] µ0 boşluğun geçirgenliğidir; TDK bu sabiti 1,257 × 10⁻⁶ Vs/Am olarak verir. [2] µr ise bir çarpandır: TDK'ya göre boşlukta 1'dir, ferritlerde 1'den çok büyüktür. [2]

Ferritte B ile H arasındaki ilişki doğrusal olmadığından [2] tek bir geçirgenlik sayısı yoktur. Ferroxcube, koşula göre değişen bu değerler için r indisi yerine µi, µa, µΔ gibi simgelerin kullanıldığını belirtir. [3]

## Veri sayfasında neden birden fazla geçirgenlik yazar?

Her biri ayrı bir çalışma koşulunu anlatır; [başlangıç geçirgenliği](https://www.ferritnuve.com/sozluk#baslangic-gecirgenligi) bunlardan yalnızca biridir.

- **Başlangıç geçirgenliği (µi):** TDK'ya göre çok düşük uyarmadaki bağıl geçirgenliktir ve yumuşak manyetik malzemeleri karşılaştırmanın en önemli aracıdır; IEC 60401-3'e göre kapalı manyetik devrede, 10 kHz'e kadar frekansta, 0,25 mT'nin altında ve 25 °C'de tanımlanır. [2]
- **Genlik geçirgenliği (µa):** Yüksek uyarmadaki değerdir; tepe akı yoğunluğunun tepe alan şiddetine oranından bulunur ve güç ferritleri için önemlidir. [2] Ferroxcube'un 3C90 malzemesinde µi 2300 iken 100 °C, 25 kHz ve 200 mT'de µa 5500'dür. [3]
- **Tersinir ve artımlı geçirgenlik (µrev, µΔ):** DC alanın üzerine bindirilmiş küçük bir alternatif alanla ölçülür. [2][3]
- **Karmaşık geçirgenlik (µ′, µ″):** Gerçek bileşen µ′ endüktansı, sanal bileşen µ″ kaybı temsil eder. [2]
- **Etkin geçirgenlik (µe):** Hava aralıklı nüveler için tanımlanır. [2]

## Etkin geçirgenlik (µe) nedir, AL değerini nasıl belirler?

TDK'ya göre kullanılan nüve biçimlerinin çoğunda manyetik yol kapalı değildir; devre, ferrit ile geçirgenliği 1 olan hava aralığından oluşur. [2] Ferroxcube'a göre aralık eklendiğinde aynı alan şiddetinde akı yoğunluğu düşer; [etkin geçirgenlik](https://www.ferritnuve.com/sozluk#etkin-gecirgenlik) malzemenin başlangıç geçirgenliğine, aralığın ve devrenin ölçülerine bağlıdır. [3]

Nüvenin AL değeri bu büyüklükten çıkar: TDK'nın tanımında AL = µ0 × µe / (l/A) olur; yani aynı geometride geçirgenlik yükseldikçe AL yükselir. [2] Hesap için [AL değeri ve sarım sayısı rehberine](https://www.ferritnuve.com/blog/al-degeri-sarim-sayisi-hesabi), hava aralığının etkisi için [nüve doyması ve hava aralığı rehberine](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi) bakın.

## Geçirgenlik frekansla, sıcaklıkla ve DC akımla nasıl değişir?

- **Frekans:** TDK'ya göre µ′ düşük frekansta sabittir, daha yüksek frekansta bir tepe yapar ve ardından frekansla yaklaşık ters orantılı düşer; µ″ aynı bölgede tepe yapar. Bu bölge kesim frekansı olarak adlandırılır ve başlangıç geçirgenliğiyle ters orantılıdır (Snoek yasası). [2]
- **Sıcaklık:** Ferroxcube'a göre ferritin geçirgenliği sıcaklıkla genellikle bir en yüksek değere kadar artar, sonra keskin biçimde 1'e düşer. [3]
- **DC akım:** TDK'ya göre tersinir geçirgenlik DC alan şiddetine, nüve geometrisine ve sıcaklığa güçlü biçimde bağlıdır. [2]

## Curie sıcaklığı nedir?

TDK'ya göre [Curie sıcaklığının](https://www.ferritnuve.com/sozluk#curie-sicakligi) (TC) üzerinde ferrit, ferrimanyetik özelliklerini yitirir ve µi 1'e düşer. Olay tersinirdir: sıcaklık TC'nin altına indiğinde özellikler geri gelir. [2]

Ölçüt üreticiye göre değişir: Vishay, başlangıç geçirgenliğinin oda sıcaklığındaki değerinin yüzde 10'una düştüğü sıcaklığı esas alır [4]; TDK ise noktayı endüktans-sıcaklık eğrisine çizilen bir doğruyla belirler. [2]

Değişim Curie sıcaklığından çok önce başlar. TDK'ya göre doyma akı yoğunluğu sıcaklıkla sürekli düşer ve TC'de sıfıra iner. [2] TDK'nın N87 malzemesinde TC 210 °C'nin üzerindedir, ancak akı yoğunluğu 25 °C'de 490 mT iken 100 °C'de 390 mT'dir. [5] Yani malzeme, Curie sıcaklığının en az 110 °C altındayken akı yoğunluğunun yaklaşık beşte birini yitirmiştir; çalışma sıcaklığı bu yüzden Curie sıcaklığının epey altında tutulur.

## Yüksek geçirgenlik her zaman daha mı iyidir?

Hayır. Vishay'e göre aynı nüve ve sargıda daha yüksek geçirgenlikli malzeme daha yüksek endüktans verir. [4] Ancak üreticilerin kendi belgeleri bedelini de gösterir:

- **Bant genişliği:** Ferroxcube'a göre yüksek geçirgenlikli ferritlerin bant genişliği sınırlıdır; yalnızca ferromanyetik rezonans frekansının altında bobin olarak iyi çalışırlar. [3]
- **Doyma ve Curie sıcaklığı:** Ferroxcube'un tablolarında güç malzemesi 3C90 (µi 2300) için 100 °C ve 1200 A/m'de akı yoğunluğu yaklaşık 380 mT, Curie sıcaklığı en az 220 °C'dir; yüksek geçirgenlikli 3E6 (µi 12 000) için aynı koşulda yaklaşık 220 mT ve en az 130 °C verilir. [3]
- **Güç uygulamaları:** Magnetics'e göre güç malzemelerinde önemli olan yüksek akı yoğunluğu ve/veya düşük nüve kaybıdır; geçirgenlik, çalışma akı aralığında değişken olduğu için daha az önemlidir. [6]

Geçirgenlik ayrıca toleranslıdır: Ferroxcube 3C90 için başlangıç geçirgenliğini 2300 ±%20, TDK N87 için 2200 ±%25 olarak verir. [3][5] Bu değerler yalnızca adı geçen üretici malzemelerine aittir. MnZn ve NiZn aileleri için [MnZn ve NiZn ferrit farkı rehberine](https://www.ferritnuve.com/blog/mnzn-nizn-ferrit-farki) bakın.

## Artek’e nüve malzemesi sorarken

Talebinizde şunları belirtin:

- Nüve tipi, tam ölçüsü ve katalogdaki malzeme işareti.
- Hedef endüktans veya AL değeri ve kabul edilebilir tolerans.
- Çalışma frekansı, tepe akım ve varsa DC bileşen.
- En yüksek çalışma sıcaklığı.
- Hava aralığı gerekip gerekmediği ve istenen adet.

Artek kataloğunda ferrit toroidler (örneğin T 25 / 15 / 10 - CF199) ve EE nüveler (örneğin EE 25 / 13 / 7 - CF139) bulunur. Katalog geçirgenlik, AL değeri veya Curie sıcaklığı belirtmez; bu değerler talepte sorulmalı, başka bir üreticinin verisi bu parçalar için varsayılmamalıdır. Addaki işaretler için [CF ferrit malzeme kodları rehberine](https://www.ferritnuve.com/blog/cf-ferrit-malzeme-kodlari) bakın. Katalogdaki [ferrit nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit) veya ihtiyacınızla birlikte [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Bağıl geçirgenlik ile başlangıç geçirgenliği aynı şey midir?

Hayır. Bağıl geçirgenlik, malzemenin geçirgenliğinin boşluğunkine oranıdır ve koşula göre değişir; başlangıç geçirgenliği bu oranın çok düşük uyarmada, kapalı manyetik devrede ölçülen değeridir. [2][3]

### Curie sıcaklığı aşılan ferrit nüve kalıcı olarak bozulur mu?

TDK'ya göre olay tersinirdir: sıcaklık Curie sıcaklığının altına indiğinde ferrimanyetik özellikler geri gelir. [2] Magnetics ise Curie noktasının üzerine ısıtmanın nüveyi demanyetize ettiğini ve geçirgenliğin ardından zamanla azaldığını belirtir. [6]

### Havanın bağıl geçirgenliği kaçtır?

1 alınır. TDK, boşlukta bağıl geçirgenliğin 1 olduğunu belirtir ve hava aralığını geçirgenliği 1 olan bölge olarak ele alır. [2]

## Teknik kaynaklar

- [1] [Texas Instruments: Anahtarlamalı güç kaynakları için manyetik tasarım, 1. bölüm — giriş ve temel manyetik kavramlar](https://www.ti.com/lit/ml/slup123/slup123.pdf).
- [2] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [3] [Ferroxcube: Yumuşak ferritler ve aksesuarlar veri el kitabı](https://www.ferroxcube.com/en-global/download/download/11).
- [4] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [5] [TDK: SIFERRIT N87 malzeme verileri](https://www.tdk-electronics.tdk.com/download/528882/d6940b239127a8bab71b22168746021b/pdf-n87.pdf).
- [6] [Magnetics: Ferrit nüveler hakkında sık sorulan teknik sorular](https://www.mag-inc.com/Products/Ferrite-Cores/Learn-More-about-Ferrite-Cores).
