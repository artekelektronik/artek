# Şok bobini nedir, ne işe yarar? Güç şoku, RF şoku ve ortak mod şoku

Şok bobini, bir hattaki yüksek frekanslı akım bileşenlerini engellemek için seri bağlanan indüktördür: doğru akımı ve düşük frekanslı akımı geçirir, frekans yükseldikçe artan empedansıyla yüksek frekanslı akıma karşı koyar. Ayrı bir parça türü değil, indüktörün bir kullanım biçimidir; aynı bobin enerji depolamak için kullanıldığında indüktör, istenmeyen frekansları boğmak için kullanıldığında şok bobini adını alır. Görevine göre üç ana gruba ayrılır: şebeke ve güç hatlarındaki güç şokları, radyo frekansı hatlarındaki RF şokları ve yalnızca ortak mod gürültüye etki eden ortak mod şokları.

## Şok bobini ile indüktör aynı parça mı?

Evet. Vishay'in terimler belgesi “choke” maddesini doğrudan RF şok bobinine yönlendirir ve RF şok bobinini, işaretleri süzmek veya boğmak amacıyla kullanılan radyo frekansı indüktörünün başka bir adı olarak tanımlar. Aynı belgeye göre indüktör, akımdaki değişime direnen pasif bileşendir; yararlı özelliklerinin çoğu bu direnme yeteneğinden ve manyetik alanında enerji depolamasından gelir. İdeal bir indüktörün sinüs işarete gösterdiği empedans Z = 2πfL ile verilir; endüktans ya da frekans arttıkça [empedans](https://www.ferritnuve.com/sozluk#empedans) yükselir. [1]

