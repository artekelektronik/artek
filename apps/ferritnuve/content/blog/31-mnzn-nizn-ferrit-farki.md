# MnZn ve NiZn ferrit farkı nedir? Hangi frekansta hangi malzeme kullanılır?

MnZn ve NiZn ferrit, yumuşak ferritlerin iki ana ailesidir: MnZn (mangan-çinko) ferritin geçirgenliği ve doyma akı yoğunluğu daha yüksektir, NiZn (nikel-çinko) ferritin elektriksel özdirenci çok daha yüksektir. Bu nedenle onlarca ve yüzlerce kilohertzde çalışan güç trafolarında ve hat filtrelerinde çoğunlukla MnZn, megahertz bölgesindeki bobinlerde ve geniş bantlı parazit bastırmada çoğunlukla NiZn kullanılır. Bir nüvenin hangi aileden olduğunu adındaki işaret değil, malzemenin veri sayfası söyler.

## MnZn ve NiZn ferrit kimyasal olarak nedir?

Ferroxcube'a göre yumuşak ferritlerin genel bileşimi MeFe2O4 biçimindedir; Me, mangan, çinko, nikel veya magnezyum gibi iki değerlikli geçiş metallerinden birini ya da birkaçını gösterir. En yaygın bileşimler mangan-çinko ve nikel-çinkodur. [1] Yani [MnZn ferrit](https://www.ferritnuve.com/sozluk#mnzn-ferrit) mangan ve çinko, [NiZn ferrit](https://www.ferritnuve.com/sozluk#nizn-ferrit) nikel ve çinko içeren bir demir oksit seramiğidir. [1] Ferritin ne olduğunu [ferrit nüve nedir rehberi](https://www.ferritnuve.com/blog/ferrit-nuve-nedir) anlatır.

## Geçirgenlik farkı ne kadardır?

Fair-Rite'a göre en yüksek geçirgenlikler MnZn ferritlerdedir. [2] Ferroxcube'un kendi malzeme tablosunda başlangıç geçirgenliği MnZn tarafında 3C90 için 2300, 3E5 için 10000; NiZn tarafında 4A11 için 850, 4C65 için 125'tir. [1]

TDK'ya göre NiZn ferritlerde geçirgenlik arttıkça Curie sıcaklığı düşer; başlangıç geçirgenliği 2300 olan M13 malzemesinde Curie sıcaklığı 105 °C'nin üzerinde verilir ve bu, birçok uygulama için sınırdadır. MnZn malzemelerde çok daha yüksek geçirgenlik, yeterince yüksek bir Curie sıcaklığıyla birlikte elde edilebilir. [4]

## Özdirenç farkı neden önemlidir?

Ferroxcube, hacim özdirencini MnZn ferritler için 0,1–10 Ωm, NiZn ferritler için 10⁴–10⁶ Ωm olarak verir. [1] Fair-Rite'a göre [girdap akımı](https://www.ferritnuve.com/sozluk#girdap-akimi) kayıpları özdirençle ters orantılıdır ve frekansın karesiyle artar; yüksek frekans için yapılan malzemelerde yüksek özdirenç bu yüzden temel bir etkendir. [2]

Texas Instruments, SMPS güç ferritlerinin özdirencini 200–2000 Ω·cm (birim çevrilince 2–20 Ωm) olarak verir. Bu özdirençte girdap akımı kayıpları 100 kHz'de histerezis etkilerinin yanında zor fark edilir; malzemeye bağlı olarak 250–600 kHz aralığında baskın hâle gelir. [3]

## MnZn nüveye doğrudan sarım yapılabilir mi?

KEMET, MnZn nüve malzemesinin direncinin NiZn'den düşük olduğunu ve bu nedenle kullanımdan önce yeterli yalıtım gerektiğini belirtir. [5] TDK da toroid nüvelerde kaplamanın yalnızca kenarları korumadığını, yalıtım işlevi de gördüğünü yazar. [4]

## Hangi frekansta hangi malzeme kullanılır?

Güç dönüşümünde üretici sınırları şöyledir:

- **Texas Instruments:** MnZn 1 veya 2 MHz'e kadar kullanılır ve SMPS güç ferritleri bu ailedendir; NiZn 1 MHz'den birkaç yüz MHz'e kadar kullanılır. [3]
- **Ferroxcube:** NiZn en çok 1 MHz üzerindeki frekanslara, MnZn 3 MHz'e kadar olan frekanslara uygundur. Güç malzemelerinden 3C90 0,2 MHz'e kadar, 3F5 2–4 MHz için verilir ve ikisi de MnZn'dir; 4–10 MHz için verilen 4F1 NiZn'dir. [1]

Onlarca ve yüzlerce kilohertzdeki bir güç trafosunda MnZn'nin yüksek geçirgenliğinden ve doyma akı yoğunluğundan yararlanılır; bu frekanslarda girdap akımı kaybı henüz baskın değildir. [1][3]

Parazit bastırmada, TDK'ya göre NiZn toroidler yaklaşık 10⁵ Ωm'lik yüksek dirençleri sayesinde yüksek frekanslı parazitin bastırılmasına özellikle uygundur: girdap akımının olumsuz etkisi ihmal edilebilir ve 100 MHz'in epey üzerinde bile görece yüksek empedans elde edilir. Akım kompanzasyonlu (ortak mod) bobinlerde MnZn yaygındır; çok yüksek geçirgenlik, belirli bir endüktans için gereken sarım sayısını azaltır. [4]

