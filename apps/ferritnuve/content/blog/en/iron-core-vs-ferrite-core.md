# Iron core vs ferrite core: which one at which frequency?

An iron core is a metal transformer or inductor core built from thin, mutually insulated silicon-steel laminations stacked together; a ferrite core is an iron-oxide ceramic that barely conducts electricity. The iron core carries far more magnetic flux, but because it is a metal its eddy-current loss rises steeply with frequency, so iron cores are used at mains frequency (50/60 Hz) and up to a few hundred hertz, while ferrite cores take over from roughly 10 kHz up into the megahertz range. The region in between belongs to thin-strip metal cores and powder cores.

## What “iron core” means, and why iron powder is something else

In everyday usage “iron core” means the lamination stack of a mains transformer. Vishay defines a laminated core as many laminations stacked on top of each other, each with an insulated surface that is commonly an oxide finish; some laminations are made with oriented grains to minimise core loss and give higher permeability. [4]

The similarly named [iron powder core](https://www.ferritnuve.com/en/sozluk#iron-powder-core) is a different product. According to Vishay, powdered iron cores are made of nearly 100 % iron, the particles are insulated from each other, mixed with a binder and pressed, which gives the core an inherent distributed air gap. [4] Iron powder is an inductor material; its comparison with ferrite is in the [ferrite vs iron-powder toroid guide](https://www.ferritnuve.com/en/blog/ferrite-vs-iron-powder-toroids). For the concept of a core itself and the overview of the material families, see [what is a magnetic core](https://www.ferritnuve.com/en/blog/what-is-a-magnetic-core).

## Two numbers separate the two materials: saturation and resistivity

In the Magnetics material comparison table, grain-oriented silicon iron is listed with an initial permeability of 1500, a maximum flux density of 20 kilogauss (2 T), a Curie temperature of 740 °C and a resistivity of 50 micro-ohm·cm; MnZn ferrite is listed with a permeability of 750–15,000, a flux density of 3–5 kilogauss (0.3–0.5 T), a Curie temperature of 100–300 °C and a resistivity of 10–100 ohm·cm. [2] In other words, the iron core carries up to four times the flux, while the resistivity of ferrite is millions of times higher.

These two numbers are two limits. According to Magnetics, where high flux densities are required in high-power applications, iron and silicon iron are unexcelled; since total flux is flux density times cross-section, a ferrite can carry the same flux only with a larger cross-section. [2] Texas Instruments likewise states that at low frequencies [saturation](https://www.ferritnuve.com/en/sozluk#saturation-flux-density) is usually the most important limitation, while at SMPS frequencies core loss takes over. [1]

## Why laminations work, and how far they go

In a metal core the changing flux induces a voltage around the core periphery, as if the core were a one-turn secondary; if the core's resistance is low, that voltage drives a large [eddy current](https://www.ferritnuve.com/en/sozluk#eddy-current). TI gives the resistivity of metal alloy cores as only 50–150 micro-ohm·cm and notes that a solid metal core would behave like a shorted turn, with the field unable to penetrate it. The remedy is to split the core into insulated laminations: in TI's example, a core 1.2 cm thick divided into 1000 laminations has each lamination carrying one thousandth of the flux, and the effective eddy-current resistance becomes equivalent to a solid core with a resistivity 500,000 times greater, which TI says is beginning to approach a solid ferrite core. [1]

That is also where the limit lies. According to TI, eddy-current loss dominates in metal alloy cores above a few hundred hertz; tape-wound metal cores are used primarily at 50, 60 and 400 Hz, and at 100 kHz and above the loss is too great even with 12.5 µm tape. [1] Magnetics adds that metal cannot be made progressively thinner without limit, whereas ferrite obtains the same result by raising resistivity by many orders of magnitude, so at the highest frequencies ferrite is the only available material. [2] According to TDK, ferrite resistivity lies between 1 and 100,000 ohm·m, and in the 1 kHz–2 MHz range eddy-current loss may practically be disregarded except for cores with a large cross-section. [5] The loss mechanisms are explained in the [hysteresis, core loss and copper loss guide](https://www.ferritnuve.com/en/blog/hysteresis-core-loss-and-copper-loss).

## The frequency ladder: which core in which range

The ranges below are the operating frequencies in the Magnetics material table; the boundaries shift with flux density and the loss that is accepted. [2]

- **Silicon-steel laminations (iron core):** 60–1000 Hz. Mains transformers, motors and generators belong here. [2] Selection criteria are in the [laminated mains transformer guide](https://www.ferritnuve.com/en/blog/laminated-mains-transformer).
- **Nickel-iron tape (Permalloy):** 1–75 kHz. [2]
- **Amorphous tape:** up to 250 kHz. [2] TI writes that tape-wound cores of amorphous alloys are used in SMPS applications up to 100–200 kHz. [1]
- **MnZn ferrite:** 10 kHz–2 MHz. The main material of [ferrite cores](https://www.ferritnuve.com/en/blog/what-is-a-ferrite-core) for power transformers and inductors. [2] As an example, TDK's N87 material is specified for 25–500 kHz, with an initial permeability of 2200 and a saturation flux density of 490 mT at 25 °C and 390 mT at 100 °C. [6]
- **NiZn ferrite:** 200 kHz–100 MHz. Interference suppression and RF inductors. [2]

## 1–20 kHz: the range where both struggle

There is an intermediate band that is too high for laminations and where the advantage of ferrite has not yet fully settled. According to Magnetics, laminated or strip-wound cores of thin nickel-alloy strip are effective up to about 20 kHz, or higher at low flux density; at 20 kHz and above, the reduction in core loss obtained with a ferrite is greater than the added copper loss from the larger cross-section, and since fewer turns are needed at higher frequency to support a given voltage, copper loss is kept down anyway. [3]

## Differences beyond frequency

- **Temperature:** Magnesil, the Magnetics grain-oriented 3 % silicon-iron alloy, is used in devices exposed to temperatures up to and exceeding 500 °C thanks to its high Curie temperature. [8] For ferrite the limit is far lower; the Curie temperature of N87 is above 210 °C. [6]
- **Shape:** According to Magnetics, metal is rolled and then slit and wound into tape or punched into laminations; ferrite is produced by a ceramic technique, can be moulded directly into toroids, E, U, pot, rod and bead shapes, and can be machined and ground after firing. [2]
- **Air gap:** According to TI, in ferrite or laminated metal alloy cores the gap is a physically discrete cut, whereas in powder cores it is distributed among the metal particles. [7]
- **Mechanical:** Ferrite is brittle and must be handled with care; metal tape cores are not brittle, but they are sensitive to strain and mechanical shock. [2]

## Choosing: transformer or inductor?

For a transformer the rule is clear: laminations at mains frequency, ferrite in a switched-mode power supply. For an inductor the picture is a little different. According to TI, at switching frequencies below 250 kHz a ferrite core is usually limited by saturation flux density rather than core loss; in boost and flyback inductors with small ripple current, lossier core materials with a higher saturation flux density, such as powder cores or gapped laminated metal cores, may enable reduced cost or size. [7] The relation between saturation and the gap is explained in the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

## Enquiries for laminated and ferrite-core transformers at Artek

Artek Elektronik has been in business since 1987 and has produced to order since 2008. Laminated 50/60 Hz transformers as well as ferrite-core SMPS transformers and inductors are built to your project's specification; the power range for transformers is 1 W–10 kVA. A quotation is given within 2 days at most, there is no minimum order quantity, and series production starts once a paid sample is approved. In your enquiry it is enough to state the operating frequency, input and output voltages and currents, the ambient temperature and, if available, a photo of the existing part; our engineering team proposes the core material.

You can [browse the ferrite cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit), read the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Can a laminated iron-core transformer run at 50 kHz?

Not efficiently. In a metal core, eddy-current loss becomes dominant above a few hundred hertz, and there is a practical limit to how thin the laminations can be made. Transformers that operate at tens of kilohertz are therefore built on ferrite cores.

### Can a ferrite core be used in a 50 Hz mains transformer?

It is technically possible but not sensible. The saturation flux density of ferrite is about a quarter of that of silicon steel, so a much larger cross-section is needed to carry the same power; and because eddy-current loss is already low at mains frequency, the advantage of ferrite cannot be used.

### Is an iron powder core an iron core?

No. An iron core is a transformer core stacked from insulated silicon-steel laminations. An iron powder core is made by pressing insulated iron particles, contains a distributed air gap and is used in energy-storing inductors.

## Technical sources

- [1] [Texas Instruments: Magnetic core properties (Magnetics Design, section 2, SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [2] [Magnetics: A critical comparison of ferrites with other magnetic materials (CG-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/Ferrite%20Literature/cg-01.pdf?ext=.pdf).
- [3] [Magnetics: Magnetic cores for switching power supplies (PS-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/General%20Information/ps-01.pdf?ext=.pdf).
- [4] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [5] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [6] [TDK: SIFERRIT material N87 data](https://www.tdk-electronics.tdk.com/download/528882/990c299b916e9f3eaf7c5d2bd6e3d0ea/pdf-n87.pdf).
- [7] [Texas Instruments: Inductor and flyback transformer design (SLUP127)](https://www.ti.com/lit/ml/slup127/slup127.pdf).
- [8] [Magnetics: Tape wound cores and the Magnesil material](https://www.mag-inc.com/Products/Tape-Wound-Cores).
