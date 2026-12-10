# Ortak mod ve diferansiyel mod gürültü nedir? Fark ne, hangisi nasıl bastırılır?

Ortak mod ve diferansiyel mod gürültü, iletkenler üzerinden taşınan parazitin akım yoluna göre ayrılan iki bileşenidir. Diferansiyel mod gürültü akımı, çalışma akımı gibi bir iletkenden gidip diğerinden döner; ortak mod gürültü akımı ise bütün iletkenlerde aynı yönde akar ve toprak, gövde veya parazitik kapasitans üzerinden kaynağına döner. Yolları farklı olduğu için iki bileşen farklı filtre elemanlarıyla bastırılır.

## Ortak mod ve diferansiyel mod akım hangi yoldan akar?

TDK'ya göre topraktan yalıtılmış (yüzer) bir parazit kaynağı ağırlıklı olarak [diferansiyel mod](https://www.ferritnuve.com/sozluk#diferansiyel-mod) girişim yayar: akım, hat akımı gibi bir iletkenden etkilenen cihaza gider, diğerinden kaynağa döner. Kaynaktaki ve etkilenen cihazdaki parazitik kapasitanslar veya bilinçli toprak bağlantıları ise toprak devresinde de bir akım oluşturur; bu [ortak mod](https://www.ferritnuve.com/sozluk#ortak-mod) akım iki iletkenden birlikte gider ve toprak üzerinden döner. [1]

Murata'nın anlatımıyla diferansiyel mod akımları eşit ve zıt yönlüdür, toplamları sıfırdır; ortak mod akımları aynı yöndedir. Her iletkendeki gerçek akım bu iki bileşenin toplamıdır. [2]

## Anahtarlamalı güç kaynağında her mod nereden doğar?

Texas Instruments iki modu kaynağına göre ayırır:

- **Diferansiyel mod akım kaynaklıdır:** Anahtarlamanın kendisinden doğar. Sürekli iletim modundaki bir buck dönüştürücü, harmonik bakımından zengin, yamuk biçimli bir akım çeker; giriş kondansatörünün eşdeğer seri endüktansı ve direnci nedeniyle bu harmoniklerin bir bölümü besleme akımında diferansiyel mod gürültü olarak görünür. [3]
- **Ortak mod gerilim kaynaklıdır:** Yalıtımsız dönüştürücüde ana neden, anahtarlama düğümündeki hızlı gerilim değişimidir (dv/dt). MOSFET gövdesinin, soğutucunun ve anahtarlama düğümü bakırının parazitik kapasitansı üzerinden toprağa bir yer değiştirme akımı akar. Flyback gibi yalıtımlı dönüştürücülerde buna trafonun sargılar arası kapasitansı eklenir. [3]

Frekans dağılımı da buna uyar. TDK'ya göre diferansiyel mod girişim ağırlıklı olarak birkaç yüz kHz'e kadar görülür; parazitik kapasitanslar frekans yükseldikçe kısa devreye yaklaştığından birkaç MHz'in üzerinde ortak mod baskın olur. [1]

## Ortak mod akım neden daha güçlü ışır?

Murata'ya göre diferansiyel modda gidiş ve dönüş akımlarının alanları gözlem noktasında birbirini götürür ve kablodan ışıma çok küçük kalır. Ortak modda alanlar birbirini güçlendirir. Aynı akım için ortak mod çok daha güçlü radyo dalgası yayabilir; Murata farkın yaklaşık 1000 kata varabileceğini yazar. [2]

