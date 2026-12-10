# What is a ferrite ring on a cable? What a clip-on ferrite does and how to fit it

A ferrite ring is a ferrite core without a winding, slid over a cable or clipped around it; it presents a resistance that rises with frequency to the high-frequency interference current flowing the same way on all the cable's conductors, and turns that energy into heat. The wanted signal is unaffected because its outgoing and return conductors pass through the same hole. The effect depends on the material, the interference frequency and the circuit impedance; it does not make up for missing filtering inside the device.

## What is a ferrite ring, and what is inside the plastic clip?

The plastic lump near the end of a cable contains a [ferrite ring](https://www.ferritnuve.com/en/sozluk#cable-ferrite-clip-on-ferrite). Murata describes a ferrite core as a ceramic magnetic body made of soft ferrite; a conductor passed through the hole of the ring forms a coil with it. [3] TDK describes the clip-on type as a cylindrical ferrite core divided lengthwise into two parts and encased in plastic. [4] The same part is also called a cable ferrite, ferrite filter or clamp filter.

## What does a ferrite core on a cable do?

According to Fair-Rite, a ferrite core adds a frequency-variable [impedance](https://www.ferritnuve.com/en/sozluk#impedance) to the circuit: it leaves the lower-frequency operating signals alone but blocks conduction at the interference frequencies. [1] At low frequencies this impedance is mostly inductive; as frequency rises it becomes resistive and absorbs the interference. [1] TDK says the magnetic field of the noise is absorbed in the ferrite and removed as heat. [4]

Fair-Rite states that the impedance of suppression ferrites is low below 1 MHz and reaches its maximum between 10 MHz and 500 MHz, depending on the material. [2]

## What is a ferrite filter, and why does it leave the wanted signal alone?

A ferrite filter is another name for this ring; on a cable it works as a common-mode filter. TDK explains that signals travel in differential mode while most noise is in [common mode](https://www.ferritnuve.com/en/sozluk#common-mode); a clamp filter does not attenuate the signal, only common-mode noise. [4]

Fair-Rite adds that when both current-carrying conductors pass through the same hole, their DC fields cancel and the common-mode noise on both lines is attenuated; noise that goes out to the load and returns from it does not “see” the core. [1] For board-level parts, see [ferrite bead vs inductor vs common-mode choke](https://www.ferritnuve.com/en/blog/ferrite-bead-vs-inductor-vs-common-mode-choke).

## What is the difference between a clip-on ferrite and a solid ring?

A solid ring has to be threaded over the cable. Fair-Rite notes that split cores are used when the cable cannot easily be de-terminated, particularly during troubleshooting. [5]

The price is the air gap between the two halves. According to Fair-Rite, even a gap minimised by surface finishing lowers the inductance and the impedance at lower frequencies, more so in high-permeability materials. [5]

## How is a ferrite core fitted, and at which end of the cable?

- **All conductors together:** Würth Elektronik states that for common-mode attenuation all the wires need to go through the clamp-on ferrite. [6]
- **The right end:** Cables act as antennas that radiate and receive noise. [4] Würth advises placing the ferrite near the source end if the cable is radiating, and near the receiving end if it is picking up noise. [6] Hence the ring sits at one end of the cable, not in the middle.
- **Closing fully:** The case is opened, the cable laid in and the case snapped shut. [4] Fair-Rite asks for the mating surfaces of the halves to be cleaned first. [5]

## What do extra turns through the ring achieve?

A turn is one pass of the cable through the hole; a cable going straight through is one turn. [5] Fair-Rite states that impedance is proportional to the square of the number of turns, but that more turns add winding capacitance and shift the maximum impedance to lower frequencies. [1] Murata explains that stray capacitance between the start and end of the winding carries high-frequency noise; turns are therefore added to target low frequencies and reduced to target high ones. [3] More turns are not always better.

## How do you choose a ferrite ring by cable outer diameter?

Fair-Rite writes that choosing a core that fits the cable is mainly a mechanical evaluation, and that for a given volume of ferrite a longer core gives a higher impedance. [1] Murata recommends a ring with the smallest possible inner diameter and the widest possible cross-section. [3] In practice, measure the cable's outer diameter and choose the closest opening; for an extra turn the cable has to fit through twice.

Selecting the material requires the approximate interference frequency. [1] For the steps see the [cable ferrite selection guide](https://www.ferritnuve.com/en/blog/cable-ferrite-selection), and for ribbon cables the [flat cable ferrite guide](https://www.ferritnuve.com/en/blog/flat-cable-ferrite-selection).

## What does a ferrite ring not fix?

- **The circuit impedance decides:** Fair-Rite gives the attenuation as 20 log10((Zs + Zsc + ZL) / (Zs + ZL)) decibels, where Zs is the source, ZL the load and Zsc the core impedance. [2] It follows that a 100 Ω core gives about 34 dB where source and load add up to 2 Ω, and about 6 dB where they add up to 100 Ω.
- **Current and temperature:** On a single conductor, DC or mains-frequency current lowers the impedance; so does high temperature. [1][2]
- **It does not correct the source:** Murata lists ferrite cores among the measures applied without changing the board when a device exceeds the limit in testing. [3] The ring reduces the symptom on the cable; Fair-Rite also lists circuit design, component layout and shielding among the ways to meet EMI limits. [1] See the [EMI, EMC and RFI guide](https://www.ferritnuve.com/en/blog/emi-emc-rfi-explained).

## When asking Artek for a ferrite ring

State in your request:

- Cable type (round or flat) and outer diameter; for a bundle, the bundle diameter.
- Whether the connector can be removed: a solid ring or a clip-on part.
- The interference frequency range, if known, and the device concerned.
- Whether an extra turn is needed, and the quantity.

The Artek catalog lists clip-on round parts from “Yuvarlak Plastik Kablo Çekirdekleri 6mm” up to 14.5mm, and flat cable filters such as “Yassı Parazit Önleyici Flex Kablo Filtresi 3 mm”; the figure in the name is the cable opening as the catalog names it. The catalog does not state the ferrite material or an impedance-frequency curve for these parts; the manufacturer data in this guide belongs to those manufacturers' own parts. You can [browse the ferrite products in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit) or [send Artek a request](https://www.ferritnuve.com/en/contact).

## Frequently asked questions

### Do ferrite cores really work?

Yes, but only on the interference they target: the ring adds an impedance, resistive at high frequency, to the common-mode current on the cable. [1] It does little for noise circulating between the outgoing and return conductors, or below 1 MHz, where the ferrite's impedance stays low. [1][2]

### How many ferrite cores do I need?

There is no fixed number. Fair-Rite states that impedance is directly proportional to core length and to the square of the number of turns; it follows that a second identical ring roughly doubles the impedance, while a second turn through the same ring quadruples it at low frequencies. [1][2]

### Is a ferrite core necessary?

Not for the cable to carry signal or power; the ring does not affect the operating signal. [1] According to Murata, ferrite cores are a measure used when a device exceeds the noise limit; removing a ring fitted at the factory removes that measure. [3]

## Technical sources

- [1] [Fair-Rite: How to choose ferrite components for EMI suppression](https://fair-rite.com/wp-content/uploads/2023/06/How-to-Choose-Ferrite-Components-for-EMI-Suppression.pdf).
- [2] [Fair-Rite: Specifying a ferrite for EMI suppression](https://fair-rite.com/wp-content/uploads/2023/06/Specifying-a-Ferrite-for-EMI-Suppression.pdf).
- [3] [Murata: Basics of noise countermeasures, Lesson 8 — ferrite cores](https://article.murata.com/en-us/article/basics-of-noise-countermeasures-lesson-8).
- [4] [TDK: Intro to EMC topics — suppressing noise with snap-on clamp filters](https://www.tdk.com/en/tech-mag/noise/09).
- [5] [Fair-Rite: 75-material for low-frequency EMI suppression demystified](https://fair-rite.com/wp-content/uploads/2023/06/75-material-for-Low-Frequency-EMI-Suppression-Demystified.pdf).
- [6] [Würth Elektronik: Issues and solutions for “noisy cables” (presentation)](https://www.we-online.com/files/pdf1/issues-with-cables.pdf).
