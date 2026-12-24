# What is a toroidal inductor? Toroid cores and coils, and why they are used

A toroidal inductor is a coil wound on a ring-shaped (doughnut-shaped) magnetic core called a toroid. The ring forms a closed magnetic path, so most of the field stays inside the core and little of it spreads to nearby parts. The price is that the wire has to be wound through the centre hole, and that ferrite toroids without an air gap saturate early under DC current.

## What is the difference between a toroid core and a toroid coil?

“Toroid” on its own names a shape, not a material. A [toroid core](https://www.ferritnuve.com/en/sozluk#toroid-core) is the bare ring; a toroid coil, or toroidal inductor, is that ring with one or more windings on it. Vishay notes that toroidal cores are made in ferrite, powdered iron, alloy powder and tape-wound materials. [1]

A toroidal transformer that transfers power at mains frequency is a separate product, covered in the [toroidal transformer guide](https://www.ferritnuve.com/en/blog/what-is-a-toroidal-transformer).

## Why choose a toroid core?

- **Closed magnetic path:** Vishay classes toroids, E-cores and most pot cores as closed magnetic paths, and rod cores and unshielded bobbin cores as open ones. [1]
- **Low stray field:** A toroid is self-shielding, with no added shield. This is a matter of degree: some of the field still escapes, and more of it does so in low-permeability toroids. [1]
- **Unbroken, uniform cross-section:** Magnetics states that ferrite toroids offer high magnetic efficiency because there is no air gap and the cross-sectional area is uniform. [2] A high inductance is therefore possible with few turns.
- **Simple construction:** In the Magnetics comparison of ferrite shapes, the toroid has a very low core cost and needs no bobbin. [3]

## What happens because there is no air gap?

An ungapped ferrite ring has a high permeability, so even a small DC current can drive it into [saturation](https://www.ferritnuve.com/en/sozluk#saturation). Vishay lists early saturation among the characteristics of toroidal inductors. [1] An ungapped ferrite toroid therefore suits jobs where the net DC magnetisation stays small.

For an inductor that carries DC there are two routes:

- **A powder toroid:** In powdered iron, MPP and Kool Mµ the air gap is distributed through the material, which allows a higher DC current before the inductor saturates. In powdered iron the drop in inductance is much more gradual than in ferrite. [1]
- **A ferrite toroid with a cut gap:** TDK offers medium and large toroids with a gap, which enables high currents without saturation. [4]

Which material suits which inductor is covered in [ferrite vs iron-powder toroids](https://www.ferritnuve.com/en/blog/ferrite-vs-iron-powder-toroids).

## What is the disadvantage of a toroid coil?

The main trade-off is winding: a pre-wound bobbin cannot be slipped onto a closed ring; the wire has to pass through the centre hole on every turn. Magnetics rates the toroid's winding cost as high and its mounting flexibility as poor, and notes that toroidal winding equipment is necessary. [3]

The centre hole also limits the wire thickness and the number of turns that fit. TDK explains that the thick wires used on large toroids are under high mechanical stress during winding, which can damage both the wire insulation and the core coating. [4] For the practical details, see the [toroidal inductor winding guide](https://www.ferritnuve.com/en/blog/toroidal-inductor-winding).

## Where are toroidal inductors and cores used?

- **Common-mode chokes and EMI filters:** Magnetics lists these among the typical applications of ferrite toroids with a permeability of 5,000 and above. [2]
- **Current transformers:** The same high-permeability toroids are used in current, pulse and broadband transformers. [2]
- **Output and filter inductors:** For power supply filter inductors, Magnetics lists powder cores such as MPP, Kool Mµ and powdered iron. [3]
- **PFC and converter inductors:** TDK says gapped ferrite toroids can be used in buck and boost converters, power factor correction chokes and differential filter inductors. [4]

## How do you read a toroid core size?

A toroid is named by three dimensions: outside diameter × inside diameter × height (OD × ID × H). The TDK core R 25.3 × 14.8 × 10.0 has an outside diameter of 25.3 mm, an inside diameter of 14.8 mm and a height of 10.0 mm. [5] The name T 25 / 15 / 10 - CF199 in the Artek catalog follows the same order; the code at the end is the material marking.

Coating changes the dimensions: on the same TDK core, the coated inside diameter can be as small as 13.5 mm. [5] Size alone does not identify a core; the material and the AL value are needed too. The checks are set out in the [ferrite toroid core selection guide](https://www.ferritnuve.com/en/blog/ferrite-toroid-core-selection).

## Worked example: two toroids of similar size, 20 turns

Inductance follows from L = AL × N², where the [AL value](https://www.ferritnuve.com/en/sozluk#al-value) is given in the core's datasheet. Suppose we wind 20 turns (N² = 400) on two cores of roughly the same size:

- **Ungapped ferrite (TDK R 25.3 × 14.8 × 10.0, N87):** AL = 2360 nH, Ae = 51.26 mm². [5] L = 2360 nH × 400 = 944,000 nH ≈ 0.94 mH.
- **Powder core (Magnetics 0077894A7, Kool Mµ 60µ):** uncoated size 26.92 × 14.73 × 11.18 mm, AL = 75 nH. [6] L = 75 nH × 400 = 30,000 nH = 30 µH.

Near zero current the ferrite gives about 31 times the inductance. Under DC current the picture reverses:

- **Ferrite:** The flux density is B = AL × N × I / Ae. Magnetics gives 4500 gauss (0.45 T) as a general saturation flux density for ferrites. [3] That is reached at I = 0.45 T × 51.26 mm² / (2360 nH × 20) ≈ 0.49 A.
- **Powder core:** The datasheet states that 80% of the inductance is kept at a minimum of 39 oersteds, with a path length of 63.5 mm. [6] This corresponds to N × I ≈ 197 ampere-turns, or about 9.9 A with 20 turns, where the inductance is about 24 µH.

This is a first estimate from nominal values. The real limit comes from the datasheet value of the chosen material at its operating temperature and from measuring a sample.

## Custom toroidal inductor production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008; toroidal inductors, common-mode chokes and current transformers are produced to the customer's specification. There is no minimum order quantity. A quote is given within 2 days at the latest; series production starts after a paid sample is approved. So that our technical team can assess your enquiry, please state:

- What the part does: common-mode choke, output inductor, PFC inductor or current transformer.
- Target inductance, its tolerance and the measurement frequency.
- Continuous (RMS) current, peak current and any DC component.
- Operating frequency, ambient temperature and cooling conditions.
- Size limits, vertical or horizontal mounting, and the form of the terminations.
- Sample quantity and the expected series quantity.

To prepare, see the [custom inductor RFQ guide](https://www.ferritnuve.com/en/blog/custom-inductor-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### What does toroid mean?

A toroid is a ring or doughnut shape with a hole in the middle. In electronics the word is used both for a magnetic core of that shape and for a coil wound on it; it does not tell you whether the material is ferrite or iron powder.

### What is the difference between a toroid coil and a rod-core coil?

A toroid gives a closed magnetic path and keeps most of the field in the core. In a rod core the path is open, so the field completes its loop through the air and spreads around the part. In return, a rod is easier to wind, because the wire can be wrapped around it from the outside.

### Does a toroidal inductor need extra shielding?

In most cases a toroid counts as a self-shielding inductor because of its shape. The shielding is not complete, however, and more field escapes from low-permeability cores. Near sensitive circuits, the layout should be checked on a sample.

## Technical sources

- [1] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [2] [Magnetics: Ferrite toroids product page](https://www.mag-inc.com/products/ferrite-cores/ferrite-toroids).
- [3] [Magnetics: Magnetic cores for switching power supplies (PS-01)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/General%20Information/ps-01.pdf?ext=.pdf).
- [4] [TDK: Toroids (ring cores), general information](https://www.tdk-electronics.tdk.com/download/531586/73928c3d18a19eefb58bf397e6c83a42/pdf-toroids-general-information.pdf).
- [5] [TDK: R 25.3 × 14.8 × 10.0 toroid data](https://www.tdk-electronics.tdk.com/inf/80/db/fer/r_25_3_14_8_10_0.pdf).
- [6] [Magnetics: 0077894A7 Kool Mµ toroid datasheet](https://www.mag-inc.com/Media/Magnetics/Datasheets/0077894A7.pdf).
