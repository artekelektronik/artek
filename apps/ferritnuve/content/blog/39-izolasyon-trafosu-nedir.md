# İzolasyon trafosu nedir, ne işe yarar? Galvanik yalıtım ve seçim

İzolasyon trafosu (yalıtım trafosu), primer ve sekonder sargıları arasında hiçbir iletken bağlantı bulunmayan, enerjiyi yalnızca nüvedeki manyetik akı üzerinden aktaran transformatördür. Bu galvanik yalıtım sekonder tarafı şebekenin toprak referansından ayırır: tek bir uca dokunan kişiden toprağa akım yolu oluşmaz, cihazlar arasındaki toprak döngüleri kırılır. Dönüştürme oranı çoğu zaman 1:1'dir ama şart değildir. Sekonderin iki ucuna birden dokunmaya karşı ise koruma sağlamaz.

## İzolasyon trafosu nedir?

İzolasyon trafosu, giriş ve çıkış sargıları elektriksel olarak birbirine bağlı olmayan her iki sargılı transformatördür. Schneider Electric, oto trafo olarak bağlanmamış her iki sargılı trafoyu izolasyon trafosu sayar: primer akımı nüvede manyetik akı oluşturur, bu akı sekonderde akım indükler ve yük akımının tamamı bu indüksiyonla gelir. [1] Aynı parça yalıtım trafosu, ayırma trafosu veya izolasyon transformatörü adlarıyla da anılır.

Tanım oranla değil, ayrımla ilgilidir. Servis tezgâhlarında 230 V girişli, 230 V çıkışlı 1:1 trafolar yaygındır; ama sargıları ayrı olduğu sürece 400 V'u 24 V'a düşüren sac nüveli bir şebeke trafosu da galvanik yalıtım sağlar. “İzolasyon trafosu” adı, yalıtımın ürünün asıl amacı olduğunu vurgular.

## Galvanik yalıtım ne işe yarar?

Galvanik yalıtım, sekonder devrenin şebekeyle ortak bir iletken yolu kalmamasını sağlar; üç somut faydası vardır.

- **Toprak üzerinden çarpılma yolunu kaldırır:** Yaygın şebeke düzenlerinde nötr toprağa bağlıdır; faz iletkenine dokunan kişinin üzerinden toprağa akım geçer. Digi-Key'in tıbbi cihazlar üzerine makalesine göre izolasyon trafosunun sekonderinde nötrden toprağa giden bir tel yoktur, bu yüzden akım kullanıcının üzerinden akmaz. [4]
- **Toprak döngüsünü kırar:** Rane'e göre gürültü vakalarının neredeyse tamamı toprak döngülerine veya topraklama hatalarına dayanır; iki cihazın toprakları ikinci bir noktadan (fiş kablosunun toprak teli, metal rak rayları) birleştiğinde aralarında akım dolaşır. Rane, dengesiz bağlantıları trafoyla yalıtmayı en hızlı, en sessiz ve en güvenilir yöntem olarak gösterir. [7] Bu ses uygulamalarında sinyal trafosuyla yapılır; Rane aynı notta fabrikadan gelen topraklamanın güvenlik için bozulmaması gerektiğini de yazar. [7]
- **Gürültüyü ayırır:** Schneider Electric'e göre izolasyon trafosu, şebekedeki bazı bozucu etkilerin yüklere geçmesini azaltmak için kullanılabilir; özellikle sekonder yeni ve “temiz” bir toprak referansına bağlanan ayrı bir sistem olarak kurulduğunda. [2]

## Elektrostatik ekranlı izolasyon trafosu ne işe yarar?

Elektrostatik ekran (Faraday kalkanı), primer ile sekonder sargıları arasına yerleştirilip topraklanan ince iletken bir katmandır; amacı sargılar arasından geçen ortak mod gürültüyü azaltmaktır. Hammond Power Solutions kendi ürünleri için, sargıların üstünden altına uzanan tek ekranla 100 Hz–1 MHz aralığında tipik 60 dB, çift ekranla 60–80 dB ortak mod gürültü zayıflatması verir; üçüncü ekranın az fayda sağladığını belirtir. [3] Aynı kaynak, sekonderin topraklandığı yaygın uygulamalarda son testlerin ekranın faydasının az olabileceğini gösterdiğini de not eder. [3]

