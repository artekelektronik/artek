# PFC bobini nedir? Aktif PFC devresinde endüktans, tepe akım ve nüve seçimi

PFC bobini, aktif güç faktörü düzeltme (PFC) devresinde doğrultucu ile yükseltici (boost) anahtar arasında duran ve şebekeden çekilen akımı gerilimle aynı biçime getirmeye yarayan güç indüktörüdür. Endüktansı ve tepe akımı en düşük giriş gerilimi ile tam yükte hesaplanır, çünkü akım bu noktada en yüksektir. Nüve olarak genellikle toz nüve veya hava aralıklı ferrit kullanılır; seçimi çalışma modu, akım dalgalılığı ve kayıplar belirler.

## PFC nedir, aktif PFC ne yapar?

Güç faktörü, gerçek gücün (W) görünür güce (VA) oranıdır. PFC'siz bir anahtarlamalı güç kaynağında doğrultucudan sonraki kondansatör yalnızca gerilimin tepe noktalarında dolar; akım kısa ve yüksek darbeler halinde çekilir. PFC, giriş akımını şebeke gerilimine benzeterek harmonikleri azaltır. onsemi, IEC 61000-3-2'nin giriş akımı harmoniklerini 39. harmoniğe kadar sınırladığını belirtir. [2]

- **Pasif PFC:** Aynı noktaya konan tek bir bobin akım darbesini yayar; demir nüve ve bakır sargı nedeniyle büyük ve ağırdır. [2]
- **Aktif PFC:** Doğrultucu ile depolama kondansatörü arasına anahtarlamalı bir dönüştürücü eklenir; en yaygını yükselticidir. [2]