Coilcraft bunu bir cümleyle özetler: indüktör doğası gereği bir alçak geçiren filtredir. Yüksek frekansta yüksek empedanslı bir eleman olur ve bu yüzden yalıtım için kullanılabilir; yüksek frekans indüktörden geçemezken doğru akım ve çok düşük frekanslı işaretler geçer. [2] Endüktansın kendisi için [bobin ve endüktans rehberine](https://www.ferritnuve.com/blog/bobin-nedir-enduktans-nedir), şok bobininin ferrit boncuktan farkı için [ferrit boncuk, şok bobini ve ortak mod bobin rehberine](https://www.ferritnuve.com/blog/ferrit-boncuk-sok-bobini-farki) bakın.

## Empedans eğrisi: şok bobini en çok nerede engeller?

Bir indüktörün empedansı frekansla sınırsız artmaz. Coilcraft'a göre empedansın tepe noktası kendi rezonans frekansındadır (SRF); tepenin büyüklüğü bobinin kalite faktörüne bağlıdır. Düşük kayıplı, yüksek Q'lu seramik veya hava nüveli bobinler çok yüksek bir tepe empedansı verir; kayıplı bir bobinin tepe empedansı daha düşüktür. [2]

Bu yüzden şok bobini seçimi endüktans değeriyle değil frekansla başlar. Coilcraft'a göre tek elemanlı basit bir şok bobini, boğulacak gürültünün frekansına yakın bir SRF'ye sahip indüktör aranarak seçilir: SRF'nin altında empedans frekansla artar, SRF'de en yüksek değerine ulaşır, üstünde ise düşer. Endüktans büyüdükçe sargı kapasitesi arttığı için SRF düşer. Filtre veya empedans uydurma devresinde ise tersine, SRF'nin çalışma frekansının yaklaşık on katı üzerinde olması istenir. [3]

## Güç şoku: şebeke girişinde ve güç hatlarında

Güç şokları şebeke frekansındaki yük akımını taşırken üzerine binen parazit akımı engeller. TDK üç ana nüve yapısını ayrı belgelerde anlatır.

I nüveli şok bobinleri hem diferansiyel hem ortak mod parazit gerilimlerini zayıflatır. Açık nüve yapısı manyetik devreyi “keser”: etkin geçirgenlik düşer, doyma sınırı ise kapalı nüvelere göre yukarı çekilir; böylece yük akımının ürettiği akı nüveyi doyurmaz. Buna karşılık yük akımının ve parazit akımının yarattığı kaçak alanlar kapalı nüveli şok bobinlerine göre çok daha güçlüdür. Çoğunun nüvesi laminasyonlu demir-silisyum sactır ve sargı, parazitik kapasiteyi düşürmek için bölmeli ya da tek katlı sarılır. [5]

Demir tozu halka nüveli şok bobinleri öncelikle diferansiyel mod parazitini zayıflatır; X kondansatörünün yetersiz kaldığı yerlerde kullanılır. Doymayı önlemek için düşük geçirgenlikli, kapalı bir demir tozu halka nüve taşırlar ve düşük frekanstaki diferansiyel mod zayıflatmasını artırmak için çoğunlukla akım dengelemeli şok bobinleriyle birlikte takılırlar. Çift sargılı sürümde diferansiyel mod etkisi anma endüktansının yaklaşık 3,5 katına karşılık gelir; ortak mod için en fazla bir sargının anma endüktansının yarısı etkilidir. Şebeke girişine seri bağlanan böyle bir indüktör düşük frekanslı harmonikleri de azaltır; gereken endüktans güçle hızla büyüdüğünden yüksek güçte onun yerini aktif güç faktörü düzeltme alır. [6] Bu devrenin bobini [PFC bobini rehberinde](https://www.ferritnuve.com/blog/pfc-bobini-nedir) anlatılır.

TDK'nın sinüs şoku belgesi üçüncü yolu gösterir: hem düşük kayıp hem yüksek akımda yüksek doyma sınırı gerektiğinde yüksek geçirgenlikli ferrit kullanılır, ancak ferrit büyük akımda doyacağı için nüveye hava aralığı açılır; aralık histerezis eğrisini yatırır ve nüve daha yüksek akımda doyar. [7] Aralığın etkisi [nüve doyması ve hava aralığı rehberinde](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi) ele alınır.

## RF şoku: radyo frekansı hatlarında yalıtım

RF şokları bir devre bölümünü radyo frekansından yalıtır. Coilcraft'a göre bu yalıtım olmadan anten verimi düşebilir, işaret kaybı oluşabilir ve RF gürültüsü devrenin başka bölümlerine karışabilir. Dar bir bandın engelleneceği yerlerde, örneğin el cihazlarındaki küçük işaretli yüksek frekans hatlarında, yüksek Q'lu seramik veya hava nüveli bobinler kullanılır. Düşük frekans kaybının önemli olduğu bir ses hattında ise ferrit nüveli parça tercih edilir: tepe empedansı daha düşüktür, ancak DC direnci seramik nüveli eşdeğerinin üçte biri ya da daha azdır. [2]

İkinci büyük kullanım alanı besleme (bias) şoklarıdır: RF hattına doğru akım verilmesi gerektiğinde indüktör, RF işaretini doğru akım kaynağından ayırır. Geniş bantta tek bir bobin yetmediğinde üç dört indüktör seri bağlanabilir, fakat DC kaybı artar. Seçimde belirleyici olan engellenecek frekans aralığıdır; ardından DC direnç, akım, boyut ve maliyet gelir. [2] Ferrit nüve daha az sarımla daha yüksek akım ve daha düşük DC direnç sağlar, ama endüktansın sıcaklıkla değişmesi, daha düşük Q ve doyma akımı sınırı gibi kısıtlar getirir; açık manyetik yapılı ferrit bobinler tam anma akımında bile doymaz. [3] Açık yapılı nüvelerin en bilineni [ferrit çubuk nüvedir](https://www.ferritnuve.com/blog/ferrit-cubuk-nuve-nedir).

## Ortak mod şoku: yük akımını görmeden gürültüyü engeller

TDK'ya göre kompakt elektrikli ve elektronik cihazlar ağırlıkla ortak mod paraziti üretir; güvenlik standartlarındaki kaçak akım sınırı Y kondansatörlerinin kapasitesini kısıtladığından, asimetrik olarak etkili yüksek endüktanslı şok bobinleri gerekir. Akım dengelemeli şok bobininde nüveye eşit sarım sayılı iki sargı sarılır ve bunlar, çalışma akımının bir sargıda oluşturduğu akı diğer sargıdakine zıt olacak biçimde bağlanır; iki akı birbirini götürür. Çalışma akımı nüveyi doyuramadığı için yüksek geçirgenlikli halka nüveler kullanılabilir ve sargı başına yüksek endüktans elde edilir. Çalışma akımı yalnızca kaçak endüktansı (anma değerinin yaklaşık yüzde biri) ve düşük omik direnci görür; bu yüzden diferansiyel mod bastırması zayıftır ve çoğu durumda simetrik bağlı kondansatörler ya da toz nüveli şok bobinleriyle birleştirilir. I nüveli şok bobinlerine göre aynı akımda daha yüksek endüktans, çok düşük kaçak alan ve daha küçük boyut sunar. [4]

Murata aynı yapıyı gürültü tarafından anlatır: tek nüveye sarılmış iki iletken dört uçlu bir parça oluşturur; ortak mod akımların akıları aynı yönde olduğundan parça indüktör gibi davranır, diferansiyel mod akımların akıları birbirini götürür. İki sonucu vardır: işaret ile gürültünün frekansı çakışsa bile yalnızca gürültü bastırılır ve büyük diferansiyel akımda nüve doymadığı için başarım düşmez. Gerçek parçalarda akının bir bölümü kaçar ve küçük bir diferansiyel mod endüktansı kalır. [8]

TDK bir uyarı ekler: şok bobininden geçen akımların vektörel toplamı sıfır olmalıdır. Anma akımının küçük bir yüzdesi bile başka bir yoldan, örneğin toprak bağlantısından dönerse dengeleme bozulur, nüve kısmen doyar ve endüktans düşer. Çift sargılı sürümler tek fazlı, üç ve dört sargılı sürümler üç fazlı cihazlar içindir. [4] Seçim değerleri [ortak mod şok bobini seçimi rehberinde](https://www.ferritnuve.com/blog/ortak-mod-sok-bobini-secimi), iki gürültü modunun tanımı [ortak mod ve diferansiyel mod gürültü rehberinde](https://www.ferritnuve.com/blog/ortak-mod-diferansiyel-mod-gurultu) bulunur; sözlükteki tanım için [ortak mod şok bobini](https://www.ferritnuve.com/sozluk#ortak-mod-sok-bobini) maddesine bakın.

## Nüve seçiminde şok türü neyi değiştirir?

- **Diferansiyel mod güç şoku:** yük akımının tamamı nüveyi mıknatıslar; düşük geçirgenlikli demir tozu halka ya da hava aralıklı ferrit gerekir. [6] [7]
- **Ortak mod şoku:** yük akımının akısı dengelenir; yüksek geçirgenlikli, aralıksız ferrit halka kullanılır ve [doyma](https://www.ferritnuve.com/sozluk#doyma) yalnızca dengesiz akımla gelir. [4]
- **RF şoku:** engellenecek frekans ve SRF belirleyicidir; dar bantta hava veya seramik, DC akım ve düşük direnç gerektiğinde ferrit tercih edilir. [2] [3]

## Artek’e şok bobini sorarken

Artek kataloğunda ortak mod şoklarında nüve olarak kullanılan ferrit toroidler (örneğin T 25 / 15 / 10 - CF199 ve T 36 / 23 / 15 - CF199), diferansiyel mod şokları için -26 ve -52 demir tozu toroidler (örneğin T 106 - 26 ve T 94 - 52) ve hava aralıklı şoklarda kullanılan EE ve ETD nüveler bulunur. Sarımlı şok bobini sipariş üzerine üretilir: [şok bobini imalatı](https://www.ferritnuve.com/ozel-uretim/sok-bobini-imalati). Talebinizde şunları paylaşın:

- Şokun görevi: şebeke girişi, DC güç hattı, RF hattı veya ortak mod bastırma.
- Hat akımı, varsa DC bileşen ve hat sayısı.
- Engellenecek frekans aralığı ve hedef endüktans veya empedans.
- Boyut sınırı, bağlantı biçimi ve istenen adet.

Katalogdaki [ferrit toroid nüveleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit&productTypes=TOROID) veya bilgilerinizle [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Şok bobini ile indüktör arasında fark var mı?

Parça olarak fark yoktur; şok bobini, istenmeyen frekansları engellemek amacıyla kullanılan indüktörün adıdır. Aynı bobin bir dönüştürücüde enerji depoluyorsa indüktör, bir hattaki yüksek frekanslı akımı boğuyorsa şok bobini olarak anılır. Adı görevini söyler, yapısını değil.

### RF şok bobini hangi frekansı en iyi engeller?

Kendi rezonans frekansına yakın frekansları. Empedans bu noktaya kadar frekansla artar, rezonansta en yüksek değerine ulaşır ve üzerinde düşer. Bu yüzden basit bir RF şoku, engellenecek gürültünün frekansına yakın bir rezonans frekansına sahip indüktör seçilerek belirlenir.

### Güç şoku için hangi nüve kullanılır?

Yük akımının tamamını taşıyan diferansiyel mod şoklarında doymaya dayanıklı nüveler kullanılır: laminasyonlu demir-silisyum I nüve, düşük geçirgenlikli demir tozu halka veya hava aralıklı ferrit. Yalnızca ortak mod gürültüyü engelleyen şoklarda ise yük akımının akısı dengelendiği için yüksek geçirgenlikli, aralıksız ferrit halka nüve kullanılır.

## Teknik kaynaklar

- [1] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [2] [Coilcraft: RF şok bobini olarak indüktörler (belge 945)](https://www.coilcraft.com/getmedia/7bfb1feb-2a4c-4896-9282-3db23ed33b09/Doc945_Inductors_as_RF_Chokes.pdf).
- [3] [Coilcraft: RF indüktör seçiminde temel parametreler (belge 671)](https://www.coilcraft.com/pdfs/doc671_Selecting_RF_Inductors.pdf).
- [4] [TDK Electronics: Şebeke şok bobinleri, akım dengelemeli halka nüveli şok bobinleri](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
- [5] [TDK Electronics: Şebeke şok bobinleri, I nüveli şok bobinleri](https://www.tdk-electronics.tdk.com/download/531434/c7690b80120c7cf7bfc54df3637bd0a6/pdf-icorechokes.pdf).
- [6] [TDK Electronics: Şebeke şok bobinleri, demir tozu halka nüveli şok bobinleri](https://www.tdk-electronics.tdk.com/download/531438/0840b63a052341a79dbe4dab7cfe3d0b/pdf-ringcorechokes.pdf).
- [7] [TDK Electronics: Şebeke şok bobinleri, sinüs şok bobinleri](https://www.tdk-electronics.tdk.com/download/531432/63f049fdbc1b86f2ba1a70732ae5c7c2/pdf-sinewavechokes.pdf).
- [8] [Murata: Gürültü önlemlerinin temelleri, 6. ders — ortak mod şok bobinleri](https://article.murata.com/en-us/article/basics-of-noise-countermeasures-lesson-6).
