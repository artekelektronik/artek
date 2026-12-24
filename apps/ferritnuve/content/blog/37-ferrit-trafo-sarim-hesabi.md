# SMPS trafo sarım hesabı nasıl yapılır? Ferrit trafoda primer ve sekonder sarım sayısı

SMPS trafo sarım hesabı Faraday yasasına dayanır: sarım sayısı N = V × t / (ΔB × Ae) bağıntısıyla, yani sargıya uygulanan volt-saniyenin, izin verilen akı salınımı (ΔB) ile nüvenin etkin kesitinin (Ae) çarpımına bölünmesiyle bulunur. Sıra şöyledir: diyot düşümü eklenmiş çıkış gerilimi ve görev oranından sarım oranı bulunur, ΔB çalışma frekansındaki nüve kaybına göre seçilir, en düşük gerilimli sekonder hesaplanıp tam sayıya yuvarlanır ve ΔB yeniden kontrol edilir. Sonuç bir başlangıç tasarımıdır; kayıplar, kaçak endüktans ve sıcaklık prototipte ölçülerek doğrulanır.

## Ferrit trafo sarım hesabı hangi formüle dayanır?

Ferrit trafo sarım hesabı Faraday yasasına dayanır: Texas Instruments'ın ifadesiyle bir sargıdan geçen akı, sarım başına volt-saniyenin integraline eşittir. [1] Forward trafosundaki gibi dikdörtgen gerilimde bu şu bağıntıdır:

**N = V × t / (ΔB × Ae)**

- **N:** sarım sayısı.
- **V:** sargıya uygulanan gerilim, volt.
- **t:** gerilimin uygulandığı süre, saniye; forward primerinde anahtarın iletim süresi.
- **ΔB:** tepeden tepeye akı salınımı, tesla.
- **Ae:** nüvenin etkin kesiti, m²; veri sayfasından alınır.

Ae geometriye bağlıdır: Ferroxcube ETD39/20/13 için 125 mm² verir [2], TDK da IEC 63093-6'ya uygun ETD 39/20/13 için aynı değeri yazar. [4] Kayıp ve doyma ise malzemeye bağlıdır.

Yarım köprü, tam köprü ve push-pull trafolarında nüve iki yönde sürülür ve ΔB tepe akı yoğunluğunun (Btepe) iki katıdır; TI'ye göre push-pull devrede trafo anahtarlama frekansının yarısında çalışır. [1] Yarım periyodun volt-saniyesi V / (2f), N × 2Btepe × Ae'ye eşitlenince, trafo frekansı f olan simetrik kare dalga için N = V / (4 × f × Btepe × Ae), sinüs için N = Vrms / (4,44 × f × Btepe × Ae) çıkar. Formülde güç yoktur; güç, pencereye sığacak bakırı ve nüve boyutunu belirler.

## Flyback trafosu sarım hesabı da aynı mıdır?

