import type { AirtableProduct } from "../types/airtable";

// Website samples have stable six-character URL suffixes, independent of inventory IDs.
const examples = [
  {
    key: "ytb001", image: "dikdortgen", shape: "Dikdörtgen",
    name: "Dikdörtgen yassı tel bobin", enName: "Rectangular flat wire coil",
    description: "Yuvarlatılmış köşeli dikdörtgen gövdeden iki geniş bağlantı ucu aynı yöne uzanır.",
    enDescription: "Two wide leads extend in the same direction from a single winding with rounded corners.",
  },
  {
    key: "ytb002", image: "dairesel-cift", shape: "Dairesel",
    name: "Delikli uçlu çift dairesel bobin", enName: "Dual round coil with drilled terminals",
    description: "Yan yana iki dairesel sarımın bağlantı uçları yukarı doğru bükülmüştür. Her uçta bir bağlantı deliği bulunur.",
    enDescription: "The two round windings have upright terminals with a mounting hole in each one.",
  },
  {
    key: "ytb003", image: "ucgen", shape: "Trapez",
    name: "Üçlü trapez bobin", enName: "Triple trapezoidal coil",
    description: "Trapez biçimindeki üç sarım yan yana durur. Her birinin bir ucu geniş, diğer ucu dardır.",
    enDescription: "Three windings sit side by side. Each opening tapers from a broad base to a narrow end.",
  },
  {
    key: "ytb004", image: "toroid", shape: "Toroid",
    name: "Toroid nüveli yassı tel bobin", enName: "Flat wire coil on a toroidal core",
    description: "Halka biçimli nüvenin çevresinde üç ayrı sarım grubu görülür.",
    enDescription: "Three distinct groups of turns occupy separate sections of a ring core.",
  },
  {
    key: "ytb005", image: "dikdortgen-cift", shape: "Dikdörtgen",
    name: "Çift dikdörtgen yassı tel bobin", enName: "Dual rectangular flat wire coil",
    description: "İki dikdörtgen sarım yan yana yer alır. İki bağlantı ucu gövdenin üstünden çıkar.",
    enDescription: "Two adjacent rectangular windings have leads extending from the top of the assembly.",
  },
  {
    key: "ytb006", image: "uzun-uclu", shape: "Dairesel",
    name: "Uzun uçlu çift dairesel bobin", enName: "Dual round coil with long leads",
    description: "İki dairesel sarım üstten çapraz bir şeritle birleşir. Uzun bağlantı uçları aynı yöndedir.",
    enDescription: "A diagonal strip joins two round windings at the top. Both long leads point in the same direction.",
  },
  {
    key: "ytb007", image: "oval-delikli", shape: "Oval",
    name: "Delikli uçlu oval bobin", enName: "Oval coil with drilled terminals",
    description: "Uzun oval gövdenin iki ucunda delikli bağlantı yüzeyleri bulunur.",
    enDescription: "The elongated oval winding has a flat terminal with a hole on each side.",
  },
  {
    key: "ytb008", image: "gumus", shape: "Dairesel",
    name: "Üstten bağlantılı silindirik bobin", enName: "Cylindrical coil with top terminals",
    description: "Silindirik gövdenin iki yanından dışa doğru kıvrılan delikli uçlar üstten bağlantı için konumlanır.",
    enDescription: "Two terminals with holes bend outwards near the top of the cylindrical winding.",
  },
  {
    key: "ytb009", image: "kare-cift", shape: "Kare",
    name: "Çift kare yassı tel bobin", enName: "Dual square flat wire coil",
    description: "İki sarım yan yana yer alır. Kareye yakın açıklıkların köşeleri yuvarlatılmıştır.",
    enDescription: "Both windings have a nearly square opening with rounded corners.",
  },
  {
    key: "ytb010", image: "sari-delikli", shape: "Dairesel",
    name: "Delikli uçlu sekiz biçimli bobin", enName: "Figure-eight coil with drilled terminals",
    description: "İki dairesel sarım sekiz biçiminde birleşir. Delikli bağlantı uçları gövdenin aynı tarafından çıkar.",
    enDescription: "The two round sections form a figure eight, with both drilled terminals on the same side.",
  },
  {
    key: "ytb011", image: "paralel-uclu", shape: "Dikdörtgen",
    name: "Paralel uçlu yassı tel bobin", enName: "Flat wire coil with parallel leads",
    description: "Yuvarlatılmış köşeli sarımın yanından birbirine paralel iki uç uzanır.",
    enDescription: "Two parallel leads project from the side of a winding with rounded corners.",
  },
  {
    key: "ytb012", image: "oval", shape: "Oval",
    name: "Dik çıkışlı oval bobin", enName: "Oval coil with upright leads",
    description: "Oval sarımın iki ucunda aynı yöne uzanan düz bağlantı şeritleri bulunur.",
    enDescription: "Straight terminal strips extend from opposite ends of the oval winding in the same direction.",
  },
  {
    key: "ytb013", image: "silindir", shape: "Dairesel",
    name: "Uzun çıkışlı silindirik bobin", enName: "Cylindrical coil with extended lead",
    description: "Geniş dairesel açıklığın yanında gövdeyi aşan uzun bir bağlantı ucu yer alır.",
    enDescription: "The winding has a wide circular opening and a long lead extending beyond the body.",
  },
  {
    key: "ytb014", image: "sik-sarim", shape: "Dikdörtgen",
    name: "Sık sarımlı dikdörtgen bobin", enName: "Close-wound rectangular coil",
    description: "Birbirine yakın sarım katları gövde boyunca uzanır. İnce bağlantı uçları zıt yönlere çıkar.",
    enDescription: "Closely spaced turns run along the body, with narrow leads pointing in opposite directions.",
  },
  {
    key: "ytb015", image: "sekiz", shape: "Dairesel",
    name: "Sekiz biçimli yassı tel bobin", enName: "Figure-eight flat wire coil",
    description: "Önden bakıldığında iki halka arasında çapraz bir geçiş görülür. İki uç aşağı doğru uzanır.",
    enDescription: "The front view shows a crossover between the two loops and two leads extending downwards.",
  },
  {
    key: "ytb016", image: "kare", shape: "Kare",
    name: "Kıvrık uçlu kare bobin", enName: "Square coil with bent lead",
    description: "Kareye yakın açıklığın üst kenarındaki bağlantı ucu yukarı bükülmüştür.",
    enDescription: "The upper edge of this nearly square winding has an upward bend at the lead.",
  },
  {
    key: "ytb017", image: "halka", shape: "Dairesel",
    name: "Kısa uçlu halka bobin", enName: "Ring coil with short terminals",
    description: "Halka biçimindeki sarımın kısa ve düz bağlantı uçları yan yana yer alır.",
    enDescription: "Two short, flat terminals sit next to each other on the ring winding.",
  },
  {
    key: "ytb018", image: "dairesel-kisa", shape: "Dairesel",
    name: "Kısa uçlu çift dairesel bobin", enName: "Dual round coil with short leads",
    description: "İki dairesel sarımın uçları aynı tarafta birbirine yakın konumlanır.",
    enDescription: "The leads of two adjacent round windings sit close together on one side.",
  },
  {
    key: "ytb019", image: "cift-oval", shape: "Oval",
    name: "Çift oval yassı tel bobin", enName: "Dual oval flat wire coil",
    description: "İki uzun oval sarımın düz uçları karşı yönlere uzanır.",
    enDescription: "Flat leads project in opposite directions from a pair of elongated oval windings.",
  },
  {
    key: "ytb020", image: "halka-uzun", shape: "Dairesel",
    name: "Asimetrik uçlu halka bobin", enName: "Round coil with unequal leads",
    description: "Dairesel sarımdan çıkan iki düz bağlantı ucunun uzunlukları farklıdır.",
    enDescription: "Two straight leads of different lengths extend from a circular winding.",
  },
  {
    key: "ytb021", image: "dikdortgen-uzun", shape: "Dikdörtgen",
    name: "Yüksek gövdeli dikdörtgen bobin", enName: "Tall rectangular coil",
    description: "Dikdörtgen gövdenin alt ve üst kenarından birer uzun uç çıkar.",
    enDescription: "One long lead emerges from each end of a tall rectangular winding.",
  },
  {
    key: "ytb022", image: "ikili-silindir", shape: "Çift sarım",
    name: "Kıvrık uçlu ikili bobin", enName: "Dual coil with bent leads",
    description: "Yan yana duran iki sarımın kısa bağlantı uçları üst kenardan dışarı kıvrılır.",
    enDescription: "Short leads bend outwards from the top of two adjacent windings.",
  },
  {
    key: "ytb023", image: "oval-kisa", shape: "Oval",
    name: "Kısa uçlu oval bobin", enName: "Oval coil with short lead",
    description: "Oval sarımın dış kenarında kısa, düz bir bağlantı ucu görülür.",
    enDescription: "A short lead runs along the side of the oval winding.",
  },
];

export const flatWireSamples: AirtableProduct[] = examples.map(example => {
  const id = `sample-${example.key}`;
  const filename = `${example.image}.webp`;
  return {
    id,
    sample: {
      enName: example.enName,
      enDescription: example.enDescription + "\nA drawing or the overall dimensions, wire width and thickness, turn count and quantity help us prepare a quote.",
    },
    fields: {
      "Product Name": example.name,
      "Ürün Tipi": [example.shape],
      "Alt Kategori": ["Numune"],
      Category: "YASSI-TEL",
      Description: example.description + "\nTeknik çizim ve adet bilgisi teklif hazırlamamıza yardımcı olur. Çizim yoksa bobinin dış ölçülerini, telin genişliğini ve kalınlığını, tur sayısını ve adedi paylaşabilirsiniz.",
      Photo: [{ id: `${id}-photo`, filename, url: `/products/yassi-tel/${filename}`, size: 0, type: "image/webp" }],
    },
  };
});
