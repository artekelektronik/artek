# Akım trafosu nedir, nasıl çalışır? Elektronik devrelerde akım ölçümü ve yük direnci

Akım trafosu, bir iletkendeki alternatif akımı sarım oranı kadar küçülten ve ölçüm devresini güç devresinden galvanik olarak yalıtan bir transformatördür. Elektronik devrelerde primer çoğunlukla nüvenin deliğinden bir kez geçen iletkendir; N sarımlı sekonderden primer akımının N'de biri kadar akım çıkar ve bu akım bir yük direncinde ölçülebilir bir gerilime dönüşür. Akım trafosu DC akımı ölçmez ve çalışırken sekonderi açık bırakılmamalıdır.

## Akım trafosu nedir, elektronikte nerede kullanılır?

Akım trafosu (İngilizce current transformer, kısaca CT), akımı doğrudan ölçmek yerine onun manyetik alanını bir sekonder sargıya aktaran bir ölçüm transformatörüdür. Coilcraft'a göre akım trafoları sinüs, üçgen, yamuk, doğrultulmuş veya darbe biçimindeki yüksek frekanslı akımı 1 A ile 100 A'nın üzerine kadar ölçmek için kullanılır ve bunu yaparken galvanik yalıtım da sağlar. [2] Anahtarlamalı güç kaynaklarında (SMPS) kontrol ve koruma kararları için ortalama veya tepe akımı izlerler. [2] Anahtarlamalı güç kaynağının yapısı için [SMPS rehberine](https://www.ferritnuve.com/blog/smps-nedir) bakın.

Pulse Electronics akım ölçümünü üç gruba ayırır: DC uygulamalar (örneğin akü izleme), 50/60 Hz şebeke uygulamaları ve 40 kHz'in üzerinde çalışan anahtarlamalı devreler. [5] Bu rehber üçüncü gruba, yani kart üzerindeki küçük ölçüm trafolarına odaklanır.

## Akım trafosu nasıl çalışır, akım trafosu oranı ne demektir?

Akım trafosunda sekonder akımı, primer akımının sarım oranına bölünmesine eşittir: primer tek sarımsa Is = Ip / N olur. [1] Coilcraft'ın verdiği bağıntı her transformatör için geçerlidir: Np / Ns = Is / Ip. [1] Örneğin 1:100 oranlı bir akım trafosunda primerden 10 A geçerken sekonderden 0,1 A akar.

Coilcraft iki yapıyı ayırır: devredeki bir telin nüvenin deliğinden geçerek primer olduğu “yalnızca sensör” tipi ve primeri (çoğunlukla tek sarım) kendi içinde bulunan trafo tipi. [1] Delikli tipte teli delikten birkaç kez geçirmek sarım oranını düşürür; her geçiş bir sarım sayılır. [1] Sarım saymanın ayrıntıları için [toroid bobin sarımı rehberine](https://www.ferritnuve.com/blog/toroid-bobin-sarimi) bakın. Pulse'un SMT akım trafosu serilerinde sunulan oranlar 1:20 ile 1:200 arasındadır. [5]

## Yük direnci (burden) nedir, çıkış gerilimi nasıl hesaplanır?

Yük direnci (İngilizce burden veya sonlandırma direnci), sekonder akımını ölçülebilir bir gerilime çeviren dirençtir. [2] Tek sarımlı primerde çıkış gerilimi V = Ip × Rb / N olur; Rb yük direnci, N sekonder sarım sayısıdır. [1][2] Aynı bağıntı ters çevrildiğinde gereken direnç Rb = N × V / Ip olarak bulunur. [1]

Varsayımsal değerlerle bir örnek:

- Ölçülecek tepe akım 10 A, akım trafosu oranı 1:100, en yüksek akımda istenen çıkış 1 V.
- Yük direnci: Rb = 100 × 1 V / 10 A = 10 Ω.
- Sekonder akımı: 10 A / 100 = 0,1 A; çıkış: 0,1 A × 10 Ω = 1 V.
- Aynı 1 V'u doğrudan seri bir ölçüm direnciyle (sönt) almak için 1 V / 10 A = 0,1 Ω gerekir. 10 A akarken bu direnç 10 W harcar; akım trafosunun yük direncinde harcanan güç 0,1 A × 1 V = 0,1 W'tır (sargı ve diyot kayıpları hariç).

Coilcraft'a göre akım trafoları yüksek akımı dirençli yöntemlerden daha az güç harcayarak ölçer. [2] Sarım oranı ile yük direnci birlikte seçilir: sekonder akımını küçük tutmak isteği ile yeterli çıkış gerilimi ihtiyacı dengelenmelidir. [1]

## Akım trafosunun sekonderi neden açık bırakılmaz?

Akım trafosunun sekonderi her zaman yük direncine bağlı ya da kısa devre edilmiş olmalıdır; çünkü primer akımı aktıkça sekonder bu akımı sürmeye çalışır ve yük kalkınca gerilim yükselir. Çıkış bağıntısı V = Ip × Rb / N bunu gösterir: yük direnci büyüdükçe aynı akım için gerilim de büyür. [1] Schneider Electric, şebeke tipi akım trafolarının içinden akım geçebilecekken sekonderin asla açık devre bırakılmaması gerektiğini, büyük nüveli trafolarda açık sekonderde 4000 V'a kadar gerilim ölçüldüğünü yazar. [6] Aynı kaynağa göre sekonderi açık kalmış bir akım trafosunun mıknatıslığı giderilmelidir, aksi halde doğruluğu düşebilir. [6]

Kart üzerindeki küçük trafolarda da durum aynıdır: Coilcraft, sekonderdeki aşırı gerilimi önlemek için Zener diyot kullanılabileceğini belirtir. [2] Yüksek sekonder gerilimi ayrıca nüvedeki akıyı artırır ve ölçümü doğrusallıktan çıkarır. [1]

## Akım trafosu DC akım ölçer mi? Hall sensörü ve sönt dirençle farkı nedir?

Hayır, akım trafosu DC veya çok düşük frekanslı akımı ölçemez; transformatör kuplajı yalnızca değişen akımı aktarır. [4] Texas Instruments bu nedenle, AC şebeke akımında anahtarın kesimde olduğu süreye ait akımın kaybolduğunu ve doğruluğun düştüğünü belirtir. [4] Üç yöntemin farkı şöyle özetlenebilir:

- **Sönt direnç:** Akımın direnç üzerindeki gerilim düşümünden ölçülmesidir (I = V / R). Coilcraft'a göre kaybı düşük tutmak için direnç küçük seçilir, bu yüzden gerilim küçük kalır ve çoğu zaman yükseltilmesi gerekir. [1] Ölçüm devresini güç devresinden kendi başına yalıtmaz.
- **Hall etkili sensör:** TI'ya göre manyetik alanı ölçtüğü için DC ve AC akımı ölçer; doğruluğu yüzde 1'e kadar iner ve SOIC-8 gibi küçük kılıflarda bulunur. [4]
- **Akım trafosu:** Yalnızca AC ölçer; TI karşılaştırmasında doğruluğu düşük ve birçok etkene bağlı olarak verilir, ancak tepe akım kontrolü ile aşırı akım korumasında iyi bir seçimdir. [4] Galvanik yalıtım sağlar ve 1 MHz'in üzerindeki frekanslarda kullanılabilir. [2]

## Akım trafosu hangi frekanslarda çalışır?

SMPS için tasarlanmış bir akım trafosu kilohertz mertebesinin üzerinde çalışır; 50/60 Hz için ayrı bir tasarım gerekir. Pulse'a göre nüvenin doymasını belirleyen primer akımının büyüklüğü değil, sekonder geriliminin sarım sayısına ve frekansa oranıdır; frekans kilohertzin altına inmedikçe doyma sorun olmaz, ama bu yüzden anahtarlamalı güç için yapılmış akım algılama trafoları 50/60/400 Hz uygulamalarında kullanılamaz. [5] Üst sınırı Coilcraft, ölçüm hatasının ve faz açısının ilgili frekansta ne kadar tolere edilebildiğine bağlar. [2]

## SMPS'te nüve sıfırlama ve görev oranı sınırı nedir?

Tek yönlü akım darbesi ölçen bir akım trafosunda nüve her darbeden sonra sıfırlanmalıdır; aksi halde akı her periyotta birikir ve nüve doyar. [2][3] TI'nın (Unitrode) DN-41 tasarım notuna göre bu sorun özellikle boost gibi tek uçlu devrelerde ortaya çıkar; nüve doyarsa aşırı akım koruması kaybolur, akım modu kontrolde regülasyon da kaybolur ve aşırı gerilim oluşabilir. [3] Coilcraft daha da tehlikeli bir sonucu anlatır: doyan trafo akımı olduğundan düşük gösterir, kontrolcü akımı artırır ve devre zarar görebilir. [2]

- **Diyotla sıfırlama:** Sekondere seri bir diyot, nüve akısını her periyotta sıfıra getirir; Coilcraft bunu yüksek görev oranlı uygulamalar için önerir. [2]
- **Kendiliğinden sıfırlamanın sınırı:** DN-41'e göre yüzde 50'nin üzerindeki görev oranında nüvede tam sıfırlama için yeterli enerji kalmayabilir; görev oranı yüzde 100'e yaklaştıkça durum kötüleşir. [3]
- **Zorlamalı sıfırlama:** Ayrı bir besleme üzerinden sıfırlama akımı veren basit devrelerle yüzde 90'ın üzerinde görev oranına ulaşılabilir. [3]

Sarım sayısı arttıkça kaçak endüktans ve sargı kapasitansı da artar; DN-41'e göre kapasitans fazla olursa sıfırlama bir sonraki darbeye kadar tamamlanamaz. [3]

## Akım trafosunun doğruluğu ve faz hatası neye bağlıdır?

Akım trafosunun doğruluğu, sekonderdeki akım dalga şeklinin darbe boyunca ne kadar “sarktığına” bağlıdır ve bu sarkmayı mıknatıslanma endüktansı belirler. [2][3] Coilcraft'a göre hata yüzdesi trafonun özelliklerine ve çalışma koşullarına bağlıdır, sabit bir değer değildir; sekonder mıknatıslanma endüktansı tipik olarak ±%20 toleranslıdır. [2] DN-41, endüktans ne kadar yüksekse sarkmanın o kadar az olduğunu ve sarkmanın eğim kompanzasyonuna ters yönde etki ettiğini belirtir. [3]

Mıknatıslanma endüktansı nüvenin AL değeri ve sarım sayısının karesiyle büyür; hesap için [AL değeri ve sarım sayısı rehberine](https://www.ferritnuve.com/blog/al-degeri-sarim-sayisi-hesabi) bakın. Coilcraft'a göre aynı kılıfta daha yüksek sarım oranı daha yüksek doğruluk ve daha düşük akı yoğunluğu sağlar. [2] Yük direnci de etkilidir: Coilcraft'ın seçim aracı en yüksek akı yoğunluğunu çıkış gerilimi, görev oranı, sarım sayısı ve frekanstan hesaplar ve çoğu akım sensöründe 2000 gauss (0,2 T) aşılırsa çıkışın doğrusallıktan çıktığını belirtir. [1] Aynı akımda daha büyük yük direnci daha yüksek çıkış gerilimi, dolayısıyla daha yüksek akı demektir.

## Akım trafosu için nüve nasıl seçilir?

Yüksek frekanslı akım trafolarında nüve ferrittir; TI, akım trafosunu küçültmenin ferrit nüve gerektirdiği için kolay olmadığını belirtir. [4] Delikli tipte nüve çoğunlukla bir ferrit toroiddir; seçim ölçüleri için [ferrit toroid nüve seçimi rehberine](https://www.ferritnuve.com/blog/ferrit-toroid-nuve-secimi), malzemenin endüktansa etkisi için [manyetik geçirgenlik rehberine](https://www.ferritnuve.com/blog/manyetik-gecirgenlik-nedir) bakın.

50/60 Hz sayaç akım trafolarında ise öncelik farklıdır. VACUUMSCHMELZE, bu trafoların en yüksek geçirgenlikte ve doğrusallıkta nüve malzemesi gerektirdiğini ve nanokristal VITROPERM alaşımlarıyla yapıldığını yazar. [7]

## Sayaç ve pano akım trafosu ile elektronik akım trafosu arasındaki fark nedir?

Sayaç ve pano akım trafoları şebeke frekansında sayaç veya röle besler; elektronik akım trafoları ise kart üzerinde kilohertzlerle megahertzler arasında kontrol ve koruma sinyali üretir. VACUUMSCHMELZE'nin sayaç akım trafoları 6 A ile 200 A arasında, 1:2500'e varan oranlarla verilir; üretici geniş sıcaklık aralığında düşük genlik ve faz hatasını öne çıkarır. [7] Schneider Electric'in tarif ettiği pano akım trafolarında sekonder bir sayaç veya röleye bağlanır, bakım sırasında kısa devre blokları kullanılır. [6]

## Artek’te projenize özel akım trafosu üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapmaktadır. Projenize özel transformatör ve bobin üretimi kapsamında akım transformatörleri de üretilir; ferrit nüve ve karkas tedariği üretimle aynı çatı altında yürütülür. Teklif en geç 2 gün içinde verilir; minimum adet yoktur, adet işe göre belirlenir. Ücretli numune onaylandıktan sonra seri üretime geçilir.

Akım trafosu talebinizde şunları belirtin:

- Ölçülecek primer akım aralığı (en düşük, nominal, tepe) ve dalga şekli: sinüs, darbe, tek yönlü veya çift yönlü; SMPS'te en yüksek görev oranı.
- Çalışma veya anahtarlama frekansı aralığı.
- Sarım oranı ya da istenen çıkış: en yüksek akımda kaç volt, hangi yük direnciyle; varsa sıfırlama devresi.
- Primer ile sekonder arasında gereken yalıtım gerilimi ve yalıtım düzeyi.
- Primerin biçimi (trafoya sarılı primer veya delikten geçen iletken), montaj şekli ve en büyük ölçüler.
- Numune adedi ve öngörülen seri adet.

Ayrıntılar için [özel üretim sayfasına](https://www.ferritnuve.com/ozel-uretim) ve [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir veya [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact). Aşağıda listelenen katalog ürünleri ferrit nüvelerdir, tamamlanmış akım trafoları değildir.

## Sık sorulan sorular

### Akım trafosu DC akım ölçer mi?

Hayır. Transformatör kuplajı yalnızca değişen akımı aktardığı için akım trafosu DC veya çok düşük frekanslı akımı ölçemez. [4] DC akım için sönt direnç veya Hall etkili sensör kullanılır; Hall sensörleri hem DC hem AC akımı ölçebilir. [4]

### Akım trafosunun sekonderi açık kalırsa ne olur?

Primerden akım geçerken sekonder açık kalırsa sekonder gerilimi tehlikeli değerlere çıkabilir; büyük nüveli şebeke akım trafolarında 4000 V'a kadar ölçülmüştür. [6] Bu yüzden sekonder her zaman bir yük direncine bağlı ya da kısa devre edilmiş olmalı, açık kalmış bir trafonun mıknatıslığı giderilmelidir. [6]

### 1:100 oranlı akım trafosu ne anlama gelir?

Primer tek sarım, sekonder 100 sarımdır; sekonder akımı primer akımının yüzde biri kadardır. [1] Örneğin primerde 10 A akarken sekonderden 0,1 A akar ve bu akım 10 ohmluk bir yük direncinde 1 V çıkış verir.

## Teknik kaynaklar

- [1] [Coilcraft: Akım sensörü ve akım trafosu seçimi](https://www.coilcraft.com/getmedia/5ecee9c4-03af-4088-b536-9c1f4d7afccc/Doc1288_Current_sensor_selection.pdf).
- [2] [Coilcraft: Anahtarlamalı güç kaynakları için akım algılama trafoları](https://www.coilcraft.com/getmedia/eea4f36a-4c91-4fd4-91af-754ac30a6f66/Doc1723_Current_Sense_Transformer_SMS.pdf).
- [3] [Texas Instruments (Unitrode) DN-41: Akım trafosunun çalışma aralığını genişletmek](https://www.ti.com/lit/pdf/slua174).
- [4] [Texas Instruments: Telekom doğrultucularında ve sunucu güç kaynaklarında Hall etkili akım sensörleri](https://www.ti.com/lit/pdf/sszt306).
- [5] [Pulse Electronics: Anahtarlamalı güç uygulamaları için SMT akım algılama trafoları (broşür, Mouser kopyası)](https://mouser.com/pdfDocs/currentsenseoverview.pdf).
- [6] [Schneider Electric: Akım trafosu kısa devre blokları ve açık sekonderin tehlikeleri](https://www.se.com/us/en/faqs/FA125574).
- [7] [VACUUMSCHMELZE: Sayaçlar için akım trafoları](https://vacuumschmelze.com/products/inductive-components-and-cores/current-transformers).
