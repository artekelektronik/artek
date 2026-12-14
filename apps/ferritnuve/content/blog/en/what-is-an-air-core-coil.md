# What is an air-core coil and where is it used? Inductance and how it compares with a ferrite-core inductor

An air-core coil, or air-core inductor, is a coil with no magnetic material inside the winding; its inductance comes from the geometry of the winding alone. With no core there is no saturation and no core loss, the inductance does not fall with current, and a high Q is possible at high frequencies. The price is low inductance per turn: the same value needs more turns or a larger coil, and the magnetic field spreads outside the coil. The inductance of a single-layer air-core coil can be estimated with Wheeler's formula.

## What is an air-core coil, and is it the same as a coreless coil?

An air-core coil and a coreless coil are the same thing: there is no ferrite, iron powder or steel lamination inside the winding. TDK states that the relative permeability (µr) is 1 in a vacuum and much greater than 1 in ferrimagnetic materials, and it treats an air gap as a region with a permeability of 1. [1] For how core permeability affects inductance, see the [magnetic permeability guide](https://www.ferritnuve.com/en/blog/what-is-magnetic-permeability).

“Air core” does not mean the coil hangs in mid-air. According to Vishay, coils on a ceramic or phenolic form are often called air-core inductors too: these materials have no magnetic properties and add no permeability; the form's main purpose is to give the coil its shape and, in some designs, to hold the terminals. [2] Coils made of heavy wire or copper tube can also be self-supporting, with no form at all; Ambrell describes induction heating coils made from copper tube formed into a helix around a mandrel. [3]

## What are the advantages of an air-core inductor?

The advantages of an air-core inductor come from removing the limits a core imposes:

- **No saturation:** Vishay explains that the drop in inductance with DC current comes from the magnetic properties of the core, and that core saturation does not apply to air-core inductors. [2] The inductance therefore does not fall as the current rises.
- **No core loss:** Vishay writes that ceramic and phenolic-form air-core inductors are used in high-frequency applications that need low inductance, very low core losses and high Q. [2]
- **Temperature stability:** Ceramic has a very low thermal coefficient of expansion; Vishay says this gives relatively high inductance stability over the operating temperature range. [2]
- **Tight tolerance and high Q:** Coilcraft notes that a ferrite core may bring new limitations, such as larger variation of inductance with temperature, looser tolerances, lower Q and lower saturation current ratings; tuned circuits and impedance matching, on the other hand, call for a tight inductance tolerance. [4]

## What are the disadvantages of an air-core inductor?

The main cost is low inductance per turn. According to Vishay, for a given core shape, size and winding, a higher-permeability material gives a higher inductance. [2] Coilcraft adds that a ferrite-core inductor can reach higher current capacity and lower DC resistance with fewer turns. [4] An air-core coil needs more turns or a larger diameter for the same inductance; more turns mean a longer wire and therefore a higher DC resistance.

- **The field spreads outside the coil:** Vishay calls an inductor shielded when its core contains most of its magnetic field; toroids, pot cores and E-cores are of this kind. [2] An air-core coil has no core to contain the field. For inductive sensing coils, TI recommends keeping conductors, including ground and power planes, out of an area of at least 30% of the sensor diameter so that losses do not rise. [5] Nearby metal parts and other coils are affected by the field, so the layout has to allow for it.
- **Mechanical support is needed:** A winding of thin wire that cannot hold its own shape needs a form; the ceramic and phenolic forms Vishay mentions are non-magnetic. [2]

## Where are air-core coils used?

Air-core coils are used in high-frequency circuits that need a low, stable inductance, low losses and high Q. [2]

- **RF tuned circuits and filters:** According to Coilcraft, high Q gives a narrow bandwidth, which matters when the inductor is part of an LC tank (oscillator) circuit or a narrow bandpass filter; high Q also means low insertion loss. [4] Wheeler's 1928 formulas were likewise published for radio-frequency coils. [6]
- **Induction heating:** Ambrell explains that the alternating current in the work coil creates an alternating magnetic field, which induces a current in the work piece and heats it through I²R losses; the coils are water-cooled copper tubing. [3] Some coils add ferrite concentrators at high frequency to intensify the field. [3]
- **Inductive sensors:** The sensors in TI's inductive sensing note are spiral coils on a printed circuit board; the outer diameter sets the sensing range, and the diameter must be more than twice the maximum expected sensing distance. [5] TI also says a ferrite bead should not be used as the sensor inductor. [5]

## How do you calculate the inductance of an air-core coil?

The most widely used air-core inductor formula is the one Harold A. Wheeler published in 1928 for a single-layer (helical, solenoid) coil: [6]

**L = a² × n² / (9a + 10b)**

- L: inductance, microhenries (µH)
- a: coil radius, inches
- b: winding length, inches
- n: number of turns

Wheeler states that the formula is correct to within 1 per cent for coils with b > 0.8a. Accuracy falls when there are too few turns, when the spacing between turns is too great, or when skin effect and distributed capacitance become important. [6] For shorter coils the same paper gives a second formula with 8a + 11b in the denominator, correct to within 5 per cent for 2a > b > 0.2a. [6]

With dimensions in centimetres, the conversion 1 inch = 2.54 cm turns the formula into L ≈ a² × n² / (22.86a + 25.4b), with a and b in centimetres and L still in microhenries.

**Example (hypothetical values):** take a 20-turn coil with a radius of 0.5 in (12.7 mm, so a diameter of 25.4 mm) and a winding length of 1 in (25.4 mm). Since b = 1 is greater than 0.8a = 0.4, the formula applies.

- L = 0.5² × 20² / (9 × 0.5 + 10 × 1) = 100 / 14.5 ≈ 6.9 µH.
- In centimetres: 1.27² × 400 / (22.86 × 1.27 + 25.4 × 2.54) ≈ 645.2 / 93.6 ≈ 6.9 µH.
- Fitting 40 turns of thinner wire into the same length multiplies the inductance by four, because of n², to about 27.6 µH.

The formula gives a starting value; the inductance of the finished coil is confirmed by measurement.

## Why do self-resonant frequency (SRF) and Q matter?

Every coil has a self-resonant frequency above which it no longer behaves as an inductor. Vishay explains that each turn acts like a capacitor plate; this distributed capacitance is in parallel with the inductance and resonates with it at the self-resonant frequency (SRF). Above the SRF the capacitive reactance dominates, and Q is zero at the SRF. [2]

Coilcraft defines the SRF as f0 = 1 / (2π√(LC)). For filters and impedance matching it recommends an SRF at least 10 times the operating frequency, and for chokes an SRF at or near the frequency to be attenuated; a higher inductance means more winding capacitance and a lower SRF. [4] If the 6.9 µH coil in the example had a hypothetical distributed capacitance of 2 pF, its SRF would be 1 / (2π × √(6.9 µH × 2 pF)) ≈ 42.8 MHz; by the 10× rule it could be used up to about 4.3 MHz.

Q is a measure of the coil's losses. According to Vishay, Q = XL / Re = 2πfL / Re, where Re is made up of the DC resistance of the wire, core losses and skin effect, so Q must always be stated with a test frequency. [2] An air-core coil has no core loss, so Re is set mainly by the wire; for wire resistance at high frequency see the [skin effect and litz wire guide](https://www.ferritnuve.com/en/blog/skin-effect-and-litz-wire). For example, at 1 MHz the 6.9 µH coil has a reactance of 2π × 1 MHz × 6.9 µH ≈ 43 Ω; with a hypothetical effective resistance of 0.5 Ω, Q would be about 87.

## When is a ferrite-core inductor the better choice?

A ferrite core is usually the better choice when the inductance has to fit into a small volume with few turns and a low DC resistance. [4] Vishay classes toroids, E-cores and most pot cores as closed magnetic paths, and rod cores and unshielded bobbin cores as open ones. [2] The choice follows from a few questions:

- **Must the field stay inside the component?** If a closed magnetic path is needed, see the [ferrite toroid core selection guide](https://www.ferritnuve.com/en/blog/ferrite-toroid-core-selection).
- **Is more inductance needed while an open structure is acceptable?** A rod is an open-path core; [2] see the [ferrite rod core selection guide](https://www.ferritnuve.com/en/blog/ferrite-rod-core-selection).
- **Will the coil carry DC current?** In a ferrite-core power inductor, saturation and the air gap decide; see the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

Where high Q, tight tolerance, temperature stability and an inductance that does not fall with current come first, an air-core coil is the better fit. [2][4] The [ferrite products](https://www.ferritnuve.com/en/products?categories=Ferrit) in the catalog are cores, not finished coils.

## Custom air-core coil production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008; air-core coils are among the coils and inductors it produces to the customer's specification. A quote is given within 2 days at the latest; series production starts after a paid sample is approved. So that our technical team can assess your enquiry, please state:

- Target inductance, its tolerance and the measurement frequency.
- Operating frequency and, if relevant, the minimum Q and minimum SRF required.
- Continuous (RMS) current, peak or pulse current, and the cooling conditions.
- Wire type and diameter, limits on coil diameter and length, and the form of the terminations.
- Whether the coil is to be self-supporting or built on a form (bobbin).
- Sample quantity and the expected series quantity.

To prepare, see the [custom inductor RFQ guide](https://www.ferritnuve.com/en/blog/custom-inductor-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Can an air-core coil saturate?

No. Saturation comes from the limit on the flux density a core can carry, and Vishay states that core saturation does not apply to air-core inductors. [2] What limits the current is the loss in the wire resistance and the temperature rise it causes. [4]

### Is a coreless coil the same as an air-core coil?

Yes, both names describe a coil without a magnetic core. Coils on a ceramic or phenolic form are often called air-core inductors as well, because these materials add no permeability. [2]

### How do I find the number of turns for an air-core coil?

Solve Wheeler's formula for the turns: n = √(L × (9a + 10b)) / a, with L in microhenries and the radius a and length b in inches. [6] For a coil with a 0.5 in radius and 1 in length, 10 µH needs n = √(10 × 14.5) / 0.5 ≈ 24 turns; the result should be confirmed by measurement.

## Technical sources

- [1] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [2] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [3] [Ambrell: Induction heating work coils](https://www.ambrell.com/hubfs/Ambrell_PDFs/411-0168-10.pdf).
- [4] [Coilcraft: Key parameters for selecting RF inductors (document 671)](https://www.coilcraft.com/pdfs/doc671_Selecting_RF_Inductors.pdf).
- [5] [Texas Instruments: Sensor design for inductive sensing applications using LDC (SNOA930)](https://www.ti.com/lit/an/snoa930c/snoa930c.pdf).
- [6] [Proceedings of the IRE: H. A. Wheeler, Simple inductance formulas for radio coils (1928)](https://doi.org/10.1109/JRPROC.1928.221309).
