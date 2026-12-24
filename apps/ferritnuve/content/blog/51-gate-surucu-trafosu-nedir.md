# Gate sürücü trafosu nedir? Volt-saniye ve sarım hesabı, kaçak endüktans ve izolasyon

Gate sürücü trafosu (gate driver trafosu), MOSFET veya IGBT'nin gate'ini açıp kapatan darbeyi, kontrol devresi ile yüzen güç anahtarı arasında elektriksel izolasyon sağlayarak ileten küçük bir yüksek frekans ferrit transformatörüdür. Ortalama gücü düşüktür; buna karşılık gate yükünü taşıyan yüksek tepe akımlarını geçirir. Boyutunu güç değil, nüveyi doyurmadan taşıyabildiği volt-saniye çarpımı belirler.

## Gate sürücü trafosu ne işe yarar?

Üst taraftaki bir MOSFET'in source ucu toprağa bağlı değildir; anahtar açıldığında giriş gerilimine yükselir. Gate'i açık tutmak için source'a göre yüzen bir sürme gerilimi gerekir. [2] Gate sürücü trafosu, toprağa referanslı darbeyi bu gerilim farkının karşı tarafına aktarır. [1] Darbe trafosu (pulse transformer) aynı parça için kullanılan daha genel addır; Infineon bu devreyi darbe trafosu adıyla anlatır. [3]

Güç trafosundan farkı önceliklerindedir. TI'ya göre sarım oranı genellikle 1:1'dir, kayıptan gelen ısınma çoğunlukla ihmal edilebilir; zaman gecikmesini önlemek için düşük kaçak endüktans zorunludur. Nüve, mıknatıslanma akımını düşürmek için yüksek geçirgenlikli ferritten, toroid, RM veya P gibi biçimlerde seçilir. [1]

## Trafo mu, izole gate sürücü entegresi mi?

İki çözüm de kullanılır; seçim çalışma koşullarına bağlıdır:

- **Yüzen besleme:** Trafo, darbeyle birlikte gate'i sürecek enerjiyi de taşır, ayrı bir izole DC-DC kaynak gerektirmez. İzole entegre, yüzen taraf için bootstrap devresi veya izole besleme ister. [3]
- **Görev oranı ve frekans:** Infineon, darbe trafolarını genel olarak 40 kHz–1 MHz aralığına ve açma ile kapamada aynı gerilim kullanıldığında en çok %50 görev oranına uygun görür. İzole entegre %0–100 aralığında çalışabilir ve alt frekans sınırı yoktur. [3]
- **dv/dt dayanımı:** Infineon, sargılar arası kapasite nedeniyle trafolu çözümü yaklaşık 50 V/ns ile sınırlar; izole entegrelerde 150 V/ns'nin üzerine çıkılabildiğini belirtir. [3]
- **Gecikme:** Kaynaklar burada ayrışır. TI ve Coilcraft trafonun gecikmesini avantaj sayar; [1][2] Infineon ise trafolu çözüm için en az 35 ns verir ve bunu kendi izole entegresine eşdeğer bulur. [3] Karar, seçilen parçaların değerleriyle verilmelidir.

Özetle trafo, görev oranı %50 dolayında kalan yarım ve tam köprülerde ve yüksek gerilim farklarında güçlü bir seçenektir; çok geniş görev oranı, çok hızlı dv/dt veya çok alçak yapı gerekiyorsa izole entegre öne çıkar.

## DC bloke kondansatörü ve görev oranı sınırı

Bir sargının ortalama gerilimi sıfır olmalıdır; küçük bir DC bileşen bile akının kaymasına ve sonunda doymaya yol açar. [1] Tek uçlu sürücüde bu nedenle primere seri bir kondansatör konur. Kondansatörde VC = D × VDRV gerilimi oluşur ve nüve her çevrimde sıfırlanır. [1]

Bunun bedeli, gate geriliminin görev oranıyla değişmesidir. 1:1 oran ve 12 V sürme için:

- D = 0,3: VC = 3,6 V; gate açıkken +8,4 V, kapalıyken −3,6 V görür.
- D = 0,7: VC = 8,4 V; gate açıkken yalnızca +3,6 V, kapalıyken −8,4 V görür.

Geniş görev oranında sekonder tarafa ikinci bir kondansatör ve diyot eklenerek darbenin asıl genliği geri kazanılır (DC restore). Görev oranı aniden değiştiğinde kondansatör ile mıknatıslanma endüktansı rezonansa girebilir; TI çoğu durumda küçük bir seri direnci yeterli bulur. [1]

