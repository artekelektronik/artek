# Trafo neden ses yapar? Uğultu, cızırtı ve bobin sesi: şebeke trafosu ve SMPS

Trafo sesi, manyetik alanın nüvede ve sargılarda oluşturduğu küçük titreşimlerin havaya yayılmasıdır. 50 Hz şebeke trafosunda ses, 100 Hz ve katlarında sürekli bir uğultudur ve belli bir düzeyde normaldir. SMPS trafosu ve bobininde anahtarlama frekansı duyulmaz; cızırtı veya ince ıslık, çoğunlukla düşük yükte ya da yük hızla değişirken ortaya çıkar. Yanık kokusu, aşırı ısınma veya çatırtı eşlik ediyorsa ses normal sayılmamalıdır.

## 50 Hz şebeke trafosunda uğultu nereden gelir?

Şebeke trafosunun uğultusunda ana kaynak manyetostriksiyondur: nüve çeliği mıknatıslandıkça boyutunu çok az değiştirir. Nüve sesi, 50 Hz trafoda 100 Hz'in, 60 Hz trafoda 120 Hz'in katlarında bileşenler içerir. [1] Ses nüveye uygulanan gerilimden doğduğu için trafo yüksüzken de duyulur. [2] Yük akımı ile kaçak akı arasındaki kuvvetler sargıları da titreştirir; ABB'nin güç trafoları için anlattığı bu yük gürültüsü yükle birlikte artar. [1]

Uğultuyu olağan düzeyin üzerine çıkaran başlıca etkenler şunlardır:

- **Yüksek gerilim ve doyma:** Anma değerinin üzerindeki gerilim nüveyi doyurabilir; aşırı nüve kaybına, ısınmaya ve anormal yüksek sese yol açabilir. [2] Mekanizma için [nüve doyması ve hava aralığı rehberine](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi) bakın.
- **Gevşek parçalar:** Sac paketinin eşit basınçla sıkıştırılması, düşük gürültülü nüve tasarımının bir parçasıdır. [1] İyi sıkılmamış muhafaza panelleri ve sökülmemiş nakliye destekleri de sahada yüksek ses ölçülmesinin nedenleri arasındadır. [2]
- **DC bileşen:** Siemens Energy, şebeke trafolarında birkaç yüz miliamper DC'nin bile sesi belirgin artırdığını, 500 mA'in 13 dB(A) artışa yol açabildiğini belirtir. [3] Bu değer büyük trafolar içindir, küçük trafoya aynen taşınamaz.
- **Montaj yeri:** Beton duvar gibi sert yüzeyler sesi büyütür. [2]

