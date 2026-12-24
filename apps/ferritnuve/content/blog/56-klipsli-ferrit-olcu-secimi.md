# Klipsli ferrit ve kablo parazit önleyici: hangi kabloya hangi ölçü?

Klipsli ferrit seçerken kablonun dış çapı ölçülür ve iç çapı bu ölçüden küçük olmayan, ona en yakın parça istenir; 7 mm kablo için 6 mm değil, en az 7 mm iç çap gerekir. Kablo nüveden iki kez geçirilecekse gereken iç çap kablo çapının en az iki katıdır. Ölçü parçanın kabloya oturmasını sağlar; paraziti ne kadar azaltacağını ise nüvenin uzunluğu, malzemesi ve parazitin frekansı belirler.

## Kablonun dış çapı nasıl ölçülür?

Kablo parazit önleyici, klipsli ferrit nüve ve kablo filtresi aynı parçanın adlarıdır; çalışma ilkesi [ferrit halka rehberinde](https://www.ferritnuve.com/blog/ferrit-halka-nedir) anlatılır. Ölçü almadan önce cihazı kapatın ve kablonun fişini çekin; kablonun kılıfını soymayın.

- **Kumpasla:** Ferritin oturacağı yerde kılıfın dışından, ezmeden ölçün. Çevirerek birkaç ölçü alın ve en büyüğünü yazın.
- **Kumpas yoksa:** Kablonun çevresine bir kâğıt şerit sarın, çevreyi ölçüp 3,14'e bölün. 22 mm çevre, 22 / 3,14 ≈ 7,0 mm çap demektir.
- **Demet ise:** Tek kabloyu değil, birlikte geçecek demetin en geniş yerini ölçün.
- **Kablo yassıysa:** Çap yerine genişlik ve kalınlık gerekir; [yassı kablo ferriti rehberine](https://www.ferritnuve.com/blog/yassi-kablo-ferriti-secimi) bakın.

## Klipsli ferritin iç çapı kablodan ne kadar büyük olmalı?

Fair-Rite, klipsli nüvelerinin tablosunda her parça için bir en büyük kablo çapı verir ve bu değer nüvenin iç çapıyla hemen hemen aynıdır: 6,3 mm iç çaplı parça en çok 6,3 mm, 12,75 mm iç çaplı parça en çok 12,7 mm kablo içindir. [1] Yani açıklık kablodan küçük olamaz, ama büyük bir boşluk da şart değildir.

Murata, iç çapı olabildiğince küçük ve kesiti olabildiğince geniş nüvenin seçilmesini önerir. [3] İki bilgi birleşince kural ortaya çıkar: kablonun sığdığı en küçük iç çap. Kablo iki ölçünün arasındaysa büyüğü seçilir; kılıfı ezerek kapanan bir klips doğru ölçü değildir.

Sipariş verirken dış ölçüyü iç çapla karıştırmayın. Fair-Rite'ın 6,3 mm iç çaplı klipsli parçasının kutusu yaklaşık 20 mm genişliğinde ve 39,5 mm uzunluğundadır. [1]

## Kablo çapına göre klipsli ferrit ölçüleri: bir üretici örneği

Aşağıdaki değerler Fair-Rite'ın 31 malzemeli klipsli parçalarına aittir; empedanslar tek geçiş içindir ve tipiktir. [1] Başka bir markanın aynı çaptaki parçasına aktarılamaz.

- **4,1 mm'ye kadar kablo:** 23 mm uzunluk; 100 MHz'de 164 Ω.
- **4,9 mm'ye kadar kablo:** 25 mm uzunlukta 172 Ω, 36,2 mm uzunlukta ve daha kalın gövdede 324 Ω.
- **6,3 mm'ye kadar kablo:** 39,5 mm uzunluk; 315 Ω.
- **8,7 mm'ye kadar kablo:** 39,4 mm uzunluk; 256 Ω.
- **9,85 mm'ye kadar kablo:** 39,5 mm uzunluk; 239 Ω.
- **12,7 mm'ye kadar kablo:** 39,5 mm uzunluk; 265 Ω.
- **18 mm'ye kadar kablo:** 47,5 mm uzunluk; 388 Ω.

Listenin gösterdiği şudur: aynı kablo çapı için bile empedans neredeyse iki kat değişebilir. Yalnızca “5 mm kabloya klipsli ferrit” demek bu yüzden eksik bir tariftir; uzunluk da belirtilmelidir.

## Nüve uzunluğu empedansı nasıl etkiler?

Fair-Rite'a göre üç ölçü (dış çap, iç çap, uzunluk) içinde en etkilisi uzunluktur: uzunluğu iki katına çıkarmak [empedansı](https://www.ferritnuve.com/sozluk#empedans) da iki katına çıkarır. Aynı hacim artışı dış veya iç çap değiştirilerek yapılırsa empedans yalnızca yaklaşık %40 artar. [2] Kablo boyunca yer varsa, daha geniş bir parça yerine daha uzun olanı isteyin.

## Kabloyu iki kez geçirmek için ne kadar iç çap gerekir?

Kablonun nüveden dümdüz geçmesi bir tur sayılır. [5] Yuvarlak bir açıklığa aynı çapta iki kablo yan yana ancak açıklık çapın 2 katıysa, üç kablo ise yaklaşık 2,15 katıysa sığar. Bu geometrik alt sınırdır; uygulamada pay bırakın.

**Örnek:** 7 mm kablo tek geçişte en az 7 mm iç çap ister; Fair-Rite tablosunda karşılığı 8,7 mm'lik parçadır. İki geçiş için 2 × 7 = 14 mm gerekir; 12,7 mm yetmez, sıradaki uygun parça 18 mm'liktir. [1]

- 8,7 mm'lik parça, tek geçiş, 1 MHz: 23 Ω. [1]
- 18 mm'lik parça, tek geçiş, 1 MHz: 32 Ω. [1]
- 18 mm'lik parça, iki geçiş: empedans tur sayısının karesiyle orantılı olduğundan [2] düşük frekansta yaklaşık 4 × 32 = 128 Ω.

Kazanç yüksek frekansta sürmez. Fair-Rite'ın 43 malzemeli bir kablo nüvesi için verdiği grafikte empedansın tepe noktası tek turda yaklaşık 300 MHz'de, iki turda 50 MHz'in biraz altında, üç turda 30 MHz'in altındadır; 300 MHz'de tek tur, iki ve üç turdan daha yüksek empedans verir. [2] Ek tur, sorun düşük frekanstaysa anlamlıdır.

## Hangi frekans aralığı için hangi malzeme?

Aynı ölçüdeki iki klips farklı malzemeden olabilir. Fair-Rite kendi malzemeleri için şu aralıkları önerir: 31 için 1–300 MHz, 43, 44 ve 46 için 20–300 MHz, 61 için 200 MHz ve üzeri. [2] Üretici, frekansın kesin bilinmesinin gerekmediğini, yaklaşık bir değerin malzeme seçimine yettiğini belirtir. [2] Malzeme grupları için [MnZn ve NiZn ferrit farkına](https://www.ferritnuve.com/blog/mnzn-nizn-ferrit-farki), adım adım değerlendirme için [kablo ferriti seçim rehberine](https://www.ferritnuve.com/blog/kablo-ferriti-secimi) bakın.

## Klipsli ferrit mi, tek parça halka mı?

Fair-Rite'a göre bölünmüş nüveler, kablo ucu kolayca sökülemediğinde kullanılır; iki yarım arasındaki hava aralığı düşük frekanstaki empedansı düşürür. [5] Aynı üreticinin eşdeğer olarak gösterdiği iki parça farkı sayıya döker: 6,3 mm'lik klipsli parça 1 MHz'de 20 Ω, [1] tek parça karşılığı 46 Ω'dur; 100 MHz'de ise 315 Ω ve 322 Ω ile neredeyse eşittirler. [1][4]

Konnektör takılıysa ve parazit onlarca megahertz veya üzerindeyse klipsli parça pratik seçimdir. Kablo henüz sonlandırılmadıysa ve sorun birkaç megahertz dolayındaysa tek parça halka daha uygundur.

## Klips nereye takılır ve nasıl kapatılır?

Murata, ferrit boncuklar için etkili yerin parazit kaynağının hemen yanı veya arayüz kablosunun bağlantı noktası olduğunu yazar. [6] Kablo klipsinde de buradan başlanır: klipsi parazit üreten cihazın konnektörüne yakın takın, sonucu karşılaştırmak için diğer ucu da deneyin.

- Kablonun bütün damarları aynı açıklıktan geçmelidir; Fair-Rite'a göre böylece akımların alanları birbirini götürür ve ortak mod parazit zayıflatılır. [2]
- Kapatmadan önce iki yarımın birleşme yüzeylerini temizleyin. [5]
- Konnektörün yanında klipsin uzunluğu ve genişliği kadar boş yer olduğunu kontrol edin.

## Artek kataloğundan klipsli ferrit talebi

Artek kataloğunda yuvarlak kablolar için “Yuvarlak Plastik Kablo Çekirdekleri” adıyla 6, 7, 9, 10, 11, 13, 13,5 ve 14,5 mm ölçülerinde klipsli parçalar bulunur. Adındaki ölçü ön seçim içindir; net iç çapı, uzunluğu ve empedans verisini teklif aşamasında teyit edin. Bu rehberdeki Fair-Rite değerleri katalogdaki parçalara ait değildir. Talebinizde şunları belirtin:

- Kablonun veya demetin ölçülen dış çapı ve kaç kez geçirileceği.
- Konnektörün çapı ve sökülüp sökülemediği.
- Klips için kullanılabilir uzunluk ve genişlik.
- Biliniyorsa parazitin yaklaşık frekansı ve cihazın türü.
- İstenen adet; varsa mevcut parçanın fotoğrafı veya kodu.

Katalogdaki [yuvarlak kablo ferritlerini inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit&productTypes=YUVARLAK) veya ölçülerinizle [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact). Şebeke girişine takılan [EMI güç filtreleri](https://www.ferritnuve.com/products?categories=PEM) ayrı bir ürün grubudur. Katalogda bulunmayan bir ölçü için talebinizi teknik ekibimiz değerlendirir.

## Sık sorulan sorular

### İç çapı kablodan büyük klipsli ferrit işe yarar mı?

Evet, kablo açıklığı doldurmasa da nüvenin içinden geçtiği için empedans oluşur. Ancak dış ölçü aynı kalırken iç çap büyüdükçe ferrit kesiti küçülür ve empedans düşer. Klips ayrıca kablo üzerinde kayabilir, bu yüzden kablonun sığdığı en küçük iç çap tercih edilir.

### 7 mm kabloya hangi ölçü klipsli ferrit takılır?

Tek geçiş için iç çapı en az 7 mm olan en yakın ölçü seçilir. Kablo tam 7 mm ölçülüyorsa ve üretici çiziminde iç çap toleransı belirtilmemişse bir üst ölçü daha güvenlidir. Kablo iki kez geçirilecekse en az 14 mm iç çap gerekir.

### Klipsli ferrit seçerken konnektörün çapı önemli midir?

Klipsli parça kablonun üzerine kapandığı için konnektörün açıklıktan geçmesi gerekmez, iç çapı kablo belirler. Tek parça halkada ise konnektör takılıyken geçirilecekse açıklık konnektörden büyük olmalıdır. Bu da kabloya göre gereğinden geniş bir halka seçilmesine yol açabilir.

## Teknik kaynaklar

- [1] [Fair-Rite: 31 malzemeli yuvarlak kablo Snap-It nüveleri, ölçü ve empedans tablosu](https://fair-rite.com/product-category/suppression-components/round-cable-snap-it-core/lower-broadband-frequencies-1-300-mhz-31-material-round-cable-snap-its/).
- [2] [Fair-Rite: EMI bastırma için ferrit bileşenler nasıl seçilir](https://fair-rite.com/wp-content/uploads/2023/06/How-to-Choose-Ferrite-Components-for-EMI-Suppression.pdf).
- [3] [Murata: Gürültü önlemlerinin temelleri, 8. ders — ferrit nüveler](https://article.murata.com/en-us/article/basics-of-noise-countermeasures-lesson-8).
- [4] [Fair-Rite: Tek parça yuvarlak kablo nüvesi 2631540002](https://fair-rite.com/product/round-cable-emi-suppression-cores-2631540002/).
- [5] [Fair-Rite: Düşük frekanslı EMI bastırmada 75 malzemesi](https://fair-rite.com/wp-content/uploads/2023/06/75-material-for-Low-Frequency-EMI-Suppression-Demystified.pdf).
- [6] [Murata: Ferrit boncuk etkili biçimde nasıl kullanılır (SSS)](https://www.murata.com/en-us/support/faqs/emc/emifil/char/0001).
