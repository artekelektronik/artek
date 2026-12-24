# Bobin teli (emaye tel) nasıl seçilir? Tel çapı, akım yoğunluğu, yalıtım sınıfı ve direnç hesabı

Bobin teli, yani emaye yalıtımlı bakır sargı teli, dört ölçüte göre seçilir: akımı taşıyacak kesit, çalışma frekansına uygun tel çapı, emayenin ısıl sınıfı ile lehimlenebilirliği ve sargının toplam direnci. İlk hesap için 4,2 A/mm² akım yoğunluğu kullanılabilir; bu değerle 2 A için yaklaşık 0,8 mm çaplı tel gerekir. Son kararı sargının sıcaklık artışı ve telin karkasa sığması verir.

## Akım yoğunluğundan tel kesiti nasıl bulunur?

Akım yoğunluğu, sargıdan geçen etkin (RMS) akımın bakır kesitine oranıdır. Anahtarlamalı güç kaynağı transformatörleri için yaygın bir nüve boyutlandırma formülü, sargılarda 420 A/cm² (4,2 A/mm²) akım yoğunluğu ve pencerenin yüzde 40'ının bakırla dolduğunu varsayar. [1] Birden çok sargı varsa etkin akım yoğunluğunu hepsinde yaklaşık eşit tutmak toplam sargı kaybını en aza indirir. [1]

**Örnek (varsayımsal değerler):** 2 A etkin akım taşıyacak bir sargı.

- Gereken kesit: 2 / 4,2 ≈ 0,48 mm².
- Gereken çap: d = √(4 × 0,48 / π) ≈ 0,78 mm. 0,80 mm tel seçilirse kesit 0,503 mm², akım yoğunluğu yaklaşık 4,0 A/mm² olur.
- Aynı akım 0,500 mm telden (0,196 mm²) [3] geçirilirse yoğunluk yaklaşık 10,2 A/mm²'ye çıkar ve kayıp belirgin biçimde büyür.

