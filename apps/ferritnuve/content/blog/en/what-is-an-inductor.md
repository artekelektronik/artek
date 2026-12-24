# What is an inductor and what is inductance? Henry, AL value, saturation current and Q

An inductor, or coil, is a circuit element made by winding a conductor; it opposes changes in the current flowing through it and stores energy in its magnetic field. The property of opposing change is called inductance, and its unit is the henry (H). When choosing an inductor, the inductance is read together with the DC resistance, the rated and saturation currents, the self-resonant frequency and the Q value.

## What is inductance and how is it defined?

Inductance is the tendency of a circuit element to oppose any change in current; its value is influenced by the core material, the core shape and size, the number of turns and the shape of the coil. The voltage across an inductor is V = L × di/dt. [1] If 1 volt appears across the terminals while the current changes by 1 ampere per second, the inductance is 1 henry. Electronics mostly uses the millihenry (1 mH = 1000 µH), the microhenry and the nanohenry (1 nH = 0.001 µH).

With alternating current an inductor behaves like a resistance that grows with frequency. This inductive reactance is XL = 2πfL. [1] The reactance of the same inductor at 1 MHz is a thousand times its value at 1 kHz; that is the basis of its use as a filter.

**Worked example:** For an ideal 100 µH inductor:

- If 12 V is applied across it for 5 µs, the current rises by 12 × 5 / 100 = 0.6 A.
- Its reactance is about 0.63 Ω at 1 kHz and about 63 Ω at 100 kHz.
- At 2 A it stores ½ × 100 µH × 2² = 200 µJ.

## How do the turns and the AL value set the inductance?