Güç kaynağının genel yapısı için [SMPS rehberine](https://www.ferritnuve.com/blog/smps-nedir) bakın.

## Yükseltici PFC katında bobin nasıl çalışır?

Anahtar iletimdeyken giriş gerilimi bobine uygulanır ve akım Vin/L eğimiyle artar. Anahtar kesime geçince akım diyot üzerinden çıkışa akar ve (Vout − Vin)/L eğimiyle azalır. [3] Şebeke geriliminin tepe değeri 375 V'a kadar çıkabildiği için DC bara 380 V veya üzerinde seçilir. Bobinin girişte olması akımı sürekli kılar, bu da filtrelemeyi kolaylaştırır. [1]

## CCM, CrCM ve DCM bobinden ne ister?

Bobin akımının sıfıra inip inmemesi çalışma modunu belirler:

- **CCM (sürekli iletim):** Tam yükte dalgalılık genellikle ortalama giriş akımının %20-40'ı olarak tasarlanır. Tepe akım düşüktür, fakat CrCM'ye göre daha büyük endüktans gerekir; yüksek güçte tercih edilir. [1]
- **CrCM (kritik iletim, CrM veya sınır modu):** Akım her çevrimde sıfıra iner ve tepe değeri ortalamanın iki katıdır. Bobinden düşük yüksek frekans nüve ve sargı kaybı ile kararlı endüktans beklenir. [1] onsemi bu modu orta güçler (350 W altı) için uygun görür. [3]
- **DCM (kesintili iletim):** Üç mod içinde tepe akımı en yüksek olandır. [1]

Endüktansın CCM'de daha yüksek olması bobinin her zaman daha büyük olacağı anlamına gelmez; boyut, endüktansla birlikte RMS akıma da bağlıdır. [2]

## PFC bobini endüktansı ve tepe akımı nasıl hesaplanır?

Infineon'un CCM yükseltici PFC kılavuzu şu bağıntıları verir: [1]

**L = (1 / r) × (Vac² / Po) × (1 − √2 × Vac / Vo) × (1 / f)**

**Itepe = (√2 × Po / Vac) × (1 + r / 2)**

- Vac: en düşük giriş gerilimi, RMS
- Po: çıkış gücü; Vo: DC bara gerilimi
- f: anahtarlama frekansı
- r: tepeden tepeye dalgalılığın, şebeke tepesindeki giriş akımına oranı

**Örnek (varsayımsal değerler):** Vac = 90 V, Po = 600 W, Vo = 390 V, f = 100 kHz, r = 0,30.

- L = (1 / 0,30) × (90² / 600) × (1 − 127,3 / 390) × 10 µs ≈ 303 µH.
- Şebeke tepesindeki ortalama akım = √2 × 600 / 90 ≈ 9,43 A; dalgalılık ≈ 2,83 A.
- Itepe = 9,43 × 1,15 ≈ 10,8 A.
- RMS akım ≈ 600 / 90 ≈ 6,7 A.

Bu bağıntılar verimi hesaba katmaz. Verim %95 alınırsa giriş gücü artar ve tepe akım yaklaşık 11,4 A olur. Bobinin [doyma akımı](https://www.ferritnuve.com/sozluk#doyma-akimi) hesaplanan tepe akımdan yüksek olmalıdır. [1]

Aynı güç CrCM ile karşılansaydı onsemi'nin Itepe = 2√2 × Po / (η × Vac) bağıntısı, kayıpsız durumda yaklaşık 18,9 A verirdi. [2] CrCM'de frekans sabit değildir; endüktans, izin verilen en düşük anahtarlama frekansına göre seçilir ve hesap yüksek giriş gerilimi için de yinelenir. [2]

## Nüve seçimi: hava aralıklı ferrit mi, toz nüve mi?

Güç indüktöründe enerji hava aralığında depolanır. Bu aralık ferritte tek bir noktada, toz nüvede ise malzemenin içine dağılmış durumdadır. [4]

- **Hava aralıklı ferrit:** Yüksek özdirenci sayesinde yüksek frekansta nüve kaybı düşüktür. Buna karşılık endüktans doymaya kadar yaklaşık sabit kalır, sonra aniden düşer. Doyma akı yoğunluğu sıcaklıkla belirgin biçimde azalır; aralıktaki saçak akısı sargıda ek kayıp ve EMI oluşturabilir. [4]
- **Toz nüve:** Endüktans DC akımla kademeli olarak düşer ve bu düşüş öngörülebilir. Doyma akı yoğunluğu ferritten yüksektir, sıcaklıkla az değişir ve saçak akısı kaybı yoktur. [4]

Toz nüvede kataloğun akımsız endüktans değeri yeterli değildir; hesap, DC ön akım eğrisinden okunan tam yük değeriyle yapılır. Infineon'un 1200 W'lık örneğinde bobin yüksüzken 680 µH, düşük girişte tam yükte yaklaşık 165 µH'dir. Hafif yükte yükselen bu endüktans, yüksek giriş geriliminde CCM'de kalmaya yardım eder. [1]

CrCM'de dalgalılık büyük olduğundan nüve kaybı artar ve ucuz demir tozu nüveyle istenen verime ulaşmak çoğu zaman zorlaşır. onsemi 270 W'lık CrCM örneğinde ferrit nüve ve litz teli kullanır, tepe akı yoğunluğunu 0,25 T dolayında tutar. [2] Ayrıntılar için [nüve doyması ve hava aralığı](https://www.ferritnuve.com/blog/nuve-doymasi-hava-araligi) ile [ferrit ve demir tozu toroid](https://www.ferritnuve.com/blog/ferrit-demir-tozu-toroid) rehberlerine bakın.

## Bobin kayıpları nereden gelir?

Bakır kaybını RMS akım ve sargı direnci, [nüve kaybını](https://www.ferritnuve.com/sozluk#nuve-kaybi) ise akı yoğunluğunun AC salınımı ve frekans belirler. Infineon'un CCM örneğinde düşük girişte bakır kaybı yaklaşık 14 W, ortalama nüve kaybı yaklaşık 0,6 W hesaplanır. [1] Bu dağılım o tasarıma özgüdür; dalgalılık büyüdükçe nüve kaybının payı artar. Kayıp türleri [histerezis, nüve ve bakır kaybı rehberinde](https://www.ferritnuve.com/blog/histerezis-cekirdek-kaybi-bakir-kaybi) açıklanır.

## Sıfır akım algılama (ZCD) sargısı ne zaman gerekir?

CrCM denetleyicisi yeni çevrimi bobin akımı sıfıra indiğinde başlatır. Bunu algılamanın yaygın yolu, bobine bobin geriliminin ölçeklenmiş kopyasını veren küçük bir yardımcı sargı eklemektir. [3]

Sarım oranı denetleyicinin eşiğine göre seçilir. NCP1608 için üst sınır (Vout − √2 × Vac,maks) / 1,55 V'tur; [3] 400 V çıkış ve 265 V girişte bu yaklaşık 16:1 eder. Bazı devreler akımı dirençle algılar ve bu sargıya gerek duymaz. [2] Teklif isterken denetleyici modelini, sarım oranını ve sargı yönünü belirtin.

## Artek’te projenize özel PFC bobini talebi

Artek Elektronik 2008'den bu yana sipariş üzerine üretim yapar; toroid ve çubuk nüveli indüktörler ile yüksek frekanslı ferrit trafolar projenize özel üretilen ürünler arasındadır. PFC bobini taleplerini teknik ekibimiz nüve, akım ve ısınma koşullarına göre ayrıca değerlendirir. Uygun bulunan işlerde teklif en geç 2 gün içinde verilir; ücretli numune onaylandıktan sonra seri üretime geçilir. Talebinizde şunları belirtin:

- Giriş gerilimi aralığı, çıkış gücü ve DC bara gerilimi.
- Çalışma modu (CCM, CrCM, DCM) ve anahtarlama frekansı veya frekans aralığı.
- Tam yükte gereken en düşük endüktans ve izin verilen dalgalılık.
- Tepe ve RMS akım.
- Boyut sınırları, montaj biçimi, ortam sıcaklığı ve soğutma koşulu.
- Varsa ZCD sargısının oranı, yönü ve yalıtım gereksinimi.
- Numune adedi ve öngörülen seri adet.

Hazırlık için [özel indüktör teklif rehberine](https://www.ferritnuve.com/blog/ozel-induktor-teklif-rehberi) bakabilir, [özel üretim sayfasını](https://www.ferritnuve.com/ozel-uretim) inceleyebilir veya doğrudan [Artek’e talep gönderebilirsiniz](https://www.ferritnuve.com/contact).

## Sık sorulan sorular

### PFC bobini doyarsa ne olur?

Endüktans düşer, akım dalgalılığı ve tepe akım büyür, anahtar daha fazla zorlanır. Hava aralıklı ferritte bu düşüş ani, toz nüvede kademelidir. Bu nedenle doyma akımı, en düşük giriş gerilimi ve tam yükteki tepe akımdan yüksek seçilir.

### PFC bobini ile EMI filtre bobini aynı şey midir?

Hayır. PFC bobini her anahtarlama çevriminde enerji depolayıp çıkışa aktaran bir güç indüktörüdür. EMI filtre bobini ise şebeke girişinde durur ve anahtarlamadan kalan yüksek frekanslı gürültüyü bastırır. İki parça birbirinin yerine kullanılmaz.

### PFC bobini neden en düşük giriş gerilimine göre hesaplanır?

Aynı çıkış gücü için giriş gerilimi düştükçe şebekeden çekilen akım artar. Tepe akım, RMS akım ve bakır kaybı bu yüzden en düşük girişte ve tam yükte en yüksek değerine ulaşır. Yüksek giriş gerilimi ve hafif yük ayrıca kontrol edilir.

### PFC bobini için toroid nüve kullanılabilir mi?

Evet. Toz malzemeden toroid nüveler PFC bobinlerinde yaygındır. Sarım sayısı yüksekse karkaslı bir nüve biçimi sarımı kolaylaştırabilir. Aralıksız yüksek geçirgenlikli bir ferrit toroid ise düşük akımda doyabileceği için enerji depolayan bu göreve genellikle uygun değildir.

## Teknik kaynaklar

- [1] [Infineon: CCM yükseltici PFC dönüştürücü tasarım kılavuzu](https://www.infineon.com/assets/row/public/documents/24/42/infineon-applicationnote-pfcccmboostconverterdesignguide-applicationnotes-en.pdf).
- [2] [onsemi: Güç faktörü düzeltme (PFC) el kitabı (HBD853)](https://www.onsemi.com/pub/collateral/hbd853-d.pdf).
- [3] [onsemi: NCP1608 kritik iletim modlu PFC denetleyicisi veri sayfası](https://www.onsemi.com/download/data-sheet/pdf/ncp1608-d.pdf).
- [4] [Magnetics Inc.: İndüktörler için nüve malzemesi ve biçimi seçimi](https://www.mag-inc.com/design/design-guides/inductor-core-material-and-shape-choices).
