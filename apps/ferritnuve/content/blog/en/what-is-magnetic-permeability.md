# What is magnetic permeability (µ)? Initial and effective permeability, Curie temperature

Magnetic permeability (µ) is the ratio of the magnetic flux density (B) in a material to the field strength (H) that produces it; relative permeability (µr) says how many times larger that ratio is than the permeability of free space. The initial permeability (µi) on a ferrite datasheet is the value measured at a very low field; in a core with an air gap, the lower effective permeability (µe) is the one that applies. The Curie temperature is the temperature above which the material loses its magnetic properties and its permeability falls to 1.

## What are magnetic permeability and relative permeability?

Texas Instruments gives permeability as µ = µ0 × µr = B / H and compares it roughly to conductivity in an electrical circuit. [1] µ0 is the permeability of free space; TDK gives this constant as 1.257 × 10⁻⁶ Vs/Am. [2] µr is a multiplier: according to TDK it is 1 in a vacuum and much greater than 1 in ferrites. [2]

Because the relation between B and H in a ferrite is not linear [2], there is no single permeability figure. Ferroxcube notes that, for these condition-dependent values, the index r is replaced by symbols such as µi, µa and µΔ. [3]

## Why does a datasheet give more than one permeability?

Each one describes a different operating condition; [initial permeability](https://www.ferritnuve.com/en/sozluk#initial-permeability) is only one of them.

- **Initial permeability (µi):** According to TDK, this is the relative permeability at very low excitation and the main basis for comparing soft magnetic materials; under IEC 60401-3 it is defined in a closed magnetic circuit at up to 10 kHz, below 0.25 mT and at 25 °C. [2]
- **Amplitude permeability (µa):** The value at high excitation; it is the ratio of peak flux density to peak field strength and matters for power ferrites. [2] Ferroxcube's 3C90 material has a µi of 2300, while its µa at 100 °C, 25 kHz and 200 mT is 5500. [3]
- **Reversible and incremental permeability (µrev, µΔ):** Measured with a small alternating field superimposed on a DC field. [2][3]
- **Complex permeability (µ′, µ″):** The real component µ′ represents the inductance and the imaginary component µ″ the loss. [2]
- **Effective permeability (µe):** Defined for cores with air gaps. [2]

## What is effective permeability (µe) and how does it set the AL value?

According to TDK, most core shapes in use do not have a closed magnetic path; the circuit consists of ferrite and of an air gap whose permeability is 1. [2] According to Ferroxcube, once a gap is introduced the flux density for a given field strength is lower; [effective permeability](https://www.ferritnuve.com/en/sozluk#effective-permeability) depends on the initial permeability of the material and on the dimensions of the gap and the circuit. [3]

The AL value of a core follows from this quantity: in TDK's definition AL = µ0 × µe / (l/A), so for the same geometry AL rises as permeability rises. [2] For the calculation, see [turns and inductance from the AL value](https://www.ferritnuve.com/en/blog/turns-and-inductance-from-al-value); for the effect of the gap, see [core saturation and the air gap](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

## How does permeability change with frequency, temperature and DC current?

- **Frequency:** According to TDK, µ′ is constant at low frequencies, reaches a maximum at higher frequencies and then falls roughly in inverse proportion to frequency, while µ″ peaks in the same region. This region is called the cut-off frequency, and it is inversely proportional to the initial permeability (Snoek's law). [2]
- **Temperature:** According to Ferroxcube, the permeability of a ferrite usually rises with temperature up to a peak and then falls abruptly to 1. [3]
- **DC current:** According to TDK, reversible permeability depends heavily on the DC field strength, the core geometry and the temperature. [2]

## What is the Curie temperature?

According to TDK, above the [Curie temperature](https://www.ferritnuve.com/en/sozluk#curie-temperature) (TC) a ferrite loses its ferrimagnetic properties and µi drops to 1. The effect is reversible: once the temperature is back below TC, the properties return. [2]

The criterion differs between makers: Vishay takes the temperature at which the initial permeability has fallen to 10% of its room-temperature value [4], while TDK fixes the point with a straight line drawn on the curve of inductance against temperature. [2]

The change starts well before the Curie temperature. According to TDK, the saturation flux density falls steadily with temperature and reaches zero at TC. [2] TDK's N87 material has a TC above 210 °C, yet its flux density is 490 mT at 25 °C and 390 mT at 100 °C. [5] So at least 110 °C below its Curie temperature the material has already lost about a fifth of its flux density; this is why the working temperature is kept well below the Curie temperature.

## Is a higher permeability always better?

No. According to Vishay, for a given core and winding a higher-permeability material gives a higher inductance. [4] But the makers' own documents also show what it costs:

- **Bandwidth:** According to Ferroxcube, the bandwidth of high-permeability ferrites is limited; they work well as an inductor only below the frequency at which ferromagnetic resonance sets in. [3]
- **Saturation and Curie temperature:** In Ferroxcube's tables the power material 3C90 (µi 2300) has a flux density of about 380 mT at 100 °C and 1200 A/m and a Curie temperature of at least 220 °C; for the high-permeability 3E6 (µi 12,000) the figures under the same conditions are about 220 mT and at least 130 °C. [3]
- **Power applications:** According to Magnetics, what matters in power materials is high flux density and/or low core loss; permeability matters less because it varies across the operating flux range. [6]

Permeability also carries a tolerance: Ferroxcube gives the initial permeability of 3C90 as 2300 ±20%, and TDK gives that of N87 as 2200 ±25%. [3][5] These values belong only to the named makers' materials. For the MnZn and NiZn families, see [MnZn vs NiZn ferrite](https://www.ferritnuve.com/en/blog/mnzn-vs-nizn-ferrite).

## When asking Artek about a core material

Include in your request:

- Core type, exact size and the material mark shown in the catalog.
- Target inductance or AL value and the acceptable tolerance.
- Operating frequency, peak current and any DC component.
- Maximum working temperature.
- Whether an air gap is needed, and the quantity.

The Artek catalog includes ferrite toroids (for example T 25 / 15 / 10 - CF199) and EE cores (for example EE 25 / 13 / 7 - CF139). The catalog does not state permeability, AL value or Curie temperature; these should be asked for in the request, and another maker's data should not be assumed for these parts. For the marks in the names, see [CF ferrite material codes](https://www.ferritnuve.com/en/blog/cf-ferrite-material-codes). You can [browse the ferrite cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit) or [send Artek a request](https://www.ferritnuve.com/en/contact) with your requirements.

## Frequently asked questions

### Is relative permeability the same as initial permeability?

No. Relative permeability is the ratio of the material's permeability to that of free space, and it changes with conditions; initial permeability is the value of that ratio measured at very low excitation in a closed magnetic circuit. [2][3]

### Is a ferrite core permanently damaged if it goes above the Curie temperature?

According to TDK the effect is reversible: once the temperature is back below the Curie temperature, the ferrimagnetic properties return. [2] Magnetics adds that heating above the Curie point demagnetises the core, and that permeability then decreases with time. [6]

### What is the relative permeability of air?

It is taken as 1. TDK states that relative permeability is 1 in a vacuum and treats the air gap as a region whose permeability is 1. [2]

## Technical sources

- [1] [Texas Instruments: Magnetics design for switching power supplies, Section 1 — introduction and basic magnetics](https://www.ti.com/lit/ml/slup123/slup123.pdf).
- [2] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [3] [Ferroxcube: Soft ferrites and accessories data handbook](https://www.ferroxcube.com/en-global/download/download/11).
- [4] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [5] [TDK: SIFERRIT N87 material data](https://www.tdk-electronics.tdk.com/download/528882/d6940b239127a8bab71b22168746021b/pdf-n87.pdf).
- [6] [Magnetics: Frequently asked technical questions about ferrite cores](https://www.mag-inc.com/Products/Ferrite-Cores/Learn-More-about-Ferrite-Cores).