Schneider Electric de benzer bir ayrım yapar: sekonder topraklanmayacaksa ekran sınırlı bir ek koruma sağlayabilir, topraklanacaksa gerekli değildir. Siparişte “izolasyon” kelimesi ekran anlamına gelmez; ekran ayrıca belirtilmelidir. [2] Gürültü türleri için [ortak mod ve diferansiyel mod gürültü rehberine](https://www.ferritnuve.com/blog/ortak-mod-diferansiyel-mod-gurultu) bakın.

## İzolasyon trafosu neyi yapmaz?

İzolasyon trafosu yalnızca toprak üzerinden kapanan akım yolunu keser; sekonderin kendi gerilimini ortadan kaldırmaz.

- **İki uca birden dokunma:** 230 V'luk sekonderin iki ucu arasında yine 230 V vardır. İki uca aynı anda dokunan kişi devreyi kendi vücudu üzerinden tamamlar; trafo bu duruma karşı koruma sağlamaz.
- **Topraklanmış sekonder:** Sekonder, Schneider'in tarif ettiği gibi bir toprak referansına bağlanırsa [2] toprak üzerinden çarpılma yolu geri gelir; bu düzende trafonun işi gürültüyü ve sistemi ayırmaktır, tek uca dokunmaya karşı korumak değil.
- **Sıfır kaçak akım:** Yalıtılmış sargılar arasında da kapasitans vardır. Digi-Key'e göre bu kapasitanslar yalıtılmış bölümler arasında kaçak akım geçmesine izin verir; tıbbi uygulamalarda bu akımın genellikle 30 µA mertebesinde veya altında kalması istenir. [4]

## İzolasyon trafosu ile oto trafo farkı nedir?

Oto trafo, giriş ve çıkışı aynı sargının parçalarını paylaşan transformatördür ve galvanik yalıtım sağlamaz. Schneider Electric'e göre oto trafoda akımın bir kısmı kaynaktan yüke doğrudan akar; iki sargılı bir trafo da sahada primer ve sekonderi birleştirilerek oto trafo olarak bağlanırsa yalıtım özelliğini kaybeder. [1]

Gerilim ayarında kullanılan ayarlı oto trafo (varyak) da bu sınıftadır. Çıkışı şebekeyle iletken olarak bağlı kaldığından, servis tezgâhında güvenlik amacıyla izolasyon trafosunun yerini tutmaz.

## İzolasyon trafosu nerelerde kullanılır?

- **Servis ve test tezgâhı:** Şebekeye doğrudan bağlı devrelerde çalışırken tek noktadan toprağa çarpılma yolunu kaldırmak için. [4]
- **Tıbbi mahaller (IT sistemi):** Bender'e göre tıbbi IT sistemi IEC 60364-7-710'a göre kurulur ve gerekli izolasyon trafosu IEC 61558-2-15'te tanımlanır; açık kalp ameliyatı gibi kalp içi girişimlerde kaçak akımların son derece düşük olması gerekir. IT sistemlerinin amacı ilk yalıtım arızasında enerjinin beklenmedik biçimde kesilmemesidir; ilk arızayı yalıtım izleme cihazı bildirir. Bu trafonun çıkışında aşırı yük koruma cihazına izin verilmez; yük akımı ve sıcaklık izlenir. [5]
- **Tıbbi cihazların içi:** Digi-Key'e göre kaçak akım sınırlarının yanında sargılar arası dayanım testi genellikle birkaç kilovolt mertebesinde yapılır. [4]
- **Ölçüm ve ses sistemleri:** Toprak döngüsünden gelen uğultuyu kesmek için. [7]
- **SMPS içinde:** Şebekeye bağlı anahtarlamalı güç kaynaklarında giriş ile çıkış arasındaki yalıtım bariyerini ferrit nüveli trafo oluşturur; bkz. [SMPS nedir rehberi](https://www.ferritnuve.com/blog/smps-nedir).

## İzolasyon trafosu seçerken neler belirtilmeli?

İzolasyon trafosu seçerken güç, gerilimler ve frekansın yanında yalıtımın nerede ve hangi test düzeyinde istendiği açıkça yazılmalıdır.

- **Güç (VA):** Bağlanacak yüklerin toplam görünür gücü; yalnızca watt değeri yeterli değildir.
- **Gerilimler ve frekans:** Giriş ve çıkış gerilimleri, faz sayısı, 50 veya 60 Hz.
- **Yalıtım ve test gerilimi:** Hangi sargılar arasında, hangi gerilimde ve ne kadar süreyle test istendiği; tıbbi uygulamada kaçak akım sınırı.
- **Elektrostatik ekran:** Gerekip gerekmediği ve ekranın nereye bağlanacağı. [2][3]
- **Uygulanacak standart:** Genel amaçlı izolasyon trafoları için IEC 61558-2-4 [6], güvenlik izolasyon trafoları için IEC 61558-2-6, tıbbi mahaller için IEC 61558-2-15 [5], tıbbi elektrikli cihazın kendisi için IEC 60601-1. Hangisinin geçerli olduğunu ürününüzün kullanım alanı belirler; talepte açıkça yazın.
- **Mekanik yapı:** Kutulu veya açık tip, şasiye ya da karta montaj, bağlantı biçimi ve ölçü sınırları.

Genel trafo talep listesi için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakın.

## Artek’te projenize özel izolasyon trafosu üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapmaktadır. İzolasyon transformatörleri; sac nüveli 50/60 Hz güç transformatörleri ve SMPS ferrit transformatörleriyle birlikte, 1 W ile 10 kVA arasında projenize özel olarak üretilir; daha yüksek güçler için talebinizi iletebilirsiniz. Teklif en geç 2 gün içinde verilir, minimum adet yoktur; ücretli numune onaylandıktan sonra seri üretime geçilir. Talebinizde şunları belirtin:

- Kullanım yeri: servis tezgâhı, tıbbi mahal, ölçüm düzeni, ses sistemi veya cihaz içi.
- Giriş ve çıkış gerilimleri, faz sayısı, frekans ve VA gücü.
- İstenen yalıtım test gerilimi, uygulanacağı sargılar ve süresi; varsa kaçak akım sınırı.
- Elektrostatik ekran gerekip gerekmediği ve ekranın bağlantı ucu.
- Projenin tabi olduğu standart ve beklenen test belgesi; sağlanabilirliği teklif aşamasında netleşir.
- Montaj biçimi, bağlantı tipi, ölçü sınırları ve numune ile seri adet beklentisi.

Ayrıntılar için [izolasyon trafosu imalatı sayfasına](https://www.ferritnuve.com/ozel-uretim/izolasyon-trafosu-imalati) ve [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, hazır olduğunuzda [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Yalıtım trafosu ile izolasyon trafosu aynı şey midir?

Evet. İkisi de primer ve sekonder sargıları arasında iletken bağlantı bulunmayan, enerjiyi yalnızca manyetik akıyla aktaran transformatörü anlatır; ayırma trafosu da aynı parçanın bir başka adıdır. [1] Ekran gibi ek özellikler ada dahil değildir, ayrıca belirtilir. [2]

### İzolasyon trafosu gerilimi düşürüp yükseltebilir mi?

Evet. İzolasyon trafosunu tanımlayan şey sargıların ayrı olmasıdır, dönüştürme oranı değil. [1] Servis tezgâhlarında 1:1 oran yaygındır; ama sargıları ayrı olan ve gerilimi düşüren veya yükselten bir trafo da galvanik yalıtım sağlar.

### İzolasyon trafosunun çıkışı topraklanır mı?

Kullanıma göre değişir. Gürültüyü ayırmak için sekonder yeni bir toprak referansına bağlanabilir; bu durumda elektrostatik ekran gerekli olmayabilir. [2] Tıbbi IT sistemlerinde ise sekonder topraklanmaz ve ilk yalıtım arızası bir izleme cihazıyla bildirilir. [5] Topraklanan sekonder, tek uca dokunmaya karşı korumayı ortadan kaldırır.

## Teknik kaynaklar

- [1] [Schneider Electric: Alçak gerilim kuru tip trafolar elektriksel yalıtım sağlar mı?](https://www.se.com/us/en/faqs/FA93313/).
- [2] [Schneider Electric: İzolasyon trafosu elektriksel gürültünün yüke geçmesini azaltmak için kullanılabilir mi?](https://www.se.com/us/en/faqs/FA123947/).
- [3] [Hammond Power Solutions: Ekranlı izolasyon trafosu türleri nelerdir?](https://americas.hammondpowersolutions.com/resources/faq/transformer-design/shielded-isolation-transformers).
- [4] [Digi-Key: Tıbbi cihazlarda elektrik çarpmasını önlemek için AC izolasyon trafoları nasıl kullanılır](https://www.digikey.at/en/articles/how-to-use-ac-isolation-transformers-in-medical-equipment-to-prevent-shock).
- [5] [Bender: Standartlarda IT sistemleri](https://www.bender.de/en/know-how/technology/it-system/it-systems-as-reflected-in-the-standards/).
- [6] [IEC: IEC 61558-2-4:2021 — izolasyon trafoları için özel gereksinimler ve testler](https://webstore.iec.ch/en/publication/69007).
- [7] [Rane: Ses sistemlerinde ara bağlantı (RaneNote 110)](https://www.ranecommercial.com/legacy/note110.html).
