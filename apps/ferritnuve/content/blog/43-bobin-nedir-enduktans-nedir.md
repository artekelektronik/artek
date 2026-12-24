# Bobin (indüktör) nedir, endüktans nedir? Henry, AL değeri, doyma akımı ve Q

Bobin ya da indüktör, bir iletkenin sarılmasıyla yapılan, içinden geçen akımdaki değişime karşı koyan ve enerjiyi manyetik alanında depolayan devre elemanıdır. Bu karşı koyma özelliğine endüktans denir; birimi henry'dir (H). Bir bobini seçerken endüktansın yanında DC direnci, anma ve doyma akımı, öz rezonans frekansı ve Q değeri birlikte okunur.

## Endüktans nedir, nasıl tanımlanır?

Endüktans, bir devre elemanının akım değişimine karşı koyma eğilimidir; nüve malzemesi, nüvenin biçimi ve boyutu, sarım sayısı ve bobinin biçimi değerini etkiler. Bobinin uçlarındaki gerilim V = L × di/dt ile verilir. [1] Akım saniyede 1 amper değişirken uçlarda 1 volt oluşuyorsa endüktans 1 henry'dir. Elektronikte çoğunlukla milihenry (1 mH = 1000 µH), mikrohenry ve nanohenry (1 nH = 0,001 µH) kullanılır.

Alternatif akımda bobin, frekansla artan bir direnç gibi davranır. Bu endüktif reaktans XL = 2πfL ile hesaplanır. [1] Aynı bobinin reaktansı 1 MHz'de 1 kHz'dekinin bin katıdır; bobinin filtre olarak kullanılmasının temeli budur.

**Hesap örneği:** 100 µH'lik ideal bir bobin için:

- Uçlarına 5 µs boyunca 12 V uygulanırsa akım 12 × 5 / 100 = 0,6 A artar.
- Reaktansı 1 kHz'de yaklaşık 0,63 Ω, 100 kHz'de yaklaşık 63 Ω'dur.
- 2 A akarken depoladığı enerji ½ × 100 µH × 2² = 200 µJ'dür.

## Sarım sayısı ve AL değeri endüktansı nasıl belirler?

