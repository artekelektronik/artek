# Common-mode vs differential-mode noise: the difference and how each is suppressed

Common-mode and differential-mode noise are the two components of conducted interference, distinguished by the path the noise current takes. Differential-mode noise current flows out on one conductor and back on the other, as the operating current does; common-mode noise current flows in the same direction on all conductors and returns to its source through earth, the chassis or stray capacitance. Because the paths differ, each is suppressed with different filter components.

## Which path do common-mode and differential-mode currents take?

According to TDK, a floating interference source primarily emits [differential-mode](https://www.ferritnuve.com/en/sozluk#differential-mode) interference: the current flows to the disturbed equipment on one line and back on the other, as the line current does. Parasitic capacitances in the source and the disturbed equipment, or intended earth connections, also produce a current in the earth circuit; this [common-mode](https://www.ferritnuve.com/en/sozluk#common-mode) current flows along both lines and returns through earth. [1]

In Murata's description, differential-mode currents are equal and opposite, so their total is zero; common-mode currents flow in the same direction. The actual current on each conductor is the sum of the two. [2]

## Where does each mode come from in a switched-mode power supply?

Texas Instruments separates the two modes by origin:

- **Differential mode is current driven:** It comes from the switching action itself. A buck converter in continuous conduction mode draws a trapezoidal current rich in harmonics; because of the input capacitor's equivalent series inductance and resistance, some of these harmonics appear in the supply current as differential-mode noise. [3]
- **Common mode is voltage driven:** In a non-isolated converter the main cause is the fast voltage change (dv/dt) at the switch node. A displacement current flows to earth through the parasitic capacitance of the MOSFET case, the heat sink and the switch-node copper. In isolated converters such as the flyback, the transformer's interwinding capacitance is added. [3]

The frequency distribution matches. According to TDK, differential-mode interference occurs mainly up to several hundred kHz; as parasitic capacitances tend towards a short circuit at higher frequencies, common mode dominates above several MHz. [1]

## Why does common-mode current radiate more strongly?

According to Murata, in differential mode the fields of the outgoing and returning currents cancel at the observation point, so the cable radiates very little. In common mode the fields reinforce each other. For the same current, common mode can emit far stronger radio waves; Murata writes that the difference can be about 1000 times. [2]

Texas Instruments reaches the same conclusion from the current path: common-mode current is considerably smaller than differential-mode current, but it flows in a large loop that acts as an antenna and can increase radiated interference. [3] For the basic terms, see the [EMI, EMC and RFI guide](https://www.ferritnuve.com/en/blog/emi-emc-rfi-explained).

## How are the two modes told apart in a measurement?

In a conducted-emission measurement, the voltage of each line to earth is measured across the 50 Ω resistor of the line impedance stabilisation network (LISN). This total voltage is a mixture of the two modes, and the limits apply to it. [2][3] In Texas Instruments' definition, the differential-mode component is half the vector difference of the two line voltages and the common-mode component is half their vector sum. [3]

According to Murata, certain LISNs allow the two modes to be observed separately; Texas Instruments shows passive and active separator circuits that measure both at once. [2][3] Examining the modes separately helps to recognise the noise source and simplifies filter design. [3] For the measurement set-up, see the guide on [connecting and testing an EMI filter](https://www.ferritnuve.com/en/blog/how-to-connect-and-test-an-emi-filter).

## Which component acts on which mode?

- **X capacitor:** Connected between the lines; it acts on differential mode. [1]
- **Series inductor or ferrite bead:** According to Murata, a differential-mode filter adds a series impedance element (a choke coil or a ferrite bead) to the capacitor between the lines. Since this noise flows in the same direction as the operating current, the filter can also weaken components the circuit needs; the cut-off frequency is set accordingly. [2]
- **Y capacitor:** Connected between a line and earth; it returns the common-mode current to its source. [1][3] Leakage current limits restrict the capacitance of these capacitors. [4]
- **Common-mode choke:** According to TDK, the winding direction makes the fluxes of the operating current cancel, so its inductance for this current is theoretically zero, while common-mode noise sees a high inductance. [1]
- **Cable ferrite:** Murata states that winding a multi-wire cable around a ferrite core, or enclosing the cable in a ferrite core, creates a kind of common-mode choke. [2]

The contribution of a common-mode choke to differential mode comes from its [leakage inductance](https://www.ferritnuve.com/en/sozluk#leakage-inductance). For its ring-core chokes, TDK puts this inductance in the order of 1% of the rated value; differential-mode suppression is correspondingly low. [4] See [ferrite bead vs inductor vs common-mode choke](https://www.ferritnuve.com/en/blog/ferrite-bead-vs-inductor-vs-common-mode-choke) to tell the parts apart and [common-mode choke selection](https://www.ferritnuve.com/en/blog/common-mode-choke-selection) to choose one.

## Why does a filter need measures against both modes?

Murata uses a measurement on a switched-mode power supply to show that mains filters are built against a mixture of the two modes: when the parts of a complete filter are removed one at a time, the X capacitor proves mainly effective against differential mode, the Y capacitor against common mode, and the common-mode choke against both; all three are needed. If the differential-mode noise is high, a differential-mode choke can be added as well. [2]

## When asking Artek for a noise suppression part

Include in your request:

- The noise mode, if known (common, differential or not separated), and the problem frequency range.
- Line voltage, line current and number of conductors.
- Where the part goes: mains input, on the board or on a cable; for a cable, its outer diameter.
- If a core is wanted, its shape, size and material mark.
- Quantity.

The Artek catalog includes ferrite toroids (for example T 25 / 15 / 10 - CF199) and cable ferrites (for example Yuvarlak Plastik Kablo Çekirdekleri 9mm). The catalog does not state impedance or attenuation curves for these parts; target values must be written in the request. You can [browse the ferrite products in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit) or [send Artek a request](https://www.ferritnuve.com/en/contact) with your details.

## Frequently asked questions

### Why is common-mode noise hard to see on an oscilloscope?

According to Murata, in common mode the conductors carry the same voltage with respect to earth, so the voltage between the lines is zero. Common-mode noise is therefore difficult to observe with ordinary instruments such as an oscilloscope. [2]

### Can differential-mode noise turn into common-mode noise?

Yes. According to Texas Instruments, perfect symmetry cannot be achieved in a practical circuit; imbalance in the converter's noise sources and in the filter components can convert differential-mode noise into common-mode noise and the reverse. [3]

### What do the terms symmetrical, asymmetrical and normal mode mean?

TDK uses symmetrical interference as another name for differential mode and asymmetrical interference for common mode. Murata calls differential mode normal mode. TDK, however, uses normal mode for the voltage between a single line and the reference potential, which contains both components; check which meaning a document uses. [1][2]

## Technical sources

- [1] [TDK Electronics: EMC filters, general technical information](https://www.tdk-electronics.tdk.com/download/528632/7f30b0110a521bb506ace36f0c56af5c/pdf-technical-information.pdf).
- [2] [Murata: Guidelines for EMI suppression, chapter 5 — conductor conduction and common mode](https://www.murata.com/en-us/products/emc/emifil/library/knowhow/basic/chapter05-p1).
- [3] [Texas Instruments: An engineer's guide to low EMI in DC/DC regulators (SLYY208)](https://www.ti.com/lit/eb/slyy208/slyy208.pdf).
- [4] [TDK (EPCOS): Current-compensated ring core chokes, general](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
