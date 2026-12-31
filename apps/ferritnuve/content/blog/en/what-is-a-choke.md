# What is a choke? Power chokes, RF chokes and common-mode chokes

A choke is an inductor connected in series with a line to block its high-frequency current components: it passes direct current and low-frequency current, and opposes high-frequency current with an impedance that rises with frequency. It is not a separate kind of component but a way of using an inductor; the same coil is called an inductor when it stores energy and a choke when it chokes out unwanted frequencies. By its job it falls into three main groups: power chokes on mains and power lines, RF chokes on radio-frequency lines, and common-mode chokes that act only on common-mode noise.

## Is a choke the same component as an inductor?

Yes. Vishay's terminology document sends the entry “choke” straight to RF choke, and defines an RF choke as another name for a radio-frequency inductor intended to filter or choke out signals. In the same document an inductor is a passive component designed to resist changes in current; most of its useful properties come from that ability and from storing energy in its magnetic field. The impedance of an ideal inductor to a sinusoidal signal is Z = 2πfL, so [impedance](https://www.ferritnuve.com/en/sozluk#impedance) rises with inductance or with frequency. [1]

Coilcraft puts it in one sentence: by its nature an inductor is a low-pass filter. At high frequency it becomes a high-impedance element that can be used for RF isolation; high frequency cannot pass through it, while DC current and very low-frequency signals are allowed to pass. [2] Inductance itself is covered in the [inductor and inductance guide](https://www.ferritnuve.com/en/blog/what-is-an-inductor), and the difference from a ferrite bead in the [ferrite bead vs inductor vs common-mode choke guide](https://www.ferritnuve.com/en/blog/ferrite-bead-vs-inductor-vs-common-mode-choke).

## The impedance curve: where does a choke block most?

An inductor's impedance does not rise with frequency without limit. According to Coilcraft, the peak of inductor impedance occurs at its natural self-resonant frequency (SRF), and the magnitude of that peak is related to the quality factor of the coil. Low-loss, high-Q ceramic or air-core inductors have a very high peak impedance; a lossy inductor has a lower peak. [2]

This is why choke selection starts with frequency, not with an inductance value. According to Coilcraft, a simple one-element choke is selected by finding an inductor whose SRF is near the frequency where choking is needed: below the SRF the impedance increases with frequency, at the SRF it is at its maximum, and above the SRF it decreases. The higher the inductance value, the lower the SRF, because winding capacitance increases. For filters and impedance matching the opposite applies, and a rule of thumb is an SRF about ten times the operating frequency. [3]

## Power chokes: at the mains input and on power lines

Power chokes carry the load current at mains frequency while blocking the interference current riding on it. TDK describes three core constructions in separate documents.

I core chokes attenuate both differential-mode and common-mode interference voltages. The open core design causes a high degree of shear: effective permeability is lowered while the saturation limit is raised above that of closed cores, so the flux induced by the load current does not saturate the core. In return, the stray fields induced by the load current and by the interference currents are much stronger than those of chokes with closed cores. Most have laminated iron-silicon cores, and the coils are wound in several sections or as a single layer to keep parasitic capacitance low. [5]

Ring core chokes with an iron-powder core are primarily used to attenuate differential-mode interference where X capacitors are ineffective or inadequate. To avoid saturation they have a closed ring core of low-permeability iron powder, and they are often installed together with current-compensated chokes to improve differential-mode attenuation at low frequencies. In a double choke the differential-mode effect corresponds to roughly 3.5 times the rated inductance; for common mode at most half the rated inductance of one winding is effective. Such an inductor in series with the power input also reduces low-frequency harmonics; because the required inductance rises rapidly with power, high-power equipment uses active power factor correction instead. [6] That inductor is covered in the [PFC inductor guide](https://www.ferritnuve.com/en/blog/pfc-inductor).

TDK's sine-wave choke document shows the third route: where low losses and a high saturation limit at high current are both required, a high-permeability ferrite is used, but since ferrite would saturate at high current the core is given an air gap; the gap shears the hysteresis curve so the core saturates at a higher current. [7] The effect of the gap is covered in the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

## RF chokes: isolation on radio-frequency lines

RF chokes isolate one part of a circuit from radio frequency. According to Coilcraft, without this isolation antenna efficiency can diminish, signal loss can occur and RF noise can interfere with other parts of the circuit. Where a narrow band must be blocked, for example small-signal high-frequency lines in handsets, high-Q ceramic or air-core inductors are used. On an audio line where low-frequency losses must be limited, a ferrite part is preferred: its peak impedance is lower, but its DC resistance is a third or less of the ceramic-core counterpart. [2]

The second large use is the bias choke: where DC current must be injected onto an RF line, the inductor blocks the RF signal from the DC bias source. Where one coil does not cover a broad band, three or four inductors can be placed in series, but DC loss increases. The critical determination when choosing an RF choke is the frequency range to be blocked, followed by DC resistance, current requirement, size and cost. [2] A ferrite core allows higher current and lower DC resistance with a lower turn count, but may bring larger variation of inductance with temperature, lower Q and a saturation current limit; ferrite inductors with open magnetic structures do not saturate even at full rated current. [3] The best-known open core is the [ferrite rod core](https://www.ferritnuve.com/en/blog/what-is-a-ferrite-rod-core).

## Common-mode chokes: blocking noise without seeing the load current

According to TDK, compact electrical and electronic equipment primarily generates common-mode interference; because the leakage current limits in the safety standards restrict the capacitance of Y capacitors, chokes with a high asymmetrically effective inductance are needed. In a current-compensated choke two windings with equal numbers of turns are wound on the core and connected so that the flux induced by the operating current in one winding is opposite to that in the other; the two fluxes cancel. Since the operating current cannot saturate the core, highly permeable ring cores can be used and high inductance per winding is obtained. The operating current sees only the stray inductance, of the order of 1% of the rated value, and the generally low ohmic resistance, so differential-mode suppression is correspondingly low and a combination with symmetrically connected capacitors or powder-core chokes is often required. Compared with I core chokes, current-compensated chokes offer higher inductance, very low stray fields and smaller dimensions at comparable current ratings. [4]

Murata describes the same structure from the noise side: two conductors wound on a single core give a four-terminal part; common-mode currents generate flux in the same direction, so the part acts as an inductor, while differential-mode currents generate flux that cancels. Two consequences follow: only the noise is suppressed even when signal and noise share a frequency, and performance does not drop with a large differential-mode current because the core does not saturate. In real parts some flux leaks and a small differential-mode inductance remains. [8]

TDK adds a caution: the vector sum of all currents through the choke must be zero. If even a small percentage of the rated current returns along another path, for example through the ground connection, the choke is no longer compensated, the core is at least partially saturated and the inductance drops. Double chokes serve single-phase equipment, triple and quadruple chokes three-phase equipment. [4] Selection values are in the [common-mode choke selection guide](https://www.ferritnuve.com/en/blog/common-mode-choke-selection), the two noise modes in the [common-mode vs differential-mode noise guide](https://www.ferritnuve.com/en/blog/common-mode-vs-differential-mode-noise), and the definition under [common-mode choke](https://www.ferritnuve.com/en/sozluk#common-mode-choke) in the glossary.

## What the type of choke changes in the core choice

- **Differential-mode power choke:** the whole load current magnetises the core, so a low-permeability iron-powder ring or a gapped ferrite is needed. [6] [7]
- **Common-mode choke:** the flux of the load current is compensated, so a high-permeability ungapped ferrite ring is used and [saturation](https://www.ferritnuve.com/en/sozluk#saturation) comes only from unbalanced current. [4]
- **RF choke:** the frequency to be blocked and the SRF decide; air or ceramic for a narrow band, ferrite where DC current and low resistance matter. [2] [3]

## Asking Artek about a choke

The Artek catalog holds ferrite toroids used as common-mode choke cores (for example T 25 / 15 / 10 - CF199 and T 36 / 23 / 15 - CF199), -26 and -52 iron-powder toroids for differential-mode chokes (for example T 106 - 26 and T 94 - 52), and EE and ETD cores used in gapped chokes. Wound chokes are made to order: [choke manufacturing](https://www.ferritnuve.com/en/ozel-uretim/sok-bobini-imalati). In your enquiry, share:

- The choke's job: mains input, DC power line, RF line or common-mode suppression.
- Line current, any DC component and the number of lines.
- The frequency range to be blocked and the target inductance or impedance.
- Size limit, termination style and the quantity required.

You can [browse the ferrite toroid cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit&productTypes=TOROID) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) with your details.

## Frequently asked questions

### Is a choke different from an inductor?

Not as a component; a choke is the name for an inductor used to block unwanted frequencies. The same coil is called an inductor when it stores energy in a converter and a choke when it chokes out high-frequency current on a line. The name describes the job, not the construction.

### Which frequency does an RF choke block best?

Frequencies near its self-resonant frequency. Impedance rises with frequency up to that point, reaches its maximum at resonance and falls above it. A simple RF choke is therefore chosen by finding an inductor whose self-resonant frequency is near the frequency of the noise to be blocked.

### Which core is used for a power choke?

Differential-mode chokes carrying the whole load current use cores that resist saturation: a laminated iron-silicon I core, a low-permeability iron-powder ring or a gapped ferrite. Chokes that block only common-mode noise use a high-permeability ungapped ferrite ring, because the flux of the load current is compensated.

## Technical sources

- [1] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [2] [Coilcraft: Inductors as RF chokes (document 945)](https://www.coilcraft.com/getmedia/7bfb1feb-2a4c-4896-9282-3db23ed33b09/Doc945_Inductors_as_RF_Chokes.pdf).
- [3] [Coilcraft: Key parameters for selecting RF inductors (document 671)](https://www.coilcraft.com/pdfs/doc671_Selecting_RF_Inductors.pdf).
- [4] [TDK Electronics: Power line chokes, current-compensated ring core chokes](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
- [5] [TDK Electronics: Power line chokes, I core chokes](https://www.tdk-electronics.tdk.com/download/531434/c7690b80120c7cf7bfc54df3637bd0a6/pdf-icorechokes.pdf).
- [6] [TDK Electronics: Power line chokes, ring core chokes with iron powder core](https://www.tdk-electronics.tdk.com/download/531438/0840b63a052341a79dbe4dab7cfe3d0b/pdf-ringcorechokes.pdf).
- [7] [TDK Electronics: Power line chokes, sine-wave chokes](https://www.tdk-electronics.tdk.com/download/531432/63f049fdbc1b86f2ba1a70732ae5c7c2/pdf-sinewavechokes.pdf).
- [8] [Murata: Basics of noise countermeasures, lesson 6 — common mode choke coils](https://article.murata.com/en-us/article/basics-of-noise-countermeasures-lesson-6).
