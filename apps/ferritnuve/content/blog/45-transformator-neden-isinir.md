# Transformatör ve bobin neden ısınır? Sıcaklık artışı, yalıtım sınıfı ve soğutma

Transformatör ve bobin, nüvede ve sargılarda oluşan kayıpların ısıya dönüşmesiyle ısınır. Sıcaklık artışı, kayıp gücün (W) ısıl dirençle (°C/W) çarpımıdır; 2 W kayıp ve 24 °C/W ısıl direnç yaklaşık 48 °C artış demektir. İzin verilen sınırı çoğunlukla nüve değil, tel emayesi, karkas ve bant gibi yalıtım malzemelerinin ısıl sınıfı belirler.

## Isı nereden gelir? Nüve ve sargı kayıpları

İki kaynak vardır. Nüve kaybı, nüvedeki alternatif manyetik alandan doğar; frekansa ve toplam akı salınımına bağlıdır ve histerezis, girdap akımı ve artık kayıplardan oluşur. [2] Sargı kaybı ise telin direncinden gelir: akımın karesi ile direncin çarpımıdır (I²R) ve ısıya dönüşür. [2]

Yüksek frekansta deri ve yakınlık etkileri telin AC direncini DC direncinin üzerine çıkarır. [4] Nüvenin kayıpla sınırlandığı anahtarlama frekanslarında toplam kayıp, nüve kaybı sargı kaybına yaklaşık eşit ya da ondan biraz küçük olduğunda en düşük düzeydedir. [1] Kayıp türlerinin ayrıntısı [histerezis, çekirdek ve bakır kaybı rehberinde](https://www.ferritnuve.com/blog/histerezis-cekirdek-kaybi-bakir-kaybi), yüksek frekanstaki tel kaybı [deri etkisi ve litz teli rehberindedir](https://www.ferritnuve.com/blog/deri-etkisi-litz-teli).

Isınma kendi kendini de besler: bakırın DC direnci 25 °C'nin üzerindeki her derece için yaklaşık yüzde 0,385 artar. [5] Sargı 25 °C'den 100 °C'ye çıktığında direnç 1 + 0,00385 × 75 ≈ 1,29 katına ulaşır; aynı akımda DC bakır kaybı da yaklaşık yüzde 29 büyür.

## Sıcaklık artışı nasıl hesaplanır?

Bağıntı basittir: ΔT = RT × PL. Zor olan, ısıl direnci (RT) bilmektir. RT iki bileşenden oluşur: ısı kaynaklarından yüzeye iç direnç ve yüzeyden ortama dış direnç. Doğal konveksiyonda dış direnç belirgin biçimde büyüktür; montaj biçimi ve çevredeki hava akışı onu değiştirir. [1]

Anahtarlamalı güç kaynağı transformatörleri için kaba bir kural vardır: doğal konveksiyonda dış ısıl direnç, 800 °C·cm²/W değerinin montaj yüzeyi dışındaki toplam yüzey alanına bölümüdür. ETD ve EC nüvelerde bu alan pencere alanının yaklaşık 22 katı olduğundan dış direnç yaklaşık 36 / AW °C/W olur (AW: cm² cinsinden pencere alanı). [1]

**Örnek (varsayımsal değerler):** Pencere alanı 1,5 cm² olan bir ETD nüvede dış direnç yaklaşık 36 / 1,5 = 24 °C/W'tır.

- Toplam kayıp 2 W ise artış yaklaşık 48 °C, 40 °C ortamda iç sıcaklık yaklaşık 88 °C olur.
- Kayıp 3 W'a çıkarsa artış 72 °C'ye, iç sıcaklık yaklaşık 112 °C'ye ulaşır.

Tüketici ve endüstri uygulamalarında 40–50 °C artış ve en yüksek 100 °C iç sıcaklık kabul edilebilir sayılır; [1] ikinci durumda kaybı azaltmak veya bir büyük nüveye geçmek gerekir. Hesap iç ısıl direnci ihmal ettiği için yalnızca başlangıç değeridir.

Üretici verilerindeki sıcaklık artışları da farklı koşulları anlatır. Bobinlerde Irms çoğu zaman, parçayı durgun havada 25 °C ortamın 40 °C üzerine çıkaran akımdır; çip bobinlerde bu sınır tipik olarak 15 °C'dir. [5] Bir toroid trafo üreticisinin standart ürünleri ise anma yükünde 60–70 °C artış için tasarlanır. [6] Karşılaştırma yaparken artışın hangi ortam sıcaklığında tanımlandığına bakın.

## En sıcak nokta neresidir?

En sıcak nokta, sargıların ortasındaki nüve yüzeyidir. Bakır ısıyı iyi iletir, ancak sargı içindeki yalıtım ve boşluklar ısıl direnci yükseltir. [1] Bu yüzden dış yüzeyde ölçülen sıcaklık içteki sıcaklığı olduğundan düşük gösterir.

Tasarım aşamasında son kontrol, prototipte orta bacağın ortasına yakın sıcak noktaya yapıştırılmış bir termokuplla yapılır. [1] Bu, laboratuvarda yetkin personelin yapacağı bir ölçümdür; çalışan veya şebekeye bağlı bir cihazı açarak sıcaklık ölçmeyin.

## Sıcaklık sınırını ne belirler? Yalıtım sınıfı

IEC 60085, elektrik yalıtım malzemelerinin ve yalıtım sistemlerinin ısıl dayanımını değerlendirme ölçütlerini ve ısıl sınıf atama yöntemini belirler. [7] Örneğin aynı ETD 39 karkasının bir sürümü F sınıfıdır ve en yüksek 155 °C'de, diğeri H sınıfıdır ve en yüksek 180 °C'de çalışır. [10]

Emaye telde sıcaklık indeksi, IEC 60172'ye göre 20.000 saatlik ömür için belirlenir. Bir üreticinin 155 sınıfı telinde bu indeks 158 °C'dir ve delinme gerilimi 155 °C'de yüzde 25 azalır. [8] Yani sınıf bir anlık erime noktası değil, uzun süreli ömür ölçüsüdür. Ayrıntılar [bobin teli seçimi rehberindedir](https://www.ferritnuve.com/blog/bobin-teli-secimi).

Nüve kaplaması da sınır koyar: Magnetics'in ferrit toroidlerinde naylon kaplama 155 °C'ye, epoksi kaplama 200 °C'ye kadar dayanır. [9]

## Ferrit nüvede sıcaklığın etkisi

Güç ferritinde kayıp sıcaklıkla düz bir çizgi izlemez. En düşük kayıp, ikincil geçirgenlik maksimumunun bulunduğu sıcaklıkta oluşur. [3] Bu nokta malzemeye göre değişir: Magnetics P malzemesinde 90–110 °C, R malzemesinde 80–100 °C'dir. Nüve bu noktanın ötesinde çalışacak biçimde tasarlanırsa ısındıkça kaybı artar ve ısıl kaçak riski doğar. [9]

Curie sıcaklığının üzerinde ferrit manyetik özelliğini yitirir ve bağıl başlangıç geçirgenliği 1'e düşer; sıcaklık inince özellik geri gelir. [3] P ve R malzemelerinde bu sıcaklık 210 °C'dir. [9] Pratikte yalıtım sınıfı ve artan kayıplar tasarımı çoğunlukla bu noktadan önce sınırlar. Doyma akı yoğunluğu da ısındıkça düştüğünden [9] akım payı sıcak koşula göre bırakılmalıdır; bkz. [nüve doyması ve hava aralığı rehberi](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi).

## Isınma nasıl azaltılır?

- **Bir büyük nüve seçmek:** 40–50 °C artış kabul edilebilir olsa bile, daha düşük kayıp ve daha iyi verim için daha akıllıca olabilir. [1]
- **Kayıpları dengelemek:** Sarım sayısı artırılınca akı salınımı ve nüve kaybı azalır, sargı kaybı büyür; hedef iki kaybı yaklaşık eşitlemektir. [1]
- **Telin direncini düşürmek:** Pencereye sığdığı ölçüde daha büyük bakır kesiti, yüksek frekansta ise ince paralel teller veya litz teli kullanılır. [4]
- **Soğutmayı iyileştirmek:** Zorlamalı hava dış ısıl direnci çok küçük değerlere indirebilir; dar kabin ve çevredeki yüksek parçalar ise artırır. [1]
- **Ortamı doğru belirtmek:** Boyut seçiminde ortam sıcaklığı ve montaj yerinin ısı atma özelliği hesaba katılır. [6]

## Artek’te projenize özel transformatör ve bobin üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar; SMPS transformatörleri, 50/60 Hz saclı güç transformatörleri, izolasyon ve akım transformatörleri, ortak mod şok bobinleri ile toroid, çubuk ve hava nüveli bobinler 1 W ile 10 kVA arasında projenize özel üretilir. Teklif en geç 2 gün içinde verilir; ücretli numune onaylandıktan sonra seri üretime geçilir. Teknik ekibimizin talebinizi değerlendirebilmesi için şunları belirtin:

- En yüksek ortam sıcaklığı ve montaj yeri: açık hava, kapalı kabin veya baskılı devre üzeri.
- Soğutma: doğal konveksiyon, zorlamalı hava veya soğutucuya montaj.
- İzin verilen sıcaklık artışı veya istenen yalıtım sınıfı.
- Çalışma süresi: sürekli, aralıklı; varsa tepe yükün süresi.
- Giriş ve çıkış değerleri, frekans ve güç.
- Numune adedi ve öngörülen seri adet.

Hazırlık için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Transformatör ne kadar ısınabilir?

Anahtarlamalı güç kaynağı transformatörlerinde 40–50 °C sıcaklık artışı ve en yüksek 100 °C iç sıcaklık tüketici ve endüstri uygulamalarında kabul edilebilir sayılır. Kesin sınır tasarıma bağlıdır: ortam sıcaklığı ile sıcaklık artışının toplamı, yalıtım malzemelerinin ısıl sınıfını aşmamalıdır. Yanık kokusu, duman veya renk değişimi varsa cihazın enerjisi kesilmeli ve yetkili servise başvurulmalıdır.

### Transformatör ısınınca verimi düşer mi?

Sargı tarafında evet: bakırın direnci sıcaklıkla arttığı için aynı akımda kayıp büyür. Güç ferritinde ise nüve kaybı belirli bir sıcaklıkta en düşüktür, bu noktanın altında ve üstünde artar. Toplam etki, iki kaybın çalışma sıcaklığındaki payına bağlıdır.

### Ferrit nüve çok ısınırsa bozulur mu?

Curie sıcaklığının aşılması ferriti kalıcı olarak bozmaz; nüve soğuyunca manyetik özellikleri geri gelir. Buna karşılık ferrit bir seramiktir ve hızlı sıcaklık değişiminde çatlayabilir. Aşırı sıcaklıkta kaplama, karkas ve tel yalıtımı da zarar görebilir.

### Yalıtım sınıfı F veya H ne demek?

Harfler, yalıtım malzemesinin ısıl sınıfını gösterir: F sınıfı 155 °C, H sınıfı 180 °C içindir. Transformatörde karkas, tel emayesi ve bantlar birlikte değerlendirilir; yalnızca telin H sınıfı olması bütün transformatörü H sınıfı yapmaz.

## Teknik kaynaklar

- [1] [Texas Instruments: Güç transformatörü tasarımı (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [2] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [3] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [4] [Texas Instruments: Sargılar ve manyetik alan davranışı (SLUP125)](https://www.ti.com/lit/ml/slup125/slup125.pdf).
- [5] [Coilcraft: Akım ve sıcaklık anma değerleri (belge 361)](https://coilcraft.com/pdfs/Doc361_Current_Temp.pdf).
- [6] [Talema: Toroid trafo tasarımında 12 adım](https://talema.com/12-steps-for-designing-toroidal-transformers/).
- [7] [IEC: IEC 60085:2007 — Elektrik yalıtımı, ısıl değerlendirme ve sınıflandırma](https://webstore.iec.ch/en/publication/666).
- [8] [Elektrisola: Emaye bakır tel üretim programı ve teknik veriler](https://www.elektrisola.com/Download/Enamelled%20wire_eng.pdf).
- [9] [Magnetics: Manyetik nüvelerle yüksek sıcaklıkta tasarım (CG-06)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/General%20Information/CG-06.pdf?ext=.pdf).
- [10] [TDK: ETD 39/20/13 nüve ve aksesuar verileri](https://www.tdk-electronics.tdk.com/inf/80/db/fer/etd_39_20_13.pdf).
