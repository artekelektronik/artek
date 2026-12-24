// One production page per product, under /ozel-uretim/<slug>, for people looking for a firm to make the part.
// Only facts the owner confirmed: what is produced, 1 W-10 kVA, quote within 2 days, paid sample, no minimum quantity.
type Item = {title: string; text: string};
type Copy = {
  name: string; // short name: breadcrumb, links and the quote form's subject
  metaTitle: string;
  description: string;
  title: string;
  lead: string;
  madeTitle: string;
  made: Item[];
  imageAlt: string;
  imageCaption: string;
  steps: Item[];
  sendIntro: string;
  send: string[];
  example: string; // sample request shown in the empty message box
  faq: {question: string; answer: string}[];
};
export type ProductionPage = {slug: string; image: string; guides: string[]; tr: Copy; en: Copy};

export const productionPages: ProductionPage[] = [
  {
    slug: "smps-trafo-uretimi",
    image: "/products/ferrit-nuve-ailesi.jpg",
    guides: ["ferrit-trafo-sarim-hesabi", "smps-trafosu-nuve-karkas-secimi", "flyback-trafosu-nuve-hava-araligi", "trafo-karkasi-secimi", "smps-nedir"],
    tr: {
      name: "SMPS trafo üretimi",
      metaTitle: "SMPS Trafo Sarımı ve Ferrit Trafo Üretimi | Artek Elektronik",
      description: "Devrenize özel SMPS trafo sarımı ve ferrit trafo üretimi. 1 W – 10 kVA, minimum adet yok, en geç 2 günde teklif, numune onayıyla seri üretim.",
      title: "SMPS trafo sarımı ve ferrit trafo üretimi",
      lead: "Artek Elektronik, güç kaynağı ve dönüştürücü geliştiren firmalar ile Ar-Ge ekipleri için sipariş üzerine SMPS trafosu üretir. Ferrit nüveli yüksek frekans transformatörünüzü; nüvesi, karkası ve sargı yapısıyla birlikte devrenizin değerlerine göre hazırlarız.",
      madeTitle: "Hangi SMPS trafolarını üretiyoruz",
      made: [
        {title: "Flyback trafoları", text: "Enerjiyi nüvedeki hava aralığında depolayan trafolar. Primer endüktansı ve tepe akım, üretimin iki temel değeridir."},
        {title: "Forward, push-pull ve köprü trafoları", text: "Enerjiyi doğrudan çıkışa aktaran trafolar. Sarım oranı, giriş aralığınıza ve en büyük görev oranına göre belirlenir."},
        {title: "Çok çıkışlı trafolar", text: "Ana çıkışın yanında ek çıkış veya yardımcı besleme sargısı isteyen devreler için."},
      ],
      imageAlt: "Farklı biçimlerde ferrit nüveler: EE, ETD, RM, çömlek ve U nüveler",
      imageCaption: "SMPS trafolarında kullanılan ferrit nüve aileleri. Trafonuzun nüvesi güce, frekansa ve karttaki yere göre seçilir.",
      steps: [
        {title: "Devrenizi anlatın", text: "Topoloji, frekans, giriş aralığı ve çıkışları yazın. Sarım hesabınız varsa ekleyin."},
        {title: "Nüve ve sargı yapısı", text: "Teknik ekibimiz nüveyi, karkası, tel tipini ve sargı düzenini değerlendirir; teklifiniz en geç 2 günde gelir."},
        {title: "Kartınızda deneyin", text: "Ücretli numuneyi kendi devrenizde çalıştırır, ısınmayı ve çıkış gerilimlerini görürsünüz."},
        {title: "Seri üretim", text: "Numuneyi onayladığınızda seri üretim başlar. Teslim süresi nüve, karkas ve tele göre teklifte yazılır."},
      ],
      sendIntro: "Elinizde olanları yazmanız yeterli; eksik kalanı teknik ekibimiz sorar.",
      send: [
        "Topoloji: flyback, forward, push-pull, yarım veya tam köprü",
        "Anahtarlama frekansı",
        "Giriş gerilimi aralığı",
        "Her çıkışın gerilimi ve akımı",
        "Giriş ile çıkış arasında istenen yalıtım",
        "Karttaki yer: taban ölçüsü ve en fazla yükseklik",
        "Numune ve seri adet",
      ],
      example: "Örn. Flyback, 100 kHz, giriş 300–375 V DC, çıkış 12 V 5 A, 200 adet",
      faq: [
        {question: "SMPS trafo sarımı için minimum adet var mı?", answer: "Hayır, sabit bir minimum adet yoktur. Adet işe göre değerlendirilir; önce ücretli numune, onayınızdan sonra seri üretim yapılır."},
        {question: "SMPS trafosunun fiyatını neler belirler?", answer: "Nüvenin boyutu ve malzemesi, karkas, tel tipi, sargı sayısı, yalıtım isteği ve sipariş adedi belirler. Bu yüzden sabit fiyat listesi yoktur; değerlerinizi gönderdiğinizde en geç 2 gün içinde teklif veririz."},
        {question: "Sarım hesabını benim yapmam gerekiyor mu?", answer: "Gerekmiyor. Hazır hesabınız varsa teknik ekibimiz onu değerlendirir, yoksa çalışma koşullarınızdan başlar. Hesabı kendiniz görmek isterseniz SMPS trafo sarım hesabı rehberimiz adım adım bir örnek içerir."},
        {question: "Elimde yalnızca eski trafo var, teklif alabilir miyim?", answer: "Evet, talep gönderebilirsiniz. Trafonun fotoğrafını, ölçülerini, üzerindeki yazıları ve kullanıldığı cihazı yazın. Hangi ölçümün eksik olduğunu teknik ekibimiz size bildirir."},
      ],
    },
    en: {
      name: "SMPS transformer production",
      metaTitle: "SMPS and Ferrite Transformer Manufacturer | Artek Elektronik",
      description: "SMPS and high-frequency ferrite transformers built for your circuit. 1 W to 10 kVA, no minimum quantity, quote within 2 days, sample before series production.",
      title: "SMPS and ferrite transformer manufacturing",
      lead: "Artek Elektronik makes SMPS transformers to order for companies and R&D teams that develop power supplies and converters. We prepare your high-frequency ferrite transformer, including its core, bobbin and winding structure, to the values of your circuit.",
      madeTitle: "SMPS transformers we make",
      made: [
        {title: "Flyback transformers", text: "These store energy in the core's air gap. Primary inductance and peak current are the two values production starts from."},
        {title: "Forward, push-pull and bridge transformers", text: "These pass energy straight to the output. The turns ratio follows from your input range and maximum duty cycle."},
        {title: "Multi-output transformers", text: "For circuits that need extra outputs or an auxiliary supply winding next to the main output."},
      ],
      imageAlt: "Ferrite cores in different shapes: EE, ETD, RM, pot and U cores",
      imageCaption: "Ferrite core families used in SMPS transformers. Yours is chosen by power, frequency and the space on your board.",
      steps: [
        {title: "Describe your circuit", text: "Tell us the topology, frequency, input range and outputs. Add your turns calculation if you have one."},
        {title: "Core and winding structure", text: "Our technical team reviews the core, bobbin, wire type and winding order. You get a quote within 2 days."},
        {title: "Try it on your board", text: "You run the paid sample in your own circuit and check heating and output voltages."},
        {title: "Series production", text: "Series production starts once you approve the sample. The quote states the lead time, which depends on core, bobbin and wire."},
      ],
      sendIntro: "Send what you have; our technical team will ask for anything missing.",
      send: [
        "Topology: flyback, forward, push-pull, half or full bridge",
        "Switching frequency",
        "Input voltage range",
        "Voltage and current of each output",
        "Insulation required between input and output",
        "Space on the board: footprint and maximum height",
        "Sample and series quantities",
      ],
      example: "e.g. Flyback, 100 kHz, input 300–375 V DC, output 12 V 5 A, 200 pcs",
      faq: [
        {question: "Is there a minimum order for SMPS transformers?", answer: "No, there is no fixed minimum quantity. Each job is assessed on its own: a paid sample first, then series production after your approval."},
        {question: "What determines the price of an SMPS transformer?", answer: "Core size and material, bobbin, wire type, number of windings, insulation requirements and order quantity. That is why there is no fixed price list; send your values and we will quote within 2 days."},
        {question: "Do I have to calculate the turns myself?", answer: "No. If you have a calculation, our technical team reviews it; if not, they start from your operating conditions. If you want to follow the maths, our turns calculation guide works through an example."},
        {question: "I only have an old transformer. Can I still get a quote?", answer: "Yes, you can send a request. Include a photo, the dimensions, any markings and the device it came from. Our technical team will tell you which measurements are missing."},
      ],
    },
  },
  {
    slug: "toroid-trafo-imalati",
    image: "/products/yassi-tel/toroid.webp",
    guides: ["toroid-trafo-nedir", "sac-nuveli-sebeke-trafosu", "ozel-trafo-teklif-rehberi", "ozel-transformator-uretimi"],
    tr: {
      name: "Toroid trafo imalatı",
      metaTitle: "Toroid Trafo İmalatı, Siparişe Özel | Artek Elektronik",
      description: "Siparişe özel toroid trafo imalatı. 220 V şebeke girişi, istediğiniz çıkış gerilimleri, 10 kVA'ya kadar, minimum adet yok, en geç 2 günde teklif.",
      title: "Siparişe özel toroid trafo imalatı",
      lead: "Artek Elektronik, ses sistemi, ölçüm cihazı ve endüstriyel cihaz üreten firmalar için sipariş üzerine toroid şebeke trafosu üretir. 50/60 Hz toroid trafonuzu; istediğiniz giriş ve çıkış gerilimlerine, güce ve kasanızdaki yere göre hazırlarız.",
      madeTitle: "Hangi toroid trafoları üretiyoruz",
      made: [
        {title: "Tek çıkışlı", text: "220 V şebeke gerilimini cihazınızın ihtiyacı olan tek bir gerilime dönüştürür."},
        {title: "Çift ve çok çıkışlı", text: "Simetrik besleme isteyen devreler veya aynı trafodan birkaç ayrı gerilim alan cihazlar için."},
        {title: "Ölçüye göre", text: "Toroid gövdenin çapı ve yüksekliği aynı güçte farklı oranlarda seçilebilir; alçak kasalarda bu fark önemlidir."},
      ],
      imageAlt: "Halka nüve üzerinde üç ayrı yassı tel sargısı bulunan bobin numunesi",
      imageCaption: "Toroid nüve üzerine sarım örneği: üç sargılı bobin numunemiz. Şebeke trafosunda sargılar halkanın çevresine yayılır.",
      steps: [
        {title: "Gerilimleri yazın", text: "Giriş gerilimini, her çıkışın gerilimini ve akımını, bir de ayırabildiğiniz çap ve yüksekliği bildirin."},
        {title: "Nüve ve sargılar", text: "Teknik ekibimiz nüve ölçüsünü, tel kesitini ve sargılar arası yalıtımı değerlendirir; teklifiniz en geç 2 günde gelir."},
        {title: "Cihazınızda deneyin", text: "Ücretli numuneyi kasanıza takar; ilk açılışı, ısınmayı ve ses seviyesini kendi cihazınızda görürsünüz."},
        {title: "Seri üretim", text: "Seri üretim, numuneyi onaylamanızla başlar. Teslim süresi nüve ve tele göre teklifte yazılır."},
      ],
      sendIntro: "Çıkış gerilimini boşta mı, yük altında mı istediğinizi belirtin; ikisi aynı değildir.",
      send: [
        "Giriş gerilimi ve frekansı",
        "Her çıkışın gerilimi ve akımı",
        "Çıkışlar ayrı mı, orta uçlu mu olacak",
        "Yükün türü: doğrultucu, ses yükselteci, motor, ısıtıcı",
        "En fazla çap ve yükseklik",
        "Montaj ve kablo uçlarının uzunluğu",
        "Uyulması gereken standart, numune ve seri adet",
      ],
      example: "Örn. 230 V giriş, 2 x 24 V 5 A çıkış, en fazla 60 mm yükseklik, 50 adet",
      faq: [
        {question: "Toroid trafo fiyatı neye göre belirlenir?", answer: "Güç, çıkış sayısı, tel kesiti, yalıtım isteği, montaj ve adet belirler. Her trafo siparişe özel hazırlandığı için liste fiyatı yoktur; değerlerinizi gönderdiğinizde en geç 2 gün içinde teklif veririz."},
        {question: "En fazla kaç VA toroid trafo üretiyorsunuz?", answer: "Genel çalışma aralığımız 1 W ile 10 kVA arasıdır. Daha yüksek güçler için talebinizi iletin; teknik ekibimiz değerlendirip yanıt verir."},
        {question: "Toroid trafo ilk açılışta sigorta attırır mı?", answer: "Attırabilir. Toroid nüvede hava aralığı olmadığı için ilk çalıştırma akımı yüksek olabilir. Gecikmeli sigorta veya primere seri NTC termistör bunun için kullanılır. Kullandığınız sigortayı talebinize yazın, trafo buna göre değerlendirilsin."},
        {question: "Mevcut EI trafomun yerine toroid yaptırabilir miyim?", answer: "Talep gönderebilirsiniz. Mevcut trafonun etiketindeki gerilim ve akımları, bağlantı şemasını ve kasadaki boş yeri yazın. Montaj deliği farklı olacağı için yerin fotoğrafı da işe yarar."},
      ],
    },
    en: {
      name: "Toroidal transformer production",
      metaTitle: "Custom Toroidal Transformer Manufacturer | Artek Elektronik",
      description: "Toroidal mains transformers made to order: 220 V input, the output voltages you need, up to 10 kVA, no minimum quantity, quote within 2 days.",
      title: "Custom toroidal transformer manufacturing",
      lead: "Artek Elektronik makes toroidal mains transformers to order for companies that build audio systems, measuring instruments and industrial equipment. We prepare your 50/60 Hz toroidal transformer to the input and output voltages, power and enclosure space you specify.",
      madeTitle: "Toroidal transformers we make",
      made: [
        {title: "Single output", text: "Converts the 220 V mains to the one voltage your equipment needs."},
        {title: "Dual and multiple outputs", text: "For circuits with a symmetrical supply, or equipment that takes several separate voltages from one transformer."},
        {title: "Sized to fit", text: "For the same power, a toroid's diameter and height can be chosen in different proportions, which matters in low enclosures."},
      ],
      imageAlt: "Sample coil with three separate flat wire windings on a ring core",
      imageCaption: "Winding on a toroidal core: our sample coil with three windings. In a mains transformer the windings are spread around the ring.",
      steps: [
        {title: "State the voltages", text: "Give the input voltage, the voltage and current of each output, and the diameter and height you can spare."},
        {title: "Core and windings", text: "Our technical team reviews core size, wire cross-section and insulation between windings. You get a quote within 2 days."},
        {title: "Try it in your equipment", text: "You fit the paid sample in your enclosure and check switch-on, heating and noise in your own equipment."},
        {title: "Series production", text: "Series production starts when you approve the sample. The quote states the lead time, which depends on core and wire."},
      ],
      sendIntro: "Say whether you mean the output voltage at no load or under load; they are not the same.",
      send: [
        "Input voltage and frequency",
        "Voltage and current of each output",
        "Separate outputs or a centre tap",
        "Type of load: rectifier, audio amplifier, motor, heater",
        "Maximum diameter and height",
        "Mounting and lead length",
        "The standard to be met, sample and series quantities",
      ],
      example: "e.g. 230 V in, 2 x 24 V 5 A out, 60 mm maximum height, 50 pcs",
      faq: [
        {question: "What determines the price of a toroidal transformer?", answer: "Power, number of outputs, wire cross-section, insulation requirements, mounting and quantity. Every transformer is made to order, so there is no list price; send your values and we will quote within 2 days."},
        {question: "What is the largest toroidal transformer you make?", answer: "Our general working range is 1 W to 10 kVA. For higher ratings, send us your requirement and our technical team will review it and reply."},
        {question: "Can a toroidal transformer blow the fuse at switch-on?", answer: "It can. A toroidal core has no air gap, so the switch-on current can be high. A slow-blow fuse or an NTC thermistor in series with the primary is used to deal with this. Tell us which fuse you use so it can be taken into account."},
        {question: "Can I replace my EI transformer with a toroidal one?", answer: "You can send a request. Include the voltages and currents on the present transformer's label, the wiring diagram and the free space in the enclosure. The mounting holes will differ, so a photo of the space helps too."},
      ],
    },
  },
  {
    slug: "izolasyon-trafosu-imalati",
    image: "/products/karkaslar.jpg",
    guides: ["izolasyon-trafosu-nedir", "sac-nuveli-sebeke-trafosu", "ozel-trafo-teklif-rehberi", "ozel-transformator-uretimi"],
    tr: {
      name: "İzolasyon trafosu imalatı",
      metaTitle: "İzolasyon Trafosu İmalatı, 220/220 V ve Özel | Artek Elektronik",
      description: "220/220 V ve istediğiniz gerilimlerde izolasyon trafosu imalatı. 10 kVA'ya kadar, minimum adet yok, en geç 2 günde teklif, önce numune.",
      title: "Projenize özel izolasyon trafosu imalatı",
      lead: "Artek Elektronik, şebekeden elektriksel olarak ayrılması gereken cihaz, pano ve test düzenleri için sipariş üzerine izolasyon trafosu üretir. 220/220 V gibi bire bir oranlı trafoları da, gerilimi düşüren veya yükselten izolasyonlu trafoları da istediğiniz güç ve yalıtım değerlerine göre hazırlarız.",
      madeTitle: "Hangi izolasyon trafolarını üretiyoruz",
      made: [
        {title: "Bire bir oranlı (220/220 V)", text: "Gerilimi değiştirmeden cihazı şebekeden ayırır. Servis tezgâhı ve test düzenlerinde yaygındır."},
        {title: "Gerilim değiştiren", text: "Sargıları ayrı kalırken çıkışı ihtiyacınız olan gerilime düşürür veya yükseltir."},
        {title: "Cihaz içi", text: "Kasanızdaki yere, bağlantı biçimine ve montaj noktalarına göre boyutlandırılır."},
      ],
      imageAlt: "Farklı boylarda tek ve çok bölmeli trafo karkasları",
      imageCaption: "Tedarik ettiğimiz trafo karkasları. Bölmeli karkas, primer ile sekonder sargıyı birbirinden ayrı tutmanın yollarından biridir.",
      steps: [
        {title: "Yükünüzü yazın", text: "Trafoya bağlanacak cihazların toplam VA gücünü, giriş ve çıkış gerilimini bildirin."},
        {title: "Yalıtım ve yapı", text: "Teknik ekibimiz nüveyi, sargıların ayrılmasını ve montaj biçimini değerlendirir; teklifiniz en geç 2 günde gelir."},
        {title: "Numuneyi yük altında görün", text: "Ücretli numuneyi kendi yükünüzle çalıştırır, çıkış gerilimini ve ısınmayı kontrol edersiniz."},
        {title: "Seri üretim", text: "Üretim, numune onayınızla başlar. Teslim süresi nüve ve tel ihtiyacına göre teklifte yazılır."},
      ],
      sendIntro: "Yalıtım isteği işten işe değişir; bu yüzden kullanım yerini mutlaka yazın.",
      send: [
        "Kullanım yeri: servis tezgâhı, pano, ölçüm düzeni veya cihaz içi",
        "Giriş ve çıkış gerilimi, frekans, faz sayısı",
        "Toplam güç (VA) ve kalkışta yüksek akım çeken yükler",
        "Sargılar arasında istenen test gerilimi ve süresi",
        "Elektrostatik ekran gerekip gerekmediği",
        "Uyulması gereken standart, varsa istenen belge",
        "Ölçü sınırı, montaj ve bağlantı biçimi, adet",
      ],
      example: "Örn. 230 V giriş, 230 V çıkış, 1000 VA, servis tezgâhı için, 5 adet",
      faq: [
        {question: "220/220 izolasyon trafosu üretiyor musunuz?", answer: "Evet, sipariş üzerine üretiyoruz. Türkiye'de şebekenin anma gerilimi 230 V olduğu için talebinizde giriş gerilimini ve yük altında istediğiniz çıkış gerilimini ayrı ayrı yazın."},
        {question: "Kaç VA izolasyon trafosu gerektiğini nasıl bulurum?", answer: "Aynı anda çalışacak cihazların etiketindeki VA değerlerini toplayın. Motor veya büyük kondansatörlü güç kaynağı varsa ayrıca belirtin, çünkü bu yükler kalkışta anma akımının üzerinde akım çeker. Çalışma aralığımız 10 kVA'ya kadardır; üzeri için talebinizi iletin."},
        {question: "Ekranlı izolasyon trafosu isteyebilir miyim?", answer: "Talebinizde belirtebilirsiniz. “İzolasyon” kelimesi tek başına ekran anlamına gelmez; ekran istediğinizi ve hangi uca bağlanacağını yazın, teklifte buna göre yanıt verelim."},
        {question: "Belirli bir standarda göre imalat istiyorum, ne yapmalıyım?", answer: "Standardın adını ve beklediğiniz test belgesini talebinize yazın. Hangi belgenin sağlanabileceği teklif aşamasında, üretime başlamadan netleşir."},
      ],
    },
    en: {
      name: "Isolation transformer production",
      metaTitle: "Isolation Transformer Manufacturer, Custom 1:1 | Artek Elektronik",
      description: "Isolation transformers made to order, 220/220 V or your own voltages. Up to 10 kVA, no minimum quantity, quote within 2 days, sample first.",
      title: "Custom isolation transformer manufacturing",
      lead: "Artek Elektronik makes isolation transformers to order for equipment, panels and test setups that must be electrically separated from the mains. We build 1:1 units such as 220/220 V as well as isolated step-down and step-up transformers, to the power and insulation values you need.",
      madeTitle: "Isolation transformers we make",
      made: [
        {title: "1:1 ratio (220/220 V)", text: "Separates the equipment from the mains without changing the voltage. Common on service benches and in test setups."},
        {title: "Voltage-changing", text: "Steps the output down or up to the voltage you need while the windings stay separate."},
        {title: "Built into equipment", text: "Sized for the space, connections and mounting points in your enclosure."},
      ],
      imageAlt: "Transformer bobbins in different sizes, with single and multiple sections",
      imageCaption: "Transformer bobbins we supply. A sectioned bobbin is one way to keep the primary and secondary windings apart.",
      steps: [
        {title: "Tell us the load", text: "Give the total VA of the equipment to be connected and the input and output voltages."},
        {title: "Insulation and construction", text: "Our technical team reviews the core, the separation of the windings and the mounting. You get a quote within 2 days."},
        {title: "See the sample under load", text: "You run the paid sample with your own load and check output voltage and heating."},
        {title: "Series production", text: "Production starts with your approval of the sample. The quote states the lead time, which depends on core and wire."},
      ],
      sendIntro: "Insulation needs differ from job to job, so always tell us where the transformer will be used.",
      send: [
        "Where it is used: service bench, panel, measurement setup or inside equipment",
        "Input and output voltage, frequency, number of phases",
        "Total power (VA) and any loads with a high starting current",
        "Test voltage and duration required between windings",
        "Whether an electrostatic screen is needed",
        "The standard to be met and any document you need",
        "Size limits, mounting, connections and quantity",
      ],
      example: "e.g. 230 V in, 230 V out, 1000 VA, for a service bench, 5 pcs",
      faq: [
        {question: "Do you make 220/220 V isolation transformers?", answer: "Yes, to order. The nominal mains voltage in Türkiye is 230 V, so please state your input voltage and the output voltage you want under load separately."},
        {question: "How do I work out the VA rating I need?", answer: "Add up the VA ratings on the labels of all equipment that will run at the same time. Mention motors and power supplies with large capacitors, because they draw more than their rated current when starting. Our working range goes up to 10 kVA; send us your requirement if you need more."},
        {question: "Can I ask for a screened isolation transformer?", answer: "You can specify it in your request. The word “isolation” alone does not mean a screen is included; say that you want one and where it connects, and our quote will answer that point."},
        {question: "I need the transformer made to a specific standard. What should I do?", answer: "Name the standard and the test document you expect in your request. Which documents can be provided is settled at the quote stage, before production starts."},
      ],
    },
  },
  {
    slug: "sok-bobini-imalati",
    image: "/products/yassi-tel/toroid.webp",
    guides: ["toroid-nedir", "ortak-mod-sok-bobini-secimi", "ozel-induktor-teklif-rehberi", "toroid-bobin-sarimi", "ferrit-boncuk-sok-bobini-farki", "emi-filtre-devresi"],
    tr: {
      name: "Şok bobini imalatı",
      metaTitle: "Şok Bobini ve İndüktör İmalatı, Siparişe Özel | Artek Elektronik",
      description: "Ortak mod şok bobini, toroid ve çubuk nüveli indüktör imalatı. Endüktans ve akım değerinize göre, minimum adet yok, en geç 2 günde teklif.",
      title: "Şok bobini ve indüktör imalatı",
      lead: "Artek Elektronik, EMI filtresi, güç kaynağı ve sürücü devresi üreten firmalar için sipariş üzerine şok bobini üretir. Ortak mod şok bobinlerini ve toroid ya da çubuk nüveli güç indüktörlerini, verdiğiniz endüktans, akım ve ölçü değerlerine göre hazırlarız.",
      madeTitle: "Hangi şok bobinlerini üretiyoruz",
      made: [
        {title: "Ortak mod şok bobinleri", text: "Aynı nüve üzerinde iki veya daha fazla sargı. Hat filtrelerinde, iki hatta birlikte görülen paraziti bastırır."},
        {title: "Toroid güç indüktörleri", text: "Ferrit veya demir tozu halka nüve üzerinde, DC akım taşıyan dönüştürücü ve filtre bobinleri."},
        {title: "Çubuk ve hava nüveli bobinler", text: "Açık manyetik yollu çubuk nüveli indüktörler ve nüve doyması istenmeyen yerler için hava nüveli bobinler."},
      ],
      imageAlt: "Halka nüve üzerinde üç ayrı yassı tel sargısı bulunan bobin numunesi",
      imageCaption: "Toroid nüve üzerine yassı bakır telle hazırlanmış üç sargılı bobin numunesi.",
      steps: [
        {title: "Bobinin görevini yazın", text: "Hat filtresi mi, enerji depolayan indüktör mü? Nüve seçimi bu cevapla başlar."},
        {title: "Nüve, tel ve sarım", text: "Teknik ekibimiz akıma ve endüktansa göre nüve malzemesini ve tel kesitini değerlendirir; teklifiniz en geç 2 günde gelir."},
        {title: "Devrede ölçün", text: "Ücretli numuneyle endüktansı, ısınmayı ve parazit seviyesini kendi cihazınızda görürsünüz."},
        {title: "Seri üretim", text: "Onayladığınız numuneden sonra seri üretime geçilir. Teslim süresi nüve ve tele göre teklifte yazılır."},
      ],
      sendIntro: "Şok bobininde belirleyici olan watt değil, akım ve endüktanstır. Önce bu ikisini yazın.",
      send: [
        "Görevi: ortak mod filtre, tek sargılı filtre veya güç indüktörü",
        "Endüktans ve kabul edilen tolerans",
        "Sürekli akım ve tepe akım",
        "Hat gerilimi ve hat sayısı",
        "Çalışma frekansı veya sorunlu parazit bandı",
        "Ölçü sınırı ve montaj: karta pinli, tabanlı veya kablo uçlu",
        "Numune ve seri adet",
      ],
      example: "Örn. Ortak mod şok bobini, 2 x 10 mH, 5 A, 230 V hat, 300 adet",
      faq: [
        {question: "Şok bobini fiyatı neye göre değişir?", answer: "Nüve malzemesi ve boyutu, tel kesiti, sargı sayısı, montaj biçimi ve adet belirler. Akım yükseldikçe daha kalın tel ve çoğu zaman daha büyük nüve gerekir. Değerlerinizi gönderdiğinizde en geç 2 gün içinde teklif veririz."},
        {question: "Ortak mod şok bobini mi, tek sargılı bobin mi gerekir?", answer: "Parazit iki hatta aynı yönde görülüyorsa ortak mod şok bobini, hatlar arasında görülüyorsa veya bobin enerji depolayacaksa tek sargılı bobin kullanılır. Emin değilseniz devrenizi ve sorunu yazın, teknik ekibimiz değerlendirsin."},
        {question: "Endüktans değerini bilmiyorsam talep gönderebilir miyim?", answer: "Evet. Cihazı, hat akımını ve parazitin görüldüğü frekans bandını yazın; varsa ölçüm raporunu veya mevcut bobinin fotoğrafını ekleyin. Eksik değerleri teknik ekibimiz sizinle netleştirir."},
        {question: "Az sayıda şok bobini imalatı yapılıyor mu?", answer: "Evet, sabit bir minimum adet yoktur; küçük adetler de değerlendirilir. Her yeni bobin için önce ücretli numune hazırlanır."},
      ],
    },
    en: {
      name: "Choke and inductor production",
      metaTitle: "Choke Coil and Inductor Manufacturer | Artek Elektronik",
      description: "Common-mode chokes and toroid or rod-core inductors made to your inductance and current. No minimum quantity, quote within 2 days, sample first.",
      title: "Choke and inductor manufacturing",
      lead: "Artek Elektronik makes chokes to order for companies that build EMI filters, power supplies and driver circuits. We prepare common-mode chokes and toroid or rod-core power inductors to the inductance, current and size you specify.",
      madeTitle: "Chokes and inductors we make",
      made: [
        {title: "Common-mode chokes", text: "Two or more windings on one core. In line filters they suppress noise that appears on both lines together."},
        {title: "Toroid power inductors", text: "Converter and filter inductors that carry DC, on ferrite or iron-powder ring cores."},
        {title: "Rod-core and air-core coils", text: "Rod-core inductors with an open magnetic path, and air-core coils where core saturation must be ruled out."},
      ],
      imageAlt: "Sample coil with three separate flat wire windings on a ring core",
      imageCaption: "Sample coil with three flat copper wire windings on a toroidal core.",
      steps: [
        {title: "State the coil's job", text: "Line filter or energy-storing inductor? Core selection starts with this answer."},
        {title: "Core, wire and turns", text: "Our technical team reviews core material and wire size against current and inductance. You get a quote within 2 days."},
        {title: "Measure it in circuit", text: "With the paid sample you check inductance, heating and noise level in your own equipment."},
        {title: "Series production", text: "Series production follows your approval of the sample. The quote states the lead time, which depends on core and wire."},
      ],
      sendIntro: "A choke is defined by current and inductance rather than watts, so start with those two.",
      send: [
        "Its job: common-mode filter, single-winding filter or power inductor",
        "Inductance and accepted tolerance",
        "Continuous and peak current",
        "Line voltage and number of lines",
        "Operating frequency or the problem noise band",
        "Size limits and mounting: board pins, base or flying leads",
        "Sample and series quantities",
      ],
      example: "e.g. Common-mode choke, 2 x 10 mH, 5 A, 230 V line, 300 pcs",
      faq: [
        {question: "What does the price of a choke depend on?", answer: "Core material and size, wire cross-section, number of windings, mounting and quantity. Higher current needs thicker wire and usually a larger core. Send your values and we will quote within 2 days."},
        {question: "Do I need a common-mode choke or a single-winding coil?", answer: "Use a common-mode choke if the noise appears in the same direction on both lines. Use a single-winding coil if it appears between the lines, or if the coil has to store energy. If you are not sure, describe the circuit and the problem and our technical team will review it."},
        {question: "Can I send a request without knowing the inductance?", answer: "Yes. Tell us the equipment, the line current and the frequency band where you see noise, and add a test report or a photo of the present coil if you have one. Our technical team will settle the missing values with you."},
        {question: "Do you make chokes in small quantities?", answer: "Yes, there is no fixed minimum and small quantities are considered. A paid sample is prepared first for every new coil."},
      ],
    },
  },
];