## Gate sürücü trafosu hesabı: volt-saniye ve sarım sayısı

Sarım sayısı şu bağıntıyla bulunur: [1]

**N = V × t / (ΔB × Ae)**

- V: primer sargıdaki gerilim (V), t: darbe süresi (s)
- ΔB: tepeden tepeye akı yoğunluğu değişimi (T)
- Ae: nüvenin [etkin manyetik kesiti](https://www.ferritnuve.com/sozluk#etkin-manyetik-kesit-ae) (m²)

En kötü durum, kondansatörlü tek uçlu devrede D = 0,5'tir; çift uçlu sürmede ise en büyük görev oranıdır. TI, geçici rejim için doyma ile tepe akı yoğunluğu arasında üçe bir pay önerir. [1]

**Örnek (varsayımsal tasarım):** 12 V sürme, 100 kHz (T = 10 µs), Ae = 20 mm². Malzeme için TDK N87'nin 100 °C'deki 390 mT değeri alınmıştır. [6] Üçte biri 130 mT tepe, çift yönlü mıknatıslanmada ΔB = 260 mT demektir.

- Tek uçlu, kondansatörlü, D = 0,5: sargıda 6 V × 5 µs = 30 V·µs. N = 30 × 10⁻⁶ / (0,26 × 20 × 10⁻⁶) ≈ 5,8; yani en az 6 sarım.
- Çift uçlu, her yönde en çok 5 µs: 12 V × 5 µs = 60 V·µs. N ≈ 11,5; yani en az 12 sarım.

Frekans 50 kHz'e inerse volt-saniye ve gereken sarım sayısı iki katına çıkar. Yöntemin güç trafosundaki uygulaması [ferrit trafo sarım hesabı rehberinde](https://www.ferritnuve.com/blog/ferrit-trafo-sarim-hesabi), doyma payının nedeni [nüve doyması rehberindedir](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi).

## Mıknatıslanma akımı neden ayrıca kontrol edilir?

Doyma hesabı en az sarım sayısını verir, ama mıknatıslanma akımını sınırlamaz. Bu akım gate akımına eklenir ve sürücünün çıkışında akım yön değiştirebilir; sürücü iki yönlü akıma dayanmalıdır. [1][3]

Örnekteki 12 sarımda AL = 1500 nH varsayılırsa Lm = 12² × 1500 nH = 216 µH, tepeden tepeye mıknatıslanma akımı 60 V·µs / 216 µH ≈ 0,28 A olur. 24 sarımda Lm = 864 µH ve akım yaklaşık 0,07 A'dir. Sarım artışının sınırını sargı penceresi, tel direnci ve kaçak endüktans çizer.

## Kaçak endüktans yükselme süresini nasıl etkiler?

[Kaçak endüktans](https://www.ferritnuve.com/sozluk#kacak-enduktans) gate akım yoluna seri girer ve akımın yükselme hızını sınırlar. Infineon'un örneğinde 12 V ve 470 nH ile di/dt yaklaşık 25,5 mA/ns'dir; 10 nC'luk gate-source yükünün dolması yaklaşık 28 ns sürer. Kaçak endüktans çınlamaya ve istenmeyen açılmaya da yol açabilir. [3]

Kaçağı sargı düzeni belirler. TI, toroid nüvede sargıların bifilar veya trifilar, pot nüvede her sargının tek katman sarılmasını önerir. [1] Sargıları yaklaştırmak yalıtım gereksinimiyle birlikte değerlendirilmelidir.

## Creepage ve hipot: izolasyon nasıl belirtilir?

İzolasyon değeri en kötü çalışma koşuluna göre seçilmelidir. [2] Yalnızca “3 kV izolasyon” yazmak yetmez; test gerilimi, süresi, yüzeysel kaçak yolu (creepage), hava mesafesi (clearance) ve yalıtım sınıfı ayrı ayrı verilir. İki üretici örneği:

- **Vishay MGDT:** sürücü-gate arasında 1 dakika 3750 VAC, iki gate sargısı arasında 2500 VAC; sürücü-gate arasında en az 8 mm creepage ve clearance. [4]
- **TDK InsuGate:** creepage en az 9 mm, clearance en az 8,14 mm, 3 kV RMS yüksek gerilim testi, üç kat yalıtımlı tel. [5]

Bu değerler ilgili üreticilerin parçalarına aittir. Hipot bir dayanım testidir, sürekli çalışma gerilimi değildir: aynı TDK serisinde takviyeli yalıtım için çalışma gerilimi 300 V AC verilir. [5]

## Artek’te projenize özel gate sürücü trafosu talebi

Gate sürücü trafosu bir yüksek frekans ferrit transformatörüdür. Artek Elektronik 1987'den bu yana faaliyettedir ve 2008'den bu yana sipariş üzerine yüksek frekans ferrit transformatör üretir; gate sürücü trafosu taleplerini teknik ekibimiz bu kapsamda değerlendirir. Teklif en geç 2 gün içinde verilir; ücretli numune onaylandıktan sonra seri üretime geçilir, minimum adet yoktur. Talebinizde şunları belirtin:

- Sürme gerilimi, anahtarlama frekansı, en büyük görev oranı ve sürme biçimi (tek uçlu veya çift uçlu).
- Çıkış sayısı, sarım oranı ve gereken volt-saniye.
- MOSFET veya IGBT modeli, toplam gate yükü ve tepe gate akımı.
- En yüksek kaçak endüktans, en düşük mıknatıslanma endüktansı, varsa sargılar arası kapasite sınırı.
- Çalışma gerilimi, yalıtım sınıfı, hipot, creepage ve clearance.
- Kılıf, bacak düzeni, en büyük ölçüler, ortam sıcaklığı, numune ve seri adet.

Hazırlık için [özel trafo teklif rehberine](https://www.ferritnuve.com/blog/ozel-trafo-teklif-rehberi) ve [özel üretim sayfasına](https://www.ferritnuve.com/ozel-uretim) bakabilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### Gate sürücü trafosu ile darbe trafosu aynı şey midir?

Gate sürücü trafosu, darbe trafosunun gate sürmek için kullanılan türüdür. Yarı iletken üreticilerinin belgelerinde iki ad aynı parça için geçer. Talepte yalnızca “darbe trafosu” yazıyorsa kullanım yeri, volt-saniye değeri ve sarım oranı da eklenmelidir.

### Gate sürücü trafosu %50'nin üzerinde görev oranıyla çalışır mı?

Kondansatörlü tek uçlu devrede çalışabilir, ancak görev oranı büyüdükçe açık durumdaki gate gerilimi düşer; sekonder tarafta DC restore devresi gerekir. Açma ve kapamada aynı gerilimi kullanan çift uçlu sürmede sınır %50'dir.

### Hazır bir gate sürücü trafosu ne zaman yeterlidir?

Veri sayfasındaki volt-saniye değeri uygulamanın en yüksek değerine eşit veya ondan büyükse, sarım oranı, kaçak endüktans, izolasyon ve kılıf da uyuyorsa hazır parça yeterlidir. Çıkış sayısı, oran, yalıtım mesafesi veya bacak düzeni uymuyorsa özel üretim değerlendirilir.

## Teknik kaynaklar

- [1] [Texas Instruments: MOSFET ve IGBT gate sürücü devrelerinin temelleri (SLUA618A)](https://www.ti.com/lit/ml/slua618a/slua618a.pdf).
- [2] [Coilcraft: Anahtarlamalı güç kaynakları, gate sürücüler ve endüstriyel uygulamalar için transformatörlere giriş](https://www.coilcraft.com/getmedia/dfcc40da-a2b8-453a-ac59-bb412782daa8/Coilcraft_PowerTransformers_eBook.pdf).
- [3] [Infineon: EiceDRIVER izole gate sürme çözümleri uygulama notu](https://www.infineon.com/assets/row/public/documents/24/42/infineon-gatedriveric-eicedriver-isolated-gate-driving-solutions-applicationnotes-en.pdf).
- [4] [Vishay: MGDT minyatür gate sürücü trafoları](https://www.vishay.com/docs/48292/_mgdt_vmn_pt0524_1801.pdf).
- [5] [TDK: B78541A InsuGate serisi SMT gate sürücü trafoları](https://www.tdk-electronics.tdk.com/inf/85/ds/b78541a-ui7.pdf).
- [6] [TDK: SIFERRIT N87 malzeme verileri](https://www.tdk-electronics.tdk.com/download/528882/990c299b916e9f3eaf7c5d2bd6e3d0ea/pdf-n87.pdf).