Texas Instruments aynı sonuca akım yolundan varır: ortak mod akımı diferansiyel mod akımından epeyce küçüktür, ancak geniş bir çevrim alanında aktığı için anten gibi davranır ve ışıyan paraziti artırabilir. [3] Temel kavramlar için [EMI, EMC ve RFI rehberine](https://www.ferritnuve.com/blog/emi-emc-rfi-nedir) bakın.

## İki mod ölçümde nasıl ayırt edilir?

İletilen parazit ölçümünde her hattın toprağa göre gerilimi, hat empedansı dengeleme devresinin (LISN) 50 Ω'luk direnci üzerinden ölçülür. Bu toplam gerilim iki modun karışımıdır ve sınır değerler bu gerilim için verilir. [2][3] Texas Instruments'ın tanımıyla diferansiyel mod bileşeni iki hat geriliminin vektörel farkının yarısı, ortak mod bileşeni vektörel toplamının yarısıdır. [3]

Murata'ya göre bazı LISN'ler iki modun ayrı ayrı gözlenmesine izin verir; Texas Instruments ise iki modu aynı anda ölçen pasif ve aktif ayırıcı devreleri gösterir. [2][3] Modları ayrı incelemek, gürültünün kaynağını tanımayı ve filtre tasarımını kolaylaştırır. [3] Ölçüm düzeni için [EMI filtre bağlantısı ve testi rehberine](https://www.ferritnuve.com/blog/emi-filtre-baglantisi) bakın.

## Hangi eleman hangi moda etki eder?

- **X kondansatörü:** Hatlar arasına bağlanır ve diferansiyel moda etki eder. [1]
- **Seri bobin veya ferrit boncuk:** Murata'ya göre diferansiyel mod filtresinde hatlar arasındaki kondansatöre seri bir empedans elemanı (şok bobini veya ferrit boncuk) eklenir. Bu gürültü çalışma akımıyla aynı yönde aktığından filtre, devrenin ihtiyaç duyduğu bileşenleri de zayıflatabilir; kesim frekansı buna göre ayarlanır. [2]
- **Y kondansatörü:** Hat ile toprak arasına bağlanır ve ortak mod akımı kaynağına geri döndürür. [1][3] Kaçak akım sınırları bu kondansatörlerin kapasitesini sınırlar. [4]
- **Ortak mod şok bobini:** TDK'ya göre sargı yönü nedeniyle çalışma akımının akıları birbirini götürür ve bu akım için endüktans kuramsal olarak sıfırdır; ortak mod gürültü ise yüksek bir endüktans görür. [1]
- **Kablo ferriti:** Murata, çok damarlı bir kablonun ferrit nüveye sarılmasının veya kablonun ferrit nüve içine alınmasının bir tür ortak mod şok bobini oluşturduğunu belirtir. [2]

Ortak mod şok bobininin diferansiyel moda katkısı [kaçak endüktansından](https://www.ferritnuve.com/sozluk#kacak-enduktans) gelir. TDK, halka nüveli bobinlerinde bu endüktansı anma değerinin yüzde 1'i mertebesinde verir; diferansiyel mod bastırma buna göre düşüktür. [4] Parçaların ayrımı için [ferrit boncuk, şok bobini ve ortak mod şok bobini farkı](https://www.ferritnuve.com/blog/ferrit-boncuk-sok-bobini-farki), seçim için [ortak mod şok bobini seçimi](https://www.ferritnuve.com/blog/ortak-mod-sok-bobini-secimi) rehberine bakın.

## Bir filtrede neden iki moda da önlem gerekir?

Murata, şebeke hattı filtrelerinin iki modun karışımına karşı kurulduğunu bir anahtarlamalı güç kaynağı ölçümüyle gösterir: tam filtreden elemanlar tek tek çıkarıldığında X kondansatörünün ağırlıklı olarak diferansiyel moda, Y kondansatörünün ortak moda, ortak mod şok bobininin ise her iki moda etki ettiği görülür; üç eleman da gereklidir. Diferansiyel mod gürültü yüksekse ayrıca bir diferansiyel mod şok bobini eklenebilir. [2]

## Artek’e gürültü bastırma parçası sorarken

Talebinizde şunları belirtin:

- Biliniyorsa gürültünün modu (ortak, diferansiyel veya ayrılmamış) ve sorunlu frekans aralığı.
- Hat gerilimi, hat akımı ve iletken sayısı.
- Parçanın yeri: şebeke girişi, kart üzeri veya kablo; kablo için dış çap.
- Nüve isteniyorsa biçim, ölçü ve malzeme işareti.
- İstenen adet.

Artek kataloğunda ferrit toroidler (örneğin T 25 / 15 / 10 - CF199) ve kablo ferritleri (örneğin Yuvarlak Plastik Kablo Çekirdekleri 9mm) bulunur. Katalog bu parçalar için empedans veya zayıflatma eğrisi belirtmez; hedef değerler talepte yazılmalıdır. Katalogdaki [ferrit ürünleri inceleyebilir](https://www.ferritnuve.com/products?categories=Ferrit) veya bilgilerinizle [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Ortak mod gürültü osiloskopla neden kolay görülmez?

Murata'ya göre ortak modda iletkenler toprağa göre aynı gerilimi taşır, yani hatlar arasındaki gerilim sıfırdır. Bu yüzden osiloskop gibi sıradan ölçü aletleriyle ortak mod gürültüyü gözlemek zordur. [2]

### Diferansiyel mod gürültü ortak moda dönüşebilir mi?

Evet. Texas Instruments'a göre gerçek bir devrede tam simetri sağlanamaz; dönüştürücüdeki gürültü kaynaklarının ve filtre elemanlarının dengesizliği diferansiyel mod gürültüyü ortak moda, ortak mod gürültüyü diferansiyel moda dönüştürebilir. [3]

### Simetrik, asimetrik ve normal mod terimleri ne anlama gelir?

TDK simetrik girişimi diferansiyel mod, asimetrik girişimi ortak mod ile aynı anlamda kullanır. Murata diferansiyel moda normal mod der. TDK ise normal mod terimini, tek bir hat ile referans potansiyel arasındaki, iki bileşeni birlikte içeren gerilim için kullanır; belgede terimin hangi anlamda geçtiğine bakılmalıdır. [1][2]

## Teknik kaynaklar

- [1] [TDK Electronics: EMC filtreleri, genel teknik bilgiler](https://www.tdk-electronics.tdk.com/download/528632/7f30b0110a521bb506ace36f0c56af5c/pdf-technical-information.pdf).
- [2] [Murata: EMI bastırma kılavuzu, 5. bölüm — iletkenle iletim ve ortak mod](https://www.murata.com/en-us/products/emc/emifil/library/knowhow/basic/chapter05-p1).
- [3] [Texas Instruments: DC/DC regülatörlerde düşük EMI için mühendis kılavuzu (SLYY208)](https://www.ti.com/lit/eb/slyy208/slyy208.pdf).
- [4] [TDK (EPCOS): Akım kompanzasyonlu halka nüveli bobinler, genel bilgiler](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