export const productionPath = (page: ProductionPage) => `/ozel-uretim/${page.slug}`;
export const productionCopy = (page: ProductionPage, locale: string) => locale === "en" ? page.en : page.tr;

// The production page a guide should send its readers to, by the guide's Turkish slug.
// A guide listed on several pages is a general one and has no single page of its own.
export function productionPageForGuide(guide: string) {
  const pages = productionPages.filter(page => page.guides.includes(guide));
  return pages.length === 1 ? pages[0] : undefined;
}

export function productionStructuredData(page: ProductionPage, locale: string, siteUrl: string) {
  const en = locale === "en";
  const copy = productionCopy(page, locale);
  const prefix = `${siteUrl}${en ? "/en" : ""}`;
  const url = `${prefix}${productionPath(page)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {"@type": "Service", "@id": `${url}#service`, name: copy.name, description: copy.description, url, provider: {"@id": `${siteUrl}/#business`}},
      {
        "@type": "BreadcrumbList", itemListElement: [
          {"@type": "ListItem", position: 1, name: en ? "Home" : "Ana sayfa", item: prefix},
          {"@type": "ListItem", position: 2, name: en ? "Custom production" : "Özel üretim", item: `${prefix}/ozel-uretim`},
          {"@type": "ListItem", position: 3, name: copy.name, item: url},
        ],
      },
      {
        "@type": "FAQPage", "@id": `${url}#faq`, inLanguage: en ? "en" : "tr-TR",
        mainEntity: copy.faq.map(({question, answer}) => ({"@type": "Question", name: question, acceptedAnswer: {"@type": "Answer", text: answer}})),
      },
    ],
  };
}