Inductance is the permeance of the magnetic path multiplied by the number of turns squared; permeance equals the inductance of a single turn. [2] Core manufacturers publish this value as AL, so for N turns L = AL × N². [3] Doubling the turns quadruples the inductance. Examples are in the [turns and inductance from the AL value guide](https://www.ferritnuve.com/en/blog/turns-and-inductance-from-al-value), and the effect of the core material in the [magnetic permeability guide](https://www.ferritnuve.com/en/blog/what-is-magnetic-permeability).

## Where does an inductor store its energy?

The energy stored in an inductor is W = ½ × L × I²; doubling the current quadruples the energy. A high-permeability core cannot itself store significant energy; the energy is stored in a non-magnetic gap in series with the core. [2] In powder cores such as iron powder, that gap is distributed between the particles. [5] Details are in the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

In an air-core coil the energy density is high inside the winding, but considerable energy is also stored in the weaker field outside, because that field spreads over a large volume. [2] See [what is an air-core coil](https://www.ferritnuve.com/en/blog/what-is-an-air-core-coil).

## What is the difference between an inductor and a transformer?

Both have windings and usually a core, but their purposes differ. A transformer transfers energy instantaneously from input to output, and any energy it stores is an unwanted effect. An inductor is built to store energy and release it. By that distinction a flyback transformer is on the inductor side: it first stores energy, then delivers it to the output. [2] How a transformer works is explained in [how a transformer works](https://www.ferritnuve.com/en/blog/how-a-transformer-works).

## Datasheet figures: DCR, rated current, saturation current, SRF and Q

- **DCR (DC resistance):** The resistance of the winding measured with no alternating current, usually given as a maximum. Copper loss with direct current is DCR × I². [1]
- **Rated current (Irms):** The current that causes a specified temperature rise in the inductor. It depends on the DCR and on the part's ability to dissipate heat, not on the magnetic properties of the core. [1] The limit varies by manufacturer; Coilcraft, for example, typically uses a 40 °C rise for power inductors and 15 °C for chip inductors. [4]
- **Saturation current (Isat):** The DC current that lowers the inductance by a specified percentage from its value with no DC current. Common limits are 10% and 20%. With an iron-powder core the inductance falls much more gradually than with ferrite. [1]
- **SRF (self-resonant frequency):** The frequency at which the distributed capacitance of the winding resonates with the inductance; above it, capacitive behaviour dominates. [1]
- **Q (quality factor):** The ratio of inductive reactance to effective resistance. The effective resistance is mainly the DC resistance of the wire, the core loss and the skin effect; because it depends on frequency, Q is stated together with its test frequency. [1]

In some inductors Isat is lower than Irms and the core saturates first; in many others Isat is higher and heating sets the limit. [4] When selecting, compare the peak current with Isat and the RMS current with Irms.

## How does the core choice affect an inductor?

For the same shape, size and winding, a core of higher permeability gives a higher inductance. [1] In return the core brings saturation and loss limits: the saturation flux density of ferrite is about 0.3 T and that of powdered-metal cores about 0.8 T, but powder cores have higher losses at high switching frequencies. [5]

The shape of the core matters too. Toroids, E-cores and most pot cores are considered to have a closed magnetic path; rod cores and unshielded bobbin (drum) cores have an open one. [1] With an open path the field spreads into the surroundings, so nearby sensitive circuits have to be considered. For selection, see the [ferrite vs iron-powder toroid comparison](https://www.ferritnuve.com/en/blog/ferrite-vs-iron-powder-toroids) and the [ferrite rod core](https://www.ferritnuve.com/en/blog/ferrite-rod-core-selection) and [drum core](https://www.ferritnuve.com/en/blog/drum-core-selection) guides.

## Types of inductor and where they are used

- **Filter (smoothing) inductor:** Uses its ability to store energy to smooth the current. [2]
- **PFC inductor:** Works in the power factor correction stage; see [PFC inductor](https://www.ferritnuve.com/en/blog/pfc-inductor).
- **Choke and common-mode choke:** Suppress interference currents; the differences are in the [ferrite bead vs inductor vs common-mode choke guide](https://www.ferritnuve.com/en/blog/ferrite-bead-vs-inductor-vs-common-mode-choke).
- **RF inductor:** Inductors on a ceramic form, often referred to as air-core, are used in high-frequency applications that need low inductance, very low core loss and high Q. [1]

## Custom coil and inductor production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008. Toroidal and rod-core inductors, common-mode chokes and air-core coils are produced to your specification. A quote is given within 2 days at the latest and there is no minimum quantity; series production starts after a paid sample is approved. So that our technical team can assess your enquiry, please state:

- Target inductance, its tolerance and the measurement frequency.
- Continuous (RMS) current, peak current and the permitted inductance drop.
- Operating frequency and waveform.
- Ambient temperature, permitted temperature rise and cooling conditions.
- Size and mounting limits, termination style.
- Sample quantity and the expected series quantity.

To prepare, see the [custom inductor RFQ guide](https://www.ferritnuve.com/en/blog/custom-inductor-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Are a coil and an inductor the same thing?

Yes. Coil is the everyday name and inductor is the technical name of the circuit element. Names such as choke and filter inductor describe where the same element is used. The word coil is sometimes also used for a winding alone, for example a winding of a transformer.

### What does inductance depend on?

It depends on the core material, the shape and size of the core, the number of turns and the shape of the coil. In a cored inductor it grows with the square of the turns, so doubling the turns quadruples the inductance.

### How does an inductor behave with direct current?

Once the current is steady there is no change to oppose, so no voltage due to inductance remains across the inductor; it shows only the resistance of its wire. Its effect appears while the current is changing, that is, when the circuit is switched on or off or when the current has ripple.

### What is the unit of an inductor?

The inductance of an inductor is measured in henries (H). One henry is 1000 millihenries (mH), one millihenry is 1000 microhenries (µH) and one microhenry is 1000 nanohenries (nH).

## Technical sources

- [1] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [2] [Texas Instruments: Magnetics design for switching power supplies, Section 1 (SLUP123)](https://www.ti.com/lit/ml/slup123/slup123.pdf).
- [3] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [4] [Coilcraft: Current and temperature ratings (Doc 361)](https://coilcraft.com/pdfs/Doc361_Current_Temp.pdf).
- [5] [Texas Instruments: Magnetic core characteristics (SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