Hayır; TI, flyback trafolarının aslında kuplajlı bobin olduğunu ve ayrı ele alındığını belirtir. [1] Flyback trafosu enerjiyi hava aralığında depoladığı için sarım sayısı primer endüktansı ve tepe akımdan bulunur; hesap [flyback trafosu nüve ve hava aralığı rehberindedir](https://www.ferritnuve.com/blog/flyback-trafosu-nuve-hava-araligi). Bu rehber forward ve köprü trafolarını anlatır.

## ΔB nasıl seçilir: doyma mı, nüve kaybı mı?

Ferrit SMPS trafolarında ΔB çoğunlukla doymaya değil, nüve kaybına göre seçilir. TI'ye göre düşük frekanslarda salınımı doyma sınırlar, ferritte 50 kHz'in üzerinde ise genellikle nüve kaybı sınırlar. TI ilk tahmin için 100 mW/cm³ (100 kW/m³) kayıp veren ΔB'yi önerir; kayıp eğrilerindeki akı yoğunluğu tepe değerdir, ΔB için iki katı alınır. [1]

Kayıp akı yoğunluğuyla hızlı artar. 0,3 MHz'e kadar güç trafoları için önerilen Ferroxcube 3C94'te, 100 kHz ve 100 °C'de kayıp 100 mT tepe değerde yaklaşık 50 kW/m³, 200 mT'de yaklaşık 350 kW/m³'tür. [3] Tepe akıyı iki katına çıkarmak kaybı yaklaşık 7 katına çıkarır.

Doyma ikinci kontroldür. 3C94'ün akı yoğunluğu 1200 A/m'de 25 °C'de yaklaşık 470 mT, 100 °C'de yaklaşık 380 mT'dir. [3] Forward trafosunda nüve tek yönde mıknatıslandığı için TI kullanılabilir aralığı Bsat − Br olarak alır. Başlangıçta veya ani yük artışında görev oranı sınırına dayanırken giriş en yüksekse, volt-saniye ve akı salınımı normalin birkaç katına çıkıp nüveyi doyurabilir. [1] Ayrıntı için [nüve doyması ve hava aralığı](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi) ile [SMPS trafosu nüve ve karkas seçimi](https://www.ferritnuve.com/blog/smps-trafosu-nuve-karkas-secimi) rehberlerine bakın.

## Primer ve sekonder sarım oranı nasıl bulunur?

Sarım oranı, en düşük giriş gerilimi ile normal en büyük görev oranının çarpımının, diyot düşümü eklenmiş çıkış gerilimine bölünmesidir. TI'ye göre forward ve köprü gibi buck türevi dönüştürücülerde Vin × D = n × VO' olur; n = Np / Ns, VO' tam yükte çıkış gerilimi artı diyot ileri gerilim düşümüdür. [1]

- **Görev oranı sınırı:** Sıfırlama gerilimi Vin'e kenetlenen forward dönüştürücüde D %50'nin altında kalmalıdır, çünkü sıfırlama süresi iletim süresine eşittir. [1]
- **Yanıt payı:** Normal en büyük görev oranı, mutlak sınırın biraz altında seçilir. [1]
- **Yuvarlamayı düşük gerilimli sekonder belirler:** Az sarımda tam sayılar arasındaki adım büyüktür; primer ardından orana göre ayarlanır. [1]

## Adım adım örnek: 12 V, 10 A forward trafosu

Değerler varsayımsaldır ve yalnızca hesabın sırasını gösterir: tek anahtarlı forward, giriş 300–375 V DC, çıkış 12 V / 10 A, 100 kHz (periyot TS = 10 µs), en düşük girişte normal görev oranı 0,42, mutlak sınır 0,47. Diyot ve sargı düşümü 0,7 V varsayılmıştır; gerçek değer doğrultucunun veri sayfasından alınır. Nüve: Ferroxcube ETD39/20/13, 3C94; Ae = 125 mm², Ve = 11.500 mm³. [2][3]

- **Volt-saniye:** Vin × D = 300 V × 0,42 = 126 V.
- **Düzeltilmiş çıkış:** VO' = 12 + 0,7 = 12,7 V.
- **İdeal oran:** n = 126 / 12,7 ≈ 9,92.
- **ΔB:** 0,2 T, yani Btepe = 100 mT; kayıp yaklaşık 50 kW/m³ [3], nüvede 50.000 W/m³ × 11,5 × 10⁻⁶ m³ ≈ 0,58 W. TI'nin 100 kW/m³ ölçütünün altındadır. [1]
- **Sekonder:** Ns = VO' × TS / (ΔB × Ae) = 12,7 × 10 × 10⁻⁶ / (0,2 × 125 × 10⁻⁶) = 127 / 25 ≈ 5,08, yuvarlanınca 5 sarım.
- **Primer:** Np = 9,92 × 5 ≈ 49,6, yani 50 sarım; n = 10.
- **Görev oranı kontrolü:** D = 10 × 12,7 / 300 ≈ 0,423; 0,47 sınırının altında.
- **ΔB kontrolü:** ΔB = Vin × D × TS / (Np × Ae) = 127 × 10 × 10⁻⁶ / (50 × 125 × 10⁻⁶) ≈ 0,203 T.
- **Geçici durum:** 375 V × 0,47 = 176,25 V; ΔB = 176,25 × 10 × 10⁻⁶ / (50 × 125 × 10⁻⁶) ≈ 0,282 T.

Son değer 3C94'ün 100 °C'deki yaklaşık 380 mT'sinin altındadır, ancak forward trafosunda kalıcı akı (Br) bu paydan düşülür; Br, malzemenin B-H eğrisinden okunur. Pay yetmezse TI'nin saydığı yollar yumuşak başlatma (yalnızca ilk çalışmada etkilidir), volt-saniye sınırlamalı kontrolcü veya normal ΔB'yi düşürmektir. [1]

## Sarım sayısı tam sayıya yuvarlanınca ne değişir?

Aşağı yuvarlamak akı salınımını ve nüve kaybını, yukarı yuvarlamak sargı kaybını artırır. [1] Örnekte 6 sarım seçilirse ΔB = 0,2 × 5,08 / 6 ≈ 0,169 T olur, ama primer 60 sarıma çıkar ve aynı pencerede tel incelir. TI'ye göre 5 V çıkışta bir ve iki sarım arasındaki seçim her sargıda 2'ye 1'lik bir adımdır; kayıp kabul edilemezse başka nüveye geçilir ve sarımlar belirlenince ilk hesaplar yeniden yapılır. [1]

## Tel kesiti nasıl seçilir?

Tel kesiti, her sargının rms akımından ve frekanstaki deri etkisinden bulunur. TI'nin forward örneğinde sekonder akımının DC bileşeni yük akımı × D, AC bileşeni DC × √((1 − D) / D) olarak hesaplanır [1]; bileşkesi yük akımı × √D eder. Örnekte 10 A × √0,423 ≈ 6,5 A; primerde, mıknatıslama akımı hariç, yaklaşık 0,65 A.

TI'nin alan çarpımı formülü 420 A/cm² (4,2 A/mm²) akım yoğunluğu ve %40 bakır doluluğu varsayar. [1] Başlangıç olarak sekonder 6,5 / 4,2 ≈ 1,55 mm², primer 0,65 / 4,2 ≈ 0,155 mm² (yaklaşık 0,44 mm çap) bulunur. İki sargının bakırı da yaklaşık 7,7 mm²'dir (5 × 1,55 ve 50 × 0,155); TI forward trafosu için bu %50 / %50 paylaşımı önerir. [1]

Deri etkisi tel kalınlığını sınırlar. TI'nin bağıntısıyla bakırda sızma derinliği 7,6 / √f cm'dir [1]; 100 kHz'de yaklaşık 0,024 cm, yani 0,24 mm. 1,55 mm²'lik tek yuvarlak tel yaklaşık 1,4 mm çaplıdır ve bunun çok üstündedir. TI'nin örneğinde 200 kHz'de tek katlı 0,72 mm masif primerin AC/DC direnç oranı 3,1 çıkar ve kabul edilmez; litz teli ve bakır folyo kullanılır. [1] Seçim için [deri etkisi ve litz teli rehberine](https://www.ferritnuve.com/blog/deri-etkisi-litz-teli) bakın.

## Hesaplanan trafo neden prototipte ölçülmelidir?

Sarım hesabı kayıpları, kaçak endüktansı ve sıcaklığı yalnızca tahmin eder; doğrulama sarılmış numunede yapılır.

- **Kaçak endüktans:** TI'ye göre sargılar arasındaki manyetik olmayan bölgede depolanan enerjidir; anahtarlamada gerilim sıçramasına yol açar ve söndürücüde kayba dönüşür. TI'nin örneğinde bunu azaltmak için iç içe sargı düzeni kullanılır. [1]
- **Mıknatıslama endüktansı:** L = AL × N² ile tahmin edilir. ETD39/20/13'te 3C94 için AL 2900 nH ±%25'tir [2]; 50 sarımda 2900 nH × 2500 ≈ 7,25 mH, tolerans içinde yaklaşık 5,4–9,1 mH. TI'ye göre bu enerji, nüve yarımlarının ne kadar iyi oturduğuna bağlı olarak çoğu zaman öngörülemez. [1] Bağıntı [AL değeriyle sarım sayısı hesabı rehberindedir](https://www.ferritnuve.com/blog/al-degeri-sarim-sayisi-hesabi).
- **Kayıp verisi:** Üretici kayıp verileri sinüsle ölçüldüğü için her zaman güvenilir değildir. [1]
- **Sıcaklık:** TI tüketici ve endüstriyel uygulamalarda 40–50 °C artışı kabul edilebilir bulur; son kontrol, prototip devrede, orta bacağın ortasına yapıştırılan termokuplla yapılır. [1]

## Artek’te projenize özel SMPS trafosu üretimi

1987'den bu yana faaliyette olan Artek Elektronik, 2008'den beri sipariş üzerine SMPS ve yüksek frekans ferrit transformatör üretmektedir. Teknik ekibimiz sarım hesabınızı ya da yalnızca çalışma koşullarınızı tasarım açısından değerlendirir ve 1 W ile 10 kVA arasındaki projelerde transformatörü projenize özel üretir; ferrit nüve ve karkas tedariği üretimle birlikte yürütülür. Teklif en geç 2 gün içinde verilir; ücretli numune onaylandıktan sonra seri üretime geçilir.

Talebinizde şunları belirtin:

- Topoloji (forward, yarım köprü, tam köprü, push-pull veya flyback) ve kontrolcü.
- Anahtarlama frekansı, giriş gerilimi aralığı, normal ve mutlak en büyük görev oranı.
- Her çıkış için gerilim, akım ve doğrultucu tipi.
- Hesabınız varsa nüve ve malzemesi, seçtiğiniz ΔB ve sarım sayıları.
- İzolasyon gereksinimi ve istenen sargı düzeni.
- Ortam sıcaklığı ve izin verilen sıcaklık artışı.

[SMPS trafo üretimi sayfasına](https://www.ferritnuve.com/ozel-uretim/smps-trafo-uretimi) ve [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, bu listeyle [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact). Yazının altındaki ilgili ürünler kutusundaki ferrit nüveler tamamlanmış trafo değil, nüvedir; örnekteki Ae, AL ve kayıp değerleri Ferroxcube ve TDK'nın kendi parçalarına aittir.

## Sık sorulan sorular

### Primer sarım sayısı az tutulursa ne olur?

Aynı volt-saniyede akı salınımı sarım sayısıyla ters orantılıdır; sarım azaldıkça salınım büyür. Ferroxcube 3C94'te 100 kHz'de tepe akı 100 mT'den 200 mT'ye çıkınca kayıp yaklaşık 50'den 350 kW/m³'e yükselir [3]; geçici durumlarda nüve doymaya da yaklaşır. [1]

### Anahtarlama frekansı iki katına çıkarsa sarım sayısı yarıya iner mi?

Aynı ΔB korunursa formül gereği evet, çünkü iletim süresi yarıya iner. Ancak TI'ye göre ferritte girdap akımı kayıpları yaklaşık 200–300 kHz'in üzerinde baskınlaşır ve frekansın karesiyle artar [1]; bu yüzden yüksek frekansta ΔB genellikle düşürülür ve sarım sayısı tam yarıya inmez.

### Sekonderde yarım sarım kullanılabilir mi?

Normal bir sargıda sarım sayısı tam sayıdır; düşük gerilimli sekonderde yuvarlamayı zorlaştıran da budur. TI, kesirli sarımın bu sorunu çözebilecek özel bir tasarım tekniği olduğunu belirtir ve ayrı bir yayına yönlendirir. [1]

## Teknik kaynaklar

- [1] [Texas Instruments: Güç transformatörü tasarımı (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [2] [Ferroxcube: ETD39/20/13 nüve ürün verileri](https://www.ferroxcube.com/upload/media/product/file/Pr_ds/ETD39_20_13.pdf).
- [3] [Ferroxcube: 3C94 malzeme verileri](https://www.ferroxcube.com/upload/media/product/file/MDS/3c94.pdf).
- [4] [TDK: ETD 39/20/13 nüve ve aksesuar verileri](https://www.tdk-electronics.tdk.com/inf/80/db/fer/etd_39_20_13.pdf).
