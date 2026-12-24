# What is a magnetic core? What it does in transformers and inductors, and the main types

A magnetic core is a part made of magnetic material, placed inside or around the winding of a transformer or inductor, that gives magnetic flux an easy path. In a transformer it couples the windings to each other; in an inductor it gives more inductance for the same number of turns. The main core materials are silicon steel laminations, ferrite and iron powder, and the operating frequency is the first thing that decides between them.

## What does a core do in a transformer and in an inductor?

According to Texas Instruments, the fundamental purpose of any magnetic core is to provide an easy path for flux and so help couple magnetic elements together. [1] The result depends on the type of component:

- **Transformer core:** It carries the flux created by the primary winding to the secondary winding. The windings can stay electrically isolated, and the turns ratio changes the voltage. Energy storage in a transformer core is unwanted, and with a high-permeability material it is minimal. [1]
- **Inductor core:** In an inductor that stores energy, the core provides the flux path between the winding and a non-magnetic gap; virtually all of the energy is stored in that gap. [1]

The ability of a core to concentrate flux is called permeability. Vishay states that for a given core shape, size and winding, a material with higher permeability gives a higher inductance. [2] The [magnetic permeability guide](https://www.ferritnuve.com/en/blog/what-is-magnetic-permeability) covers the concept in detail.

## How much does a core increase inductance? A worked example

TDK gives the inductance of a slim ring core coil as: [6]

**L = µr × µ0 × N² × A / l**

Here µr is the relative permeability, µ0 the permeability of free space (4π × 10⁻⁷ H/m), N the number of turns, A the cross-section and l the magnetic path length.

**Example (hypothetical dimensions):** take A = 50 mm², l = 60 mm and N = 20 turns, with no air gap in the ring.

- **No magnetic material (µr = 1):** L = 4π × 10⁻⁷ × 400 × 50 × 10⁻⁶ / 0.06 ≈ 0.42 µH.
- **Iron powder (µr = 75):** L ≈ 0.42 × 75 ≈ 31 µH.
- **Ferrite (µr = 2300):** L ≈ 0.42 × 2300 ≈ 960 µH, or about 0.96 mH.

The values 75 and 2300 lie within the initial permeabilities Magnetics publishes for powdered iron and power ferrites. [4] The material with the highest inductance is not the best one for every job: current, losses and [saturation](https://www.ferritnuve.com/en/sozluk#saturation) count as well.

## Types of magnetic core: which material suits which frequency?

Core materials fall into four broad groups. The ranges below are general manufacturer figures; Magnetics notes that the limit depends on the flux density and on the core loss that can be accepted. [4]

- **Silicon steel laminations (the “iron core”):** Thin silicon steel sheets, insulated from each other, are stacked together. Magnetics lists them for use below 1000 Hz. [4] The cores of 50/60 Hz mains transformers belong to this group; the [laminated mains transformer guide](https://www.ferritnuve.com/en/blog/laminated-mains-transformer) explains how to select one.
- **Ferrite:** A ceramic made by sintering iron oxide with other metal oxides. According to TI, MnZn ferrites are used up to 1 or 2 MHz and NiZn ferrites from 1 MHz to several hundred MHz. [1] For the material itself, see [what is a ferrite core](https://www.ferritnuve.com/en/blog/what-is-a-ferrite-core).
- **[Iron powder](https://www.ferritnuve.com/en/sozluk#iron-powder-core) and other powder cores:** Insulated metal grains are pressed together, and the spaces between them form an air gap distributed through the core. [5] Magnetics lists powder cores for power applications below 1 MHz. [4] They are used in inductors that store energy; because of their low permeability they are not normally used in true transformers. [1]
- **Air core:** There is no magnetic material. Vishay notes that coils on non-magnetic ceramic forms are often called “air core” too, and that they are used in high-frequency circuits needing low inductance, very low core loss and high Q. [2]

Tape-wound cores made of amorphous alloys sit outside these four groups; TI reports their use in switch-mode power supplies up to 100–200 kHz. [1]

## Iron core or ferrite core?

In short: silicon steel at mains frequency, and in most cases ferrite from tens of kHz upwards. The reason is that the two materials run into different limits.

**At low frequency the limit is saturation.** TI states that core saturation is usually the most important limitation at low frequencies. [1] In the Magnetics comparison table, silicon steel laminations are listed with a flux density of 16,000 gauss (1.6 T) and power ferrites with 4600–5100 gauss (about 0.5 T). [4] Total flux is flux density multiplied by cross-section. [3] With these values a ferrite core would need 1.6 / 0.5 = 3.2 times the cross-section to carry the same flux, which is why a 50 Hz transformer uses steel.

**At high frequency the limit is core loss.** In metals, [eddy current](https://www.ferritnuve.com/en/sozluk#eddy-current) loss rises rapidly with frequency; thin sheets and insulated powder reduce it, but the material cannot be made thinner without limit. Ferrite has a very high electrical resistivity, so its eddy current losses are much lower than those of metals. [4] According to Magnetics, at 20 kHz and above the core loss saved by using ferrite is greater than the extra copper loss caused by its larger cross-section. [4]

Ferrite is a ceramic and therefore brittle, so it needs care in handling and assembly. [3]

## Core shapes: EI, E, U, toroid and rod

The shape depends partly on how the material is made. Sheet metal is wound as tape or punched into laminations, while ferrite can be moulded directly into toroids, E cores, U cores, pot cores, rods and beads. [3]

Shape also decides how much of the field stays in the core. Vishay classes toroids, E-cores and most pot cores as closed magnetic paths, and rod cores and unshielded bobbin cores as open ones. [2] With an open path more of the field spreads into the surroundings. The [ferrite core shapes guide](https://www.ferritnuve.com/en/blog/ferrite-core-shapes) compares them.

## Custom transformer and inductor production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008. It makes SMPS transformers with ferrite cores, laminated 50/60 Hz transformers, toroid and rod inductors and air-core coils to the customer's specification; transformers cover 1 W to 10 kVA. A quote is given within 2 days at the latest and there is no minimum quantity; series production starts after a paid sample is approved. Lead time depends on the materials.

You do not need to have chosen the core yourself. So that our technical team can assess your enquiry, please state:

- What the part does: transformer, inductor or filter component.
- Operating frequency and, for a transformer, the input and output voltages and currents.
- For an inductor, the target inductance, continuous current and peak current.
- Maximum dimensions, type of termination and ambient temperature.
- A photo, dimensions and markings of the existing part, if there is one.
- Sample quantity and the expected series quantity.

To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Is an iron core the same as a ferrite core?

No. In transformers, “iron core” usually means a metal core stacked from silicon steel sheets, used at mains frequency. A ferrite core is a ceramic that contains iron oxide; its electrical resistivity is very high, so it is used in high-frequency transformers and inductors.

### Why are transformer cores made of thin sheets?

Changing magnetic flux creates eddy currents inside the metal, and these currents heat the core. Dividing the core into thin sheets insulated from each other reduces this loss. Because the loss rises rapidly with frequency, laminated cores are used at low frequencies and ferrite cores at high frequencies.

### Does every inductor need a magnetic core?

No. Air-core coils contain no magnetic material and are used in high-frequency circuits where a low inductance is enough and low loss matters. When more inductance is needed from the same number of turns, a ferrite or powder core is used.

## Technical sources

- [1] [Texas Instruments: Magnetic core characteristics (Magnetics Design, section 2, SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [2] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [3] [Magnetics: A critical comparison of ferrites with other magnetic materials (CG-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/Ferrite%20Literature/cg-01.pdf?ext=.pdf).
- [4] [Magnetics: Magnetic cores for switching power supplies (PS-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/General%20Information/ps-01.pdf?ext=.pdf).
- [5] [Magnetics: Inductor cores, material and shape choices](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/Powder%20Core%20Literature/Inductor-Cores-Material-and-Shape-Choices-08142013.pdf?ext=.pdf).
- [6] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
