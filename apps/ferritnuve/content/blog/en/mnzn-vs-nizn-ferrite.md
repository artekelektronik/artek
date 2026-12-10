# MnZn vs NiZn ferrite: what is the difference and which frequency suits which?

MnZn and NiZn ferrite are the two main families of soft ferrite: MnZn (manganese-zinc) ferrite has the higher permeability and saturation flux density, while NiZn (nickel-zinc) ferrite has a far higher electrical resistivity. Power transformers and line filters at tens to hundreds of kilohertz therefore mostly use MnZn, while megahertz inductors and broadband interference suppression mostly use NiZn. The material data sheet, not the marking in a core's name, states its family.

## What are MnZn and NiZn ferrite chemically?

According to Ferroxcube, soft ferrites have the general composition MeFe2O4, where Me is one or several divalent transition metals such as manganese, zinc, nickel or magnesium. The most popular combinations are manganese-zinc and nickel-zinc. [1] So [MnZn ferrite](https://www.ferritnuve.com/en/sozluk#mnzn-ferrite) is an iron oxide ceramic containing manganese and zinc, and [NiZn ferrite](https://www.ferritnuve.com/en/sozluk#nizn-ferrite) one containing nickel and zinc. [1] For ferrite itself, see the [what is a ferrite core guide](https://www.ferritnuve.com/en/blog/what-is-a-ferrite-core).

## How large is the difference in permeability?

According to Fair-Rite, MnZn ferrites have the highest permeabilities. [2] Ferroxcube's own material table gives an initial permeability of 2300 for 3C90 and 10000 for 3E5 (MnZn), against 850 for 4A11 and 125 for 4C65 (NiZn). [1]

According to TDK, the Curie temperature of NiZn ferrites falls as permeability rises: M13, with an initial permeability of 2300, is specified above 105 °C, which is at the limit for many applications. MnZn materials combine a much higher permeability with a sufficiently high Curie temperature. [4]

## Why does the difference in resistivity matter?

Ferroxcube gives the bulk resistivity as 0.1 to 10 Ωm for MnZn ferrites and 10⁴ to 10⁶ Ωm for NiZn ferrites. [1] According to Fair-Rite, [eddy-current](https://www.ferritnuve.com/en/sozluk#eddy-current) losses are inversely proportional to resistivity and increase with the square of the frequency, so high resistivity is essential in materials for high-frequency operation. [2]

Texas Instruments gives the resistivity of SMPS power ferrites as 200 to 2000 Ω·cm (2 to 20 Ωm after unit conversion). Eddy-current losses are then barely noticeable next to hysteresis effects at 100 kHz, but become dominant at 250–600 kHz, depending on the material. [3]

## Can you wind directly onto an MnZn core?

KEMET states that MnZn core material has a lower resistance than NiZn, so adequate insulation is required before use. [5] TDK likewise notes that a toroid's coating not only protects the edges but also insulates. [4]

## Which material is used at which frequency?

Manufacturers give these limits for power conversion:

- **Texas Instruments:** MnZn, which includes SMPS power ferrites, is used up to 1 or 2 MHz; NiZn from 1 MHz to several hundred MHz. [3]
- **Ferroxcube:** NiZn is most suitable above 1 MHz, MnZn up to 3 MHz. Its power materials 3C90 (up to 0.2 MHz) and 3F5 (2–4 MHz) are both MnZn; 4F1 (4–10 MHz) is NiZn. [1]

A power transformer at tens to hundreds of kilohertz uses the high permeability and saturation flux density of MnZn; eddy-current loss is not yet dominant there. [1][3]

For interference suppression, TDK states that NiZn toroids are especially suitable at high frequency because of their high resistance of about 10⁵ Ωm: the negative effect of eddy currents is negligible, and relatively high impedance is obtained even well above 100 MHz. In current-compensated (common-mode) chokes MnZn is widely used; very high permeability reduces the turns needed for a given inductance. [4]

The family name alone is still not enough. KEMET gives its NiZn 700L material for the MHz range such as the FM band and its MnZn 5HT for the kHz range such as the AM band, but also offers HR1, an MnZn material, for the MHz range. [5] For use on a cable, see the [cable ferrite selection guide](https://www.ferritnuve.com/en/blog/cable-ferrite-selection).

## How do saturation flux density and Curie temperature differ?

Ferroxcube states that MnZn ferrites have a higher saturation flux density than NiZn. [1] Its table values at 25 °C:

- 3C90 (MnZn): about 470 mT (1200 A/m); Curie temperature at least 220 °C. [1]
- 4A11 (NiZn): about 340 mT (1200 A/m); Curie temperature at least 125 °C. [1]

Curie temperature depends more on the material than on the family: at least 350 °C for NiZn 4C65, and at least 125 °C for MnZn 3E5, whose permeability is 10000. [1] If you are considering iron powder instead of ferrite, see the [ferrite vs iron-powder toroid guide](https://www.ferritnuve.com/en/blog/ferrite-vs-iron-powder-toroids).

## How can you tell whether an unmarked core is MnZn or NiZn?

The material data sheet states the family; the coding rule belongs to each manufacturer. In Ferroxcube's own materials, codes starting with 3 are MnZn and those starting with 4 are NiZn. [1] Cosmo Ferrites describes its own CF139 material as an Mn-Zn ferrite for power transformers up to 200 kHz. [6]

A marking such as CF139 is a manufacturer's material code, not a family name. For a core that is unmarked, or carries only a seller's code, ask for the part's own data sheet. To read the codes, see the [CF ferrite material codes guide](https://www.ferritnuve.com/en/blog/cf-ferrite-material-codes).

## When asking Artek for an MnZn or NiZn core

Include in your request:

- Application: power transformer, inductor, common-mode choke or interference suppression on a cable.
- Operating frequency, or the frequency range of the interference.
- Core shape, exact size, the marking on it and the manufacturer if known.
- Required material family or code, and whether an equivalent is acceptable.
- Operating temperature, and whether the core will be wound directly.
- Quantity.

Many cores in the Artek catalog carry a material marking in their name, for example EE 42 / 21 / 15 - CF139 and UU 101 / 76 / 30 - N87. The catalog does not state the ferrite family or material data; confirm these from the part's own data sheet in the enquiry. You can [browse the ferrite cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit) or [send Artek a request](https://www.ferritnuve.com/en/contact) with your details.

## Frequently asked questions

### Can NiZn ferrite be used in a power transformer?

In the megahertz range, yes. Ferroxcube offers a NiZn power material (4F1) for 4–10 MHz. [1] Fair-Rite states that NiZn ferrites are generally used above 1 MHz and are suitable for low flux density applications. [2]

### Can MnZn ferrite be used for high-frequency interference suppression?

Yes. Ferroxcube's specification of 3S4, an MnZn material, gives wideband interference suppression from 10 to 300 MHz, and KEMET offers its MnZn HR1 material for the MHz range. [1][5]

### Does the resistivity of a ferrite core change with temperature?

Yes. According to TDK, the resistivity at 100 °C is one order of magnitude lower than at 25 °C. [4] Ferroxcube gives about 4 Ωm at 20 °C and about 1 Ωm at 100 °C for its MnZn material 3C94. [1]

## Technical sources

- [1] [Ferroxcube: Soft Ferrites and Accessories data handbook](https://www.ferroxcube.com/en-global/download/download/11).
- [2] [Fair-Rite: Soft Magnetic Ferrites 101](https://fair-rite.com/soft-magnetic-ferrites-101/).
- [3] [Texas Instruments: Magnetic core characteristics](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [4] [TDK: Ferrites and Accessories data book 2013](https://www.tdk-electronics.tdk.com/download/519704/069c210d0363d7b4682d9ff22c2ba503/ferrites-and-accessories-db-130501.pdf).
- [5] [KEMET: ESD-R toroidal EMI cores data sheet](https://yageogroup.com/content/datasheet/asset/file/KEM_E5001_ESD-R).
- [6] [Cosmo Ferrites: CF139 material specifications](https://www.cosmoferrites.com/uploads/power/CF139.pdf).