Bu yoğunluk bir sınır değil, başlangıç değeridir. İyi soğuyan bir bobin daha yüksek, kapalı kabindeki bir transformatör daha düşük yoğunluk isteyebilir; hesap [transformatör neden ısınır rehberindedir](https://www.ferritnuve.com/blog/transformator-neden-isinir).

## Sargı direnci ve bakır kaybı nasıl hesaplanır?

Sargının DC direnci, telin metre başına direnci ile toplam tel boyunun çarpımıdır. Tel boyu ise sarım sayısı ile ortalama sarım uzunluğunun çarpımıdır. Bir üreticinin 20 °C için verdiği anma değerlerinden üç örnek: [3]

- **0,100 mm:** kesit 0,00785 mm², direnç 2,176 Ω/m.
- **0,250 mm:** kesit 0,0491 mm², direnç 0,3482 Ω/m.
- **0,500 mm:** kesit 0,1963 mm², direnç 0,08706 Ω/m.

Çap iki katına çıkınca kesit dört katına çıkar, metre başına direnç dörtte bire iner.

**Örnek (varsayımsal değerler):** Ortalama sarım uzunluğu 6 cm olan bir karkasa 0,250 mm telle 100 sarım sarılırsa tel boyu 6 m, direnç 6 × 0,3482 ≈ 2,09 Ω olur. 0,5 A etkin akımda bakır kaybı 0,5² × 2,09 ≈ 0,52 W'tır. Aynı sargı 0,500 mm telle sığdırılabilseydi direnç 0,52 Ω'a, kayıp 0,13 W'a inerdi; bakır ise dört kat kesit kaplardı.

Hesap 20 °C içindir. Bakırın direnci 25 °C'nin üzerindeki her derece için yaklaşık yüzde 0,385 artar; [5] 100 °C'de direnç, 25 °C'deki değerin yaklaşık 1,29 katıdır. Karkas verilerinde AR değeri varsa kısa yol RCu = AR × N²'dir. [4] AR belirli bir bakır doluluk oranı için verildiğinden gerçek doluluk farklıysa düzeltilmelidir. [4]

## Yüksek frekansta tel çapı neden sınırlanır?

Yüksek frekanslı akım iletkenin yüzeyine yakın akar. Nüfuz (deri) derinliği, akım yoğunluğunun yüzeydeki değerin 1/e'sine indiği derinliktir; 100 °C'deki bakırda 100 kHz için 0,024 cm, yani 0,24 mm'dir. [2] Aynı bağıntı (7,6 / √f, cm) [1] 50 Hz'de yaklaşık 10,7 mm verir. Bu yüzden olağan çaplardaki telde şebeke frekansında deri etkisi ihmal edilebilir.

Yakınlık etkisi, özellikle çok katlı sargıda AC direnci daha da yükseltir. Çapı nüfuz derinliğini aşan teli çok sayıda ince paralel tele bölmek çoğu zaman gerekir. Telleri yalnızca demetlemek yetmez: her tel sargının bütün seviyelerinden geçmelidir; litz teli bunu sağlayan özel bir yapıyla üretilir. [2]

İnceltmenin de bedeli vardır. Tek damarlı yuvarlak telden çok sarımlı bir sargıda, o sargıya ayrılan alanın yüzde 70–75'i bakır olabilir; 7 × 7 damarlı litz telinde bu oran yaklaşık yüzde 42'ye iner. [1] Ayrıntılar [deri etkisi ve litz teli rehberindedir](https://www.ferritnuve.com/blog/deri-etkisi-litz-teli).

## Emaye yalıtım: kalınlık derecesi, ısıl sınıf ve lehimlenebilirlik

Aynı bakır çapı farklı emayelerle üretilir. Siparişte üç özellik ayrıca belirtilmelidir:

- **Kalınlık derecesi (Grade 1, 2, 3):** 0,250 mm telin emayeli çapı Grade 1'de 0,267–0,281 mm, Grade 2'de 0,282–0,297 mm, Grade 3'te 0,298–0,312 mm'dir. IEC'ye göre en düşük delinme gerilimi aynı sırayla 2100, 3900 ve 5500 V'tur. [3] Kalın emaye daha yüksek gerilime dayanır, ama pencereye daha az sarım sığar.
- **Isıl sınıf:** Sıcaklık indeksi IEC 60172'ye göre 20.000 saatlik ömür için belirlenir. Örnek üreticide 155 sınıfı poliüretan telin indeksi 158 °C, 180 sınıfı poliüretan telinki 192 °C'dir. [3]
- **Lehimlenebilirlik:** Aynı üreticinin poliüretan telleri 370–390 °C'de, 180 sınıfı poliesterimid teli 470 °C'de lehimlenir. 200 ve 210 tipleri için lehimleme değeri verilmez; [3] bu tür tellerde emayenin uçtan nasıl sıyrılacağı ayrıca planlanmalıdır.

Emayenin delinme gerilimi, primer ile sekonder arasındaki güvenlik yalıtımının yerine geçmez. Güvenlik yalıtımı kalınlık ve kaçak yolu şartları getirir; üç kat izoleli tel bu şartlar için kullanılan çözümlerden biridir. [1]

## Tel karkasa sığar mı?

Sığma hesabı bakır çapıyla değil, emayeli en büyük çapla yapılır. 15 mm sarım genişliğinde 0,250 mm Grade 2 tel için 15 / 0,297 ≈ 50,5 çıkar; bir kata kuramsal olarak en çok 50 sarım sığar. 100 sarım bu durumda en az iki kat ister. Kenar bandı, katlar arası yalıtım ve sarım düzensizliği bu sayıyı düşürür.

Tel sığmıyorsa akım yoğunluğunu yükseltmek yerine önce sarım sayısı, nüve boyutu ve karkas gözden geçirilir. Karkas ölçüleri ve pin düzeni [trafo karkası seçimi rehberindedir](https://www.ferritnuve.com/blog/trafo-karkasi-secimi).

## Artek’te projenize özel transformatör ve bobin üretimi

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar; SMPS transformatörleri, 50/60 Hz saclı güç transformatörleri, izolasyon ve akım transformatörleri, ortak mod şok bobinleri ile toroid, çubuk ve hava nüveli bobinler 1 W ile 10 kVA arasında projenize özel üretilir. Teklif en geç 2 gün içinde verilir; ücretli numune onaylandıktan sonra seri üretime geçilir. Teknik ekibimizin tel seçimini değerlendirebilmesi için şunları belirtin:

- Her sargının etkin ve tepe akımı, çalışma frekansı ve dalga biçimi.
- İzin verilen en yüksek DC direnç veya bakır kaybı.
- Ortam sıcaklığı ve istenen yalıtım sınıfı.
- Bağlantı biçimi: lehimli pin, kablo ucu veya terminal.
- Varsa istenen tel tipi, emaye derecesi veya güvenlik yalıtımı şartı.
- Numune adedi ve öngörülen seri adet.

Hazırlık için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) veya [özel indüktör teklif rehberine](https://www.ferritnuve.com/blog/ozel-induktor-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Bobin teli kaç amper taşır?

Kesin bir amper değeri yoktur; kesit, soğutma ve izin verilen sıcaklık artışı birlikte belirler. 4,2 A/mm² başlangıç değeriyle 0,50 mm tel yaklaşık 0,8 A, 1,0 mm tel yaklaşık 3,3 A için uygundur. Sonuç sıcaklık artışıyla doğrulanmalıdır.

### Emaye telin ısıl sınıfı ne demek?

Isıl sınıf, tel yalıtımının uzun süreli sıcaklık dayanımını gösterir. Dayanım 20.000 saatlik ömre göre belirlenen sıcaklık indeksiyle ifade edilir. Sınıf seçilirken ortam sıcaklığı değil, sargının en sıcak noktasındaki sıcaklık esas alınır.

### Tek kalın tel mi, çok ince tel mi kullanmalı?

50/60 Hz'de olağan çaplarda tek damarlı tel uygundur. Yüzlerce kilohertz düzeyinde kalın telin AC direnci hızla yükselebilir; bu durumda ince paralel teller veya litz teli değerlendirilir. İnce tellerin yalıtımı daha çok yer kapladığı için en iyi çözüm her zaman en ince tel değildir.

### Sargı direnci nasıl hesaplanır?

Sarım sayısı ortalama sarım uzunluğuyla çarpılarak tel boyu bulunur, bu boy telin metre başına direnciyle çarpılır. Örneğin metresi 0,3482 Ω olan 0,25 mm telden 6 m kullanılırsa direnç 20 °C'de yaklaşık 2,1 Ω olur. Çalışma sıcaklığında değer daha yüksektir.

## Teknik kaynaklar

- [1] [Texas Instruments: Güç transformatörü tasarımı (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [2] [Texas Instruments: Sargılar ve manyetik alan davranışı (SLUP125)](https://www.ti.com/lit/ml/slup125/slup125.pdf).
- [3] [Elektrisola: Emaye bakır tel üretim programı ve teknik veriler](https://www.elektrisola.com/Download/Enamelled%20wire_eng.pdf).
- [4] [TDK: Ferritler ve aksesuarlar — genel tanımlar](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [5] [Coilcraft: Akım ve sıcaklık anma değerleri (belge 361)](https://coilcraft.com/pdfs/Doc361_Current_Temp.pdf).