Yapı ayrıntıları [sac nüveli şebeke trafosu rehberindedir](https://www.ferritnuve.com/blog/sac-nuveli-sebeke-trafosu).

## SMPS trafosu ve bobin neden cızırtı yapar?

[SMPS](https://www.ferritnuve.com/sozluk#smps-anahtarlamali-guc-kaynagi) devreleri 20 kHz'in üzerinde sabit frekansta çalışırken genellikle duyulur ses üretmez. [5] Ses, bu yüksek frekanslı akım duyulur bir ritimle kesildiğinde veya değiştiğinde başlar:

- **Düşük yük, burst modu:** Bazı denetleyiciler bekleme tüketimini azaltmak için darbeleri paketler halinde gönderir; paket frekansı işitme aralığına düşerse ses duyulur. [5]
- **Değişken yük ve PWM karartma:** Yük ses frekansında değişiyorsa sabit ultrasonik frekansta çalışan dönüştürücü de ses çıkarabilir. [4] LED akımını duyulur frekansta açıp kapatan PWM karartma böyle bir yüktür.

İki nüve yarısı arasındaki çekim kuvveti yarıları hareket ettirir; yalnızca orta bacakta [hava aralığı](https://www.ferritnuve.com/sozluk#hava-araligi) olan EE veya EI nüve bu kuvvetle esneyebilir. Sargı telleri de akımın oluşturduğu kuvvetlerle itilir ve çekilir. Yaygın güç ferritlerinde manyetostriksiyon milyonda birin altındadır. [4] Murata, bobin sesini (coil whine) ferrit bobinlerde manyetostriksiyona ve teller arasındaki manyetik kuvvete bağlar; titreşim karta da geçer. [6]

Ses mutlaka trafodan gelmez: seramik kondansatörler de piezoelektrik özellikleri nedeniyle duyulur ses çıkarabilir. [5]

## Sesin kaynağı frekans ve yükle nasıl ayırt edilir?

Cihazı açmadan, sesin karakteri ve ne zaman değiştiği iyi bir ilk ayrım sağlar:

- **Kalın, sabit uğultu:** 100 Hz ve katları şebeke trafosuna işaret eder; ses yüksüz çalışmada da sürer. [1][2]
- **İnce ıslık veya cızırtı:** Bekleme konumunda, düşük yükte ya da ışık kısıldığında beliriyorsa burst modu veya PWM olasılığı yüksektir. [4][5]
- **Yalnızca belirli bir yükte duyulan ses:** Mekanik rezonansı düşündürür; prototip bu yüzden yük aralığının tamamında dinlenmelidir. 10 W altı flyback yapıları çoğunlukla 10–20 kHz arasında rezonansa girer. [4]

Kulak en çok 2–4 kHz bölgesine duyarlıdır; aynı şiddetteki ses bu bantta daha yüksek algılanır. [5]

## Hangi trafo sesi normal, hangisi tehlikelidir?

Hafif, sabit ve öteden beri aynı olan uğultu, çalışan bir şebeke trafosu için olağandır. Düşük yükte duyulan hafif cızırtı da tek başına arıza kanıtı değildir. Buna karşılık şu durumlarda, güvenle yapılabiliyorsa enerjiyi kesin ve cihazı yetkili bir kişiye kontrol ettirin:

- Yanık kokusu, duman, renk değişimi veya alışılmadık ısınma.
- Çatırtı, patlama sesi ya da ark izlenimi veren düzensiz cızırtı.
- Sesin birden yükselmesi veya karakterinin değişmesi.

ABB, anma gerilimi veya akımının üzerinde uzun süre çalışmanın yangına varan aşırı ısınmaya yol açabileceğini belirtir; enerji altındayken kapaklar açılmamalıdır. [2] Sokaktaki dağıtım trafosunda olağan dışı bir ses varsa yaklaşmayın, dağıtım şirketine haber verin.

## Trafo ve bobin sesi tasarımda nasıl azaltılır?

- **Akı yoğunluğunu düşürmek:** Power Integrations'a göre tepe akıyı 3000 gauss'tan 2000 gauss'a (300 mT'dan 200 mT'ya) indirmek, nüve yarıları yapıştırılmamış trafoda sesi 10–15 dB, yapıştırılmış trafoda yaklaşık 5 dB azaltabilir. 10 dB, kulağa yaklaşık iki kat fark gibi gelir. Bedeli daha çok sarım, daha büyük aralık ve daha yüksek kaçak endüktanstır. [4]
- **Parçaları sabitlemek:** Nüve yüzeyleri ve orta bacaktaki aralık sert bir yapıştırıcıyla boşluksuz doldurulur; silikon gibi yumuşak malzemeler etkili değildir. Vernik yararlı olabilir, ancak primer kapasitansını artırabilir. Tamamen dolgulu (potting) parçalar genellikle ek önlem gerektirmez. [4]
- **Frekans planı:** Burst akım tepesini düşürmek veya paket frekansını 2–4 kHz dışına taşımak sesi azaltır. [5]
- **Şebeke trafosunda:** Akının nüvede eşit dağılması, düzgün sac sıkıştırması ve rezonanstan kaçınma sesi düşürür; [1] titreşim takozları sesin montaj yüzeyine geçişini azaltır. [2]

**Örnek (varsayımsal değerler):** onsemi, burst sırasındaki akı salınımını ΔB = Lm × Ibp × 10^6 / (Np × Ae) ile verir; Ae mm² cinsindendir. [5] Lm = 1 mH, Ibp = 0,5 A, Np = 60 ve Ae = 52 mm² için ΔB = 500 / 3120 ≈ 0,16 T olur. Lm aynı tutulup sarım 80'e çıkarılırsa ΔB = 500 / 4160 ≈ 0,12 T, yani dörtte bir daha düşüktür. Lm'yi korumak için hava aralığının büyütülmesi gerekir.

## Artek’te projenize özel trafo üretimi: gürültü sınırı nasıl belirtilir?

Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine üretim yapar. SMPS ve yüksek frekans ferrit transformatörleri, sac nüveli 50/60 Hz transformatörler ve indüktörler, 1 W ile 10 kVA arasında projenize özel üretilir. Teklif en geç 2 gün içinde verilir, minimum adet yoktur; ücretli numune onaylandıktan sonra seri üretime geçilir. Ses kritikse gürültü sınırını baştan yazın; talebi teknik ekibimiz değerlendirir:

- İzin verilen ses düzeyi, dB(A) olarak; ölçüm mesafesi ve ortam gürültüsü.
- Ölçümün yapılacağı yük noktaları: yüksüz, bekleme, düşük yük, tam yük.
- Şebeke gerilimi ve frekansı, en yüksek giriş gerilimi, varsa DC bileşen.
- SMPS için topoloji, anahtarlama frekansı aralığı, burst veya PWM karartma frekansı.
- Montaj biçimi, muhafaza ve ortam sıcaklığı.
- Mevcut bir parçada sorun varsa sesin hangi koşulda duyulduğu; numune ve seri adet.

Hazırlık için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### LED trafosu neden ses yapar?

LED trafosu denen ürün genellikle, içinde küçük bir ferrit trafo veya bobin bulunan anahtarlamalı bir sürücüdür. Işık kısıldığında ya da yük çok düşük kaldığında akım duyulur bir frekansta kesilip başlayabilir ve parçalar titreşir. Ses yalnızca karartmada duyuluyorsa sürücü ile karartma yönteminin uyumu üreticiye sorulmalıdır; koku veya aşırı ısınma varsa ürün kullanılmamalıdır.

### Trafo yüksüzken neden ses çıkarır?

Şebeke trafosunun nüvesi, sekonderden akım çekilmese de primere gerilim uygulandığı sürece mıknatıslanır. Nüve sesi bu mıknatıslanmadan doğduğu için uğultu yüksüz çalışmada da sürer.

### Bobin sesi (coil whine) arıza belirtisi midir?

Tek başına arıza kanıtı değildir; sargının veya nüvenin duyulur frekansta titreştiğini gösterir. Ses yeni başladıysa, giderek artıyorsa ya da ısınma, koku veya kararsız çalışma eşlik ediyorsa cihaz yetkili bir kişi tarafından kontrol edilmelidir.

## Teknik kaynaklar

- [1] [ABB Review: Ultra düşük gürültülü güç transformatörleri](https://library.e.abb.com/public/317106be8cc49fd9c1257ab8003a3b0d/28-32%20sr106_72dpi.pdf).
- [2] [ABB: Alçak gerilim kuru tip transformatör, 15–150 kVA montaj kılavuzu](https://library.e.abb.com/public/25d56ac4801e47f49f26a47666b8e94d/LV%20Dry%20Type%20Transformer%2015-150kVA%20Installation%20Guide%201TQC1930E0001%20IG%20REV.E%20SEP%202020.pdf).
- [3] [Siemens Energy: Transformatör DC algılama kılavuzu](https://assets.siemens-energy.com/dam/ac417ea4-2ff6-4640-b217-b27800f16d5c/Transformer_DCD_manual-pdf_Original%20file.pdf).
- [4] [Power Integrations: Anahtarlamalı dönüştürücülerde duyulur gürültüyü azaltma (AN-24)](https://www.power.com/sites/default/files/documents/an-24_guidelines_to_reduce_audible_noise_in_switching_converters.pdf).
- [5] [onsemi (Fairchild): FPS için duyulur gürültü azaltma teknikleri (AN-4148)](https://www.onsemi.com/pub/collateral/an-4148.pdf).
- [6] [Murata: Metal alaşımlı güç indüktörlerinin özellikleri](https://article.murata.com/en-eu/article/characteristics-of-compact-metal-alloy-power-inductors).