Aile adı yine de tek başına yetmez. KEMET, NiZn 700L malzemesini FM bandı gibi MHz bölgesi, MnZn 5HT malzemesini AM bandı gibi kHz bölgesi için tanımlar; ancak MnZn olan HR1 malzemesini de MHz bölgesi için verir. [5] Kablo üzerindeki uygulama için [kablo ferriti seçimi rehberine](https://www.ferritnuve.com/blog/kablo-ferriti-secimi) bakın.

## Doyma akı yoğunluğu ve Curie sıcaklığı nasıl farklılaşır?

Ferroxcube, MnZn ferritlerin doyma akı yoğunluğunun NiZn'den yüksek olduğunu belirtir. [1] 25 °C'deki tablo değerleri:

- 3C90 (MnZn): yaklaşık 470 mT (1200 A/m); Curie sıcaklığı en az 220 °C. [1]
- 4A11 (NiZn): yaklaşık 340 mT (1200 A/m); Curie sıcaklığı en az 125 °C. [1]

Curie sıcaklığı aileden çok malzemeye bağlıdır: NiZn 4C65 için en az 350 °C, geçirgenliği 10000 olan MnZn 3E5 için en az 125 °C verilir. [1] Ferrit yerine demir tozu nüve düşünülüyorsa [ferrit ve demir tozu toroid rehberine](https://www.ferritnuve.com/blog/ferrit-demir-tozu-toroid) bakın.

## İşaretsiz bir nüvenin MnZn mi NiZn mi olduğu nasıl anlaşılır?

Aileyi malzemenin veri sayfası söyler; kodlama kuralı üreticiye özgüdür. Ferroxcube'un kendi malzemelerinde 3 ile başlayan kodlar MnZn, 4 ile başlayanlar NiZn'dir. [1] Cosmo Ferrites, kendi CF139 malzemesini 200 kHz'e kadar güç trafoları için Mn-Zn ferrit olarak tanımlar. [6]

CF139 gibi bir işaret üreticinin malzeme kodudur, aile adı değildir. İşaretsiz veya yalnızca satıcı koduyla işaretli bir nüve için parçanın kendi veri sayfasını isteyin. Kodların nasıl okunacağını [CF ferrit malzeme kodları rehberi](https://www.ferritnuve.com/blog/cf-ferrit-malzeme-kodlari) anlatır.

## Artek’e MnZn veya NiZn nüve sorarken

Talebinizde şunları belirtin:

- Uygulama: güç trafosu, bobin, ortak mod bobini veya kablo üzerinde parazit bastırma.
- Çalışma frekansı ya da parazitin frekans aralığı.
- Nüve biçimi, tam ölçüsü, üzerindeki işaret ve biliniyorsa üreticisi.
- İstenen malzeme ailesi veya kodu; muadil kabul edilip edilmediği.
- Çalışma sıcaklığı ve nüveye doğrudan sarım yapılıp yapılmayacağı.
- İstenen adet.

Artek kataloğundaki birçok nüvenin adında malzeme işareti bulunur; örneğin EE 42 / 21 / 15 - CF139 ve UU 101 / 76 / 30 - N87. Katalog ferrit ailesini veya malzeme verilerini belirtmez; bunlar talep sırasında parçanın kendi veri sayfasından doğrulanmalıdır. Katalogdaki [ferrit nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit) veya bilgilerinizle [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### NiZn ferrit güç trafosunda kullanılır mı?

Megahertz bölgesinde kullanılabilir. Ferroxcube, 4–10 MHz için bir NiZn güç malzemesi (4F1) verir. [1] Fair-Rite, NiZn ferritlerin genellikle 1 MHz üzerinde kullanıldığını ve düşük akı yoğunluklu uygulamalara uygun olduğunu belirtir. [2]

### MnZn ferrit yüksek frekanslı parazit bastırmada kullanılabilir mi?

Evet. Ferroxcube, MnZn olan 3S4 malzemesinin özelliklerinde 10–300 MHz arasında geniş bantlı parazit bastırmayı belirtir; KEMET de MnZn HR1 malzemesini MHz bölgesi için verir. [1][5]

### Ferrit nüvenin özdirenci sıcaklıkla değişir mi?

Evet. TDK'ya göre 100 °C'deki özdirenç 25 °C'dekinden bir mertebe düşüktür. [4] Ferroxcube, MnZn 3C94 için 20 °C'de yaklaşık 4 Ωm, 100 °C'de yaklaşık 1 Ωm verir. [1]

## Teknik kaynaklar

- [1] [Ferroxcube: Yumuşak ferritler ve aksesuarlar veri el kitabı](https://www.ferroxcube.com/en-global/download/download/11).
- [2] [Fair-Rite: Yumuşak manyetik ferritler 101](https://fair-rite.com/soft-magnetic-ferrites-101/).
- [3] [Texas Instruments: Manyetik nüve özellikleri](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [4] [TDK: Ferritler ve aksesuarlar veri kitabı 2013](https://www.tdk-electronics.tdk.com/download/519704/069c210d0363d7b4682d9ff22c2ba503/ferrites-and-accessories-db-130501.pdf).
- [5] [KEMET: ESD-R toroid EMI nüveleri veri sayfası](https://yageogroup.com/content/datasheet/asset/file/KEM_E5001_ESD-R).
- [6] [Cosmo Ferrites: CF139 malzeme özellikleri](https://www.cosmoferrites.com/uploads/power/CF139.pdf).
