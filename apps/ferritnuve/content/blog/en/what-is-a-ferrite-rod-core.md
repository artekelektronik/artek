# What is a ferrite rod core used for? Antennas, transponder coils and inductors

A ferrite rod core is a cylindrical piece of ferrite on which the winding is placed directly, and it forms an open magnetic circuit: the magnetic flux leaves one end of the rod, travels through the surrounding air and re-enters at the other end. This open structure makes the rod useful as a flux-gathering antenna or receiver core and in energy-storing high-current inductors. The same property means the permeability the rod gives a coil is far lower than the permeability of the ferrite itself.

## What does an open magnetic circuit mean?

Vishay classes toroids, E cores and most pot cores as closed magnetic paths, and [rod cores](https://www.ferritnuve.com/en/sozluk#rod-core) together with unshielded bobbin cores as open magnetic flux paths. [1] TDK notes that [initial permeability](https://www.ferritnuve.com/en/sozluk#initial-permeability) is defined to IEC 60401-3 on a closed magnetic circuit such as a ring core; in circuits that are not closed, regions of ferrite and regions of air with a permeability of 1 sit in series, and a separate effective permeability is defined for the core as a whole. [2]

In a rod, that air region is the entire return path outside the core. Fair-Rite therefore publishes a “rod permeability” (µrod) that depends on the length-to-diameter ratio rather than the material permeability. In the manufacturer's example, a rod 3 mm in diameter and 25 mm long has a ratio of 8.33; in 61 material, whose initial permeability is 125, the rod permeability reads 29. [3] According to the same source, a lower ratio gives a lower rod permeability but better temperature stability. [3] The concept of permeability itself is explained in the [magnetic permeability guide](https://www.ferritnuve.com/en/blog/what-is-magnetic-permeability).

## The ferrite rod antenna: a core that gathers flux

The best-known job of a ferrite rod is the antenna. Fair-Rite offers its rods for antenna and RFID transponder applications; three materials cover 50 kHz to 25 MHz, with 78 material suggested below 200 kHz, 61 material for 0.2–5.0 MHz and 67 material above 5.0 MHz. [4] The same manufacturer's RFID flyer names the two common bands, LF 125 kHz (50–200 kHz) and HF 13.56 MHz (1–50 MHz). It lists RFID tag antennas, RFID reader antennas and hearing aid antennas as applications, states that its ground antenna rods are designed for high-Q applications, and gives diameters from 0.45 mm and lengths from 2 mm. [5]

Q, in TDK's definition, is the ratio of a coil's reactance to its total resistance and depends on frequency, inductance, temperature, winding wire and core permeability. [2] In a receiving antenna a high Q means that a narrow band around the wanted frequency is selected. Which rod size and material to choose is covered in the [ferrite rod core selection guide](https://www.ferritnuve.com/en/blog/ferrite-rod-core-selection); this article explains only what the part does.

## Transponder coils: car keys, immobilisers and tyre pressure

Small ferrite-cored receiver coils are used in vehicles and in 125 kHz RFID systems under the name “transponder coil”. TDK's B82450A series is a ferrite-cored coil measuring 11.4 × 3.5 × 2.4 mm; its rated inductance is 1–7.2 mH, its sensitivity 16–52 mV/µT, and the applications listed are immobilisers, PEPS (passive entry, passive start) and TPMS (tyre pressure monitoring). [6] The same manufacturer's B82451L series is listed with 1–10 mH and 7–23 mV/µT for PEPS and 125 kHz RFID systems. [7]

The fact that sensitivity is given in mV/µT explains what these parts do: the coil produces a defined voltage for every microtesla of external magnetic field, so it works as a field-sensing receiver. TDK measures this value at 125 kHz in a Helmholtz coil setup. [6][7] In terms of the open magnetic circuit, the core of such a coil belongs to the same family as the antenna rod.

## The rod core as a high-current inductor and choke

The second large field of use is energy-storing inductors. Fair-Rite states that its pressed rods are used extensively in high-energy storage designs and are also chosen for inductive components that need temperature stability or have to carry a large DC bias. [3] Vishay explains why: in cylindrical rod cores most of the magnetic energy is stored in the air around the core, so these cores show higher flux density characteristics than other shapes. [1] Put differently, the rod does the job of the air gap in a closed core through its own external path and reaches [saturation](https://www.ferritnuve.com/en/sozluk#saturation) later; the air gap concept is explained in the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

Würth Elektronik's WE-RCIT rod core inductor series is an example of this use: the manufacturer highlights high current capability and very high magnetic saturation, and lists standard filter applications and EMC suppression in motor drive systems. [8] For a comparison with coreless coils see the [air-core coil](https://www.ferritnuve.com/en/blog/what-is-an-air-core-coil) article, and for the basics of inductance the [what is an inductor](https://www.ferritnuve.com/en/blog/what-is-an-inductor) article.

## Which ferrite is a rod made of?

A rod of the same size is made in different materials. Ferroxcube's ROD data sheet lists nineteen sizes, from 1.5 mm diameter and 10 mm length up to 10 mm diameter and 245 mm length, in both 3C90 and 4B1. [9] 3C90 is a power ferrite with an initial permeability of 2300, specified for power and general-purpose transformers at frequencies up to 0.2 MHz. [10] 4B1 is a medium-permeability NiZn ferrite with an initial permeability of 250, which the manufacturer specifies for wideband EMI suppression at 30–1000 MHz and for RF tuning, wideband and balun transformers. [11] Two rods that look identical can therefore be a low-frequency power inductor core and an RF antenna or EMI part. The difference between the two ferrite families is explained in the [MnZn vs NiZn ferrite guide](https://www.ferritnuve.com/en/blog/mnzn-vs-nizn-ferrite).

Catalog entries at Artek such as ROD 5 x 20, ROD 6 x 30 DELİKLİ and ROD 28 x 20 do not state the material class; if you state your operating frequency, the suitable material is confirmed with your enquiry.

## Enquiries for rod cores and rod-core coils at Artek

Artek Elektronik has been in business since 1987 and has produced to order since 2008; rod-core inductors and antenna coils are wound to your project's specification. There is no minimum order quantity, a quotation is given within 2 days at most, and series production starts once a paid sample is approved. So that your request can be evaluated, state:

- The part's job: antenna, transponder or receiver coil, filter or energy-storing inductor.
- Operating frequency or frequency band.
- Target inductance and tolerance; for a receiver coil, the expected Q or sensitivity.
- For an inductor, continuous current and DC bias.
- If the rod size is known, diameter, length and any hole diameter; a photo of the existing part.
- Sample quantity and expected series quantity.

You can [browse the ferrite rod cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit&productTypes=CUBUK), read the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Why is a ferrite rod core called an open magnetic circuit?

Because the return path of the magnetic flux lies in the air outside the rod, not inside the core. In a toroid or an E core the flux travels through ferrite all the way round; in a rod it leaves one end and returns to the other through the air. That is why the permeability a rod gives a coil is far lower than the initial permeability of the material and depends on the length-to-diameter ratio.

### At which frequencies are ferrite rod antennas used?

Manufacturers' antenna rods cover roughly 50 kHz to 25 MHz. The two most common bands are LF RFID around 125 kHz and HF RFID at 13.56 MHz; the rod antennas of older AM radio receivers work on the same principle. A different ferrite material is suggested for each band, so a rod is not chosen before the operating frequency is known.

### What is a transponder coil?

A transponder coil is a small ferrite-cored coil that receives the magnetic field around 125 kHz in systems such as car keys, immobilisers, passive entry and tyre pressure monitoring. Data sheets give a sensitivity in mV/µT alongside the inductance; this value states the voltage the coil produces for every microtesla of external field.

## Technical sources

- [1] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [2] [TDK: Ferrites and accessories, general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [3] [Fair-Rite: Rods 4061287011 product page and rod permeability explanation](https://fair-rite.com/product/rods-4061287011/).
- [4] [Fair-Rite: Antenna/RFID Rods 3061990871 product page](https://fair-rite.com/product/antennarfid-rods-3061990871/).
- [5] [Fair-Rite: Ferrite rods for RFID and antenna applications](https://www.fair-rite.com/wp-content/uploads/2025/06/FR_RFID_Flyer_R01.pdf).
- [6] [TDK: B82450A*A transponder coil data sheet](https://www.tdk-electronics.tdk.com/inf/30/db/ind_2008/b82450a_a.pdf).
- [7] [TDK: B82451L*E402 Z-transponder coil data sheet](https://www.tdk-electronics.tdk.com/inf/30/ds/b82451l_e.pdf).
- [8] [Würth Elektronik: WE-RCIT rod core inductor](https://www.we-online.com/catalog/en/am/browse/filterchokes/we-rcit).
- [9] [Ferroxcube: ROD core data](https://www.ferroxcube.com/upload/media/product/file/Pr_ds/rod.pdf).
- [10] [Ferroxcube: 3C90 material specification](https://www.ferroxcube.com/upload/media/product/file/MDS/3c90.pdf).
- [11] [Ferroxcube: 4B1 material specification](https://www.ferroxcube.com/upload/media/product/file/MDS/4b1.pdf).