Endüktans, manyetik yolun permeansı ile sarım sayısının karesinin çarpımıdır; permeans, tek sarımın endüktansına eşittir. [2] Nüve üreticileri bu değeri AL olarak verir ve N sarım için L = AL × N² olur. [3] Sarım sayısı iki katına çıkarsa endüktans dört katına çıkar. Örnekler [AL değeriyle sarım sayısı rehberinde](https://www.ferritnuve.com/blog/al-degeri-sarim-sayisi-hesabi), nüve malzemesinin etkisi [manyetik geçirgenlik rehberinde](https://www.ferritnuve.com/blog/manyetik-gecirgenlik-nedir).

## Bobin enerjiyi nerede depolar?

Bobinde depolanan enerji W = ½ × L × I² ile hesaplanır; akım iki katına çıkınca enerji dört katına çıkar. Yüksek geçirgenlikli nüvenin kendisi önemli miktarda enerji depolayamaz; enerji, nüveyle seri duran manyetik olmayan aralıkta depolanır. [2] Demir tozu gibi toz nüvelerde bu aralık, parçacıkların arasına dağılmıştır. [5] Ayrıntılar [nüve doyması ve hava aralığı rehberinde](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi).

Hava nüveli bobinde enerji yoğunluğu sarımın içinde yüksektir, ancak dışarıdaki zayıf alan geniş bir hacme yayıldığı için orada da hatırı sayılır enerji depolanır. [2] Bkz. [hava nüveli bobin nedir](https://www.ferritnuve.com/blog/hava-nuveli-bobin-nedir).

## Bobin ile transformatör arasındaki fark nedir?

İkisinde de sargı ve çoğunlukla nüve bulunur, ama amaçları farklıdır. Transformatör enerjiyi girişten çıkışa anında aktarır; depoladığı enerji istenmeyen bir etkidir. Bobin ise enerjiyi depolayıp geri vermek için yapılır. Flyback transformatörü bu ayrımda bobin tarafındadır: enerjiyi önce depolar, sonra çıkışa verir. [2] Transformatörün çalışması [transformatör nedir rehberinde](https://www.ferritnuve.com/blog/transformator-nedir-nasil-calisir) anlatılır.

## Veri sayfasındaki değerler: DCR, anma akımı, doyma akımı, SRF ve Q

- **DCR (DC direnci):** Sargının alternatif akım yokken ölçülen direncidir, genellikle en büyük değer olarak verilir. Doğru akımdaki bakır kaybı DCR × I² kadardır. [1]
- **Anma akımı (Irms):** Bobinde belirli bir sıcaklık artışına yol açan akımdır. DCR'ye ve bobinin ısıyı atma yeteneğine bağlıdır, nüvenin manyetik özellikleriyle ilgili değildir. [1] Sınır üreticiye göre değişir; örneğin Coilcraft güç bobinlerinde tipik olarak 40 °C, çip bobinlerde 15 °C artışı esas alır. [4]
- **Doyma akımı (Isat):** Endüktansı, DC akım yokken ölçülen değerine göre belirli bir yüzde düşüren DC akımdır. Yaygın sınırlar %10 ve %20'dir. Demir tozu nüvede endüktans, ferrite göre çok daha kademeli düşer. [1]
- **SRF (öz rezonans frekansı):** Sarımın dağılmış kapasitesinin endüktansla rezonansa girdiği frekanstır; üzerinde kapasitif davranış baskın olur. [1]
- **Q (kalite faktörü):** Endüktif reaktansın etkin dirence oranıdır. Etkin direnç başlıca telin DC direnci, nüve kaybı ve deri etkisinden oluşur; frekansa bağlı olduğu için Q değeri test frekansıyla birlikte verilir. [1]

Bazı bobinlerde Isat, Irms'den düşüktür ve önce nüve doyar; birçoğunda ise Isat daha yüksektir ve sınırı ısınma koyar. [4] Seçimde tepe akımını Isat, efektif akımı Irms ile karşılaştırın.

## Nüve seçimi bobini nasıl etkiler?

Aynı biçim, boyut ve sargıda daha yüksek geçirgenlikli nüve daha yüksek endüktans verir. [1] Karşılığında nüve, doyma ve kayıp sınırlarını getirir: ferritin doyma akı yoğunluğu yaklaşık 0,3 T, metal tozu nüvelerinki yaklaşık 0,8 T'dir; ancak toz nüvelerin kaybı yüksek anahtarlama frekanslarında daha fazladır. [5]

Nüvenin biçimi de önemlidir. Toroid, E ve çoğu pot nüve kapalı manyetik yollu sayılır; çubuk ve ekransız makara nüveler açık yolludur. [1] Açık yolda alan çevreye yayılır, bu yüzden yakındaki hassas devreler hesaba katılmalıdır. Seçim için [ferrit ve demir tozu toroid karşılaştırmasına](https://www.ferritnuve.com/blog/ferrit-demir-tozu-toroid), [ferrit çubuk nüve](https://www.ferritnuve.com/blog/ferrit-cubuk-nuve-secimi) ve [makara tipi ferrit nüve](https://www.ferritnuve.com/blog/makara-ferrit-nuve-secimi) rehberlerine bakın.

## Bobin türleri ve kullanım yerleri

- **Filtre (düzleştirme) bobini:** Enerji depolama yeteneğini akımı düzleştirmek için kullanır. [2]
- **PFC bobini:** Güç faktörü düzeltme katında çalışır; bkz. [PFC bobini nedir](https://www.ferritnuve.com/blog/pfc-bobini-nedir).
- **Şok bobini ve ortak mod şok bobini:** Parazit akımlarını bastırır; farklar [ferrit boncuk, şok bobini ve ortak mod bobin rehberinde](https://www.ferritnuve.com/blog/ferrit-boncuk-sok-bobini-farki).
- **RF bobini:** Seramik gövdeli, hava nüveli diye anılan bobinler; düşük endüktans, çok düşük nüve kaybı ve yüksek Q istenen yüksek frekans uygulamalarında kullanılır. [1]

## Artek’te projenize özel bobin ve indüktör üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar. Toroid ve çubuk nüveli indüktörler, ortak mod şok bobinleri ve hava nüveli bobinler projenize özel üretilir. Teklif en geç 2 gün içinde verilir, minimum adet yoktur; ücretli numune onaylandıktan sonra seri üretime geçilir. Teknik ekibimizin talebinizi değerlendirebilmesi için şunları belirtin:

- Hedef endüktans, toleransı ve ölçüm frekansı.
- Sürekli (RMS) akım, tepe akımı ve izin verilen endüktans düşüşü.
- Çalışma frekansı ve dalga biçimi.
- Ortam sıcaklığı, izin verilen sıcaklık artışı ve soğutma koşulu.
- Boyut ve montaj sınırları, bağlantı biçimi.
- Numune adedi ve öngörülen seri adet.

Hazırlık için [özel indüktör teklif rehberine](https://www.ferritnuve.com/blog/ozel-induktor-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Bobin ile indüktör aynı şey midir?

Evet. Türkçede bobin günlük addır, indüktör ise devre elemanının teknik adıdır. Şok bobini ve filtre bobini gibi adlar aynı elemanın kullanım yerini anlatır. Bobin sözcüğü bazen yalnızca sarımın kendisi için, örneğin bir transformatörün sargısı için de kullanılır.

### Endüktans neye bağlıdır?

Nüve malzemesine, nüvenin biçimine ve boyutuna, sarım sayısına ve bobinin biçimine bağlıdır. Nüveli bobinde endüktans sarım sayısının karesiyle artar; sarım iki katına çıkarsa endüktans dört katına çıkar.

### Bobin doğru akımda nasıl davranır?

Akım sabitlendiğinde değişim olmadığı için bobinin uçlarında endüktans kaynaklı gerilim kalmaz; bobin yalnızca telinin direnci kadar direnç gösterir. Etkisi akım değişirken, yani devre açılırken, kapanırken veya akım dalgalanırken ortaya çıkar.

### Bobinin birimi nedir?

Bobinin endüktansı henry (H) ile ölçülür. 1 henry 1000 milihenry (mH), 1 milihenry 1000 mikrohenry (µH), 1 mikrohenry de 1000 nanohenry (nH) eder.

## Teknik kaynaklar

- [1] [Vishay: İndüktör ve manyetik ürün terimleri (belge 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [2] [Texas Instruments: Anahtarlamalı güç kaynakları için manyetik tasarım, 1. bölüm (SLUP123)](https://www.ti.com/lit/ml/slup123/slup123.pdf).
- [3] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [4] [Coilcraft: Akım ve sıcaklık anma değerleri (Doc 361)](https://coilcraft.com/pdfs/Doc361_Current_Temp.pdf).
- [5] [Texas Instruments: Manyetik nüve özellikleri (SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
