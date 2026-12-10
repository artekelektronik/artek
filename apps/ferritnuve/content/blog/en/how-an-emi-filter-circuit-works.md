# How an EMI filter circuit works: X and Y capacitors, chokes and the discharge resistor

An EMI filter circuit is a low-pass network of inductors, capacitors and resistors connected between the mains and a device. It passes the 50/60 Hz mains current and attenuates high-frequency interference in both directions. The X capacitor acts on differential-mode interference, the Y capacitors and the common-mode choke act on common-mode interference, and the discharge resistor empties the X capacitor after the plug is pulled.

## What is an EMI filter, and what does it pass and block?

According to TDK, an EMC filter is almost always a low-pass circuit: it lets the usable frequency (typically DC to 60 Hz) through largely unaffected and attenuates the interference frequencies. [1] What is commonly called an [EMI filter](https://www.ferritnuve.com/en/sozluk#emi-filter) mostly works by reflecting interference energy: the capacitors to ground act as a short circuit at high frequencies, and the series chokes present a high impedance. [1]

The filter works in both directions: according to Vishay, X and Y capacitors keep the radio-frequency noise a device generates local to it and also protect the device from mains noise. [4]

## What is the difference between an X capacitor and a Y capacitor?

The difference is where they are connected; that decides which interference they suppress and what a failure leads to.

- **X capacitor:** Connected between phase and neutral; it attenuates mainly symmetrical (differential-mode) interference in the lower frequency range. [1] According to TDK, a failure does not create a shock hazard but can create a fire risk through a short circuit. [3]
- **Y capacitor:** Connected between phase or neutral and ground; it attenuates mainly asymmetrical (common-mode) interference in the higher frequency range. [1] Because a failure could cause a dangerous electric shock, it is built for higher reliability and is limited in capacitance. [3]

## Why is the Y capacitor value limited by leakage current?

A Y capacitor also passes current to ground at mains frequency; this is the [leakage current](https://www.ferritnuve.com/en/sozluk#leakage-current-of-a-mains-filter) of the filter. In the relation TDK gives for 2-line filters, it is 2π times the rated frequency, the rated voltage and the Y capacitance. [1] It follows from that relation that a 4.7 nF Y capacitor at 230 V and 50 Hz gives about 0.34 mA.

According to Würth Elektronik, a larger capacitance usually reduces interference more, but the leakage current to protective earth rises with it. In practice the limit for common applications with a protective conductor is 3.5 mA, while medical equipment may be allowed only a few µA. [5]

## What do the classes X1, X2, Y1 and Y2 mean?

In the EN 60384-14 classification as TDK presents it, X capacitors are divided by the peak pulse voltage they meet in operation: X1 is for pulses above 2.5 kV and up to 4 kV; X2 is the general-purpose class for pulses up to 2.5 kV. [3]

For Y capacitors the criterion is the insulation they bridge: Y1 bridges double or reinforced insulation and is tested with an 8 kV surge; Y2 bridges basic or supplementary insulation and is tested with 5 kV. [3]

## What does the common-mode choke do in the filter circuit?

Because the leakage current limit keeps the Y capacitors small, a high inductance is needed against common-mode interference. [2] A common-mode choke has two windings of equal turns on one core; the fluxes of the operating current cancel, while common-mode interference meets a high inductance. [1][2] For details see the [common-mode choke guide](https://www.ferritnuve.com/en/blog/common-mode-choke-selection).

The operating current sees only the [leakage inductance](https://www.ferritnuve.com/en/sozluk#leakage-inductance). TDK puts it in the order of 1% of the rated value, so differential-mode suppression stays low and a combination with X capacitors or powder-core chokes is often required. [2] In Würth's design example, the 14.6 µH leakage inductance of a 3.3 mH choke forms the differential-mode stage together with a 2.2 µF X2 capacitor. [5] TDK also counts separate differential-mode chokes among the key components of a filter. [1]

## What is the discharge (bleeder) resistor for?

According to Würth, safety standards (IEC 60950, 60335, 62368) require that on plug-in devices the touchable voltage drops below 60 V within one second of disconnection from the mains; for this, the capacitance between the line conductors is discharged through a resistor. [5] In Würth's example 240 kΩ is selected for 2.1 µF, and this resistor dissipates 267 mW under mains voltage. [5]

TDK states that the internal discharge resistors in its own filters do not, as a rule, meet the requirements of all relevant standards on their own. [1] For the safety rules, see [how to connect an EMI filter](https://www.ferritnuve.com/en/blog/how-to-connect-and-test-an-emi-filter).

## What is the difference between a single-stage and a two-stage filter?

According to TDK, a multi-stage filter gives higher attenuation and a steeper attenuation curve. [1] According to Würth, a single-stage LC filter provides 40 dB of insertion loss per decade of frequency and a two-stage filter 80 dB. [5] In Würth's measurement on a flyback supply switching at 300 kHz, both filters gave almost the same attenuation at the switching frequency, and the two-stage filter was up to 30 dB better at higher frequencies. [5]

## Why is insertion loss measured in a 50 Ω system?

Insertion loss is the ratio of the voltages before and after the filter, and under CISPR 17 (EN 55017) it is measured with a generator and receiver impedance of 50 Ω. [1] According to TDK, the curves in data sheets are informative and serve to compare different filters. [1]

The impedances in a real application diverge from the assumed values. [1] A reflecting filter gets its effect from the largest possible impedance mismatch to the interference source and to the disturbed equipment, so that difference changes the result. A precise evaluation is only possible by measuring the interference voltage in the active application. [1]

## Why does a filter not transfer unchanged from one device to another?

Würth writes that, to avoid over- or under-dimensioning the filter, a reference measurement of the device without a filter is necessary in most cases. [5] The possible causes of deviation between calculation and measurement are also specific to the device: cable inductances, component tolerances, saturation of the common-mode choke, PCB parasitic inductance and direct coupling of nearby fields into the components. [5] To compare candidates, see [single-phase EMI filter selection](https://www.ferritnuve.com/en/blog/single-phase-emi-filter-selection).

## When asking Artek for a mains filter

State the following in your enquiry:

- Mains voltage, frequency and maximum continuous current.
- The permitted leakage current limit.
- The type of interference and the problem frequency range; the measurement without a filter, if available.
- The model code and a label photograph of the existing filter.
- Quantity.

The Artek catalog lists three mains filters; among them are “6 A EMI Filter” and “POWER FILTER”. The catalog does not state the internal circuit, component values, leakage current or insertion-loss curves of these parts; these must be confirmed from the part's own data during the enquiry. You can [browse the power and EMI filters in the catalog](https://www.ferritnuve.com/en/products?categories=PEM) or [send Artek your request](https://www.ferritnuve.com/en/contact) with these details.

## Frequently asked questions

### Does an EMI filter affect the 50 Hz mains current?

Largely not. A low-pass filter lets the usable frequency through largely unaffected. [1] In a common-mode choke the operating current sees only the leakage inductance and the ohmic resistance, which is generally low. [2]

### Are there EMI filters without Y capacitors?

Yes. Würth Elektronik notes that its ready-made line filters include variants without Y capacitors for applications in which no leakage current is permitted, such as medical technology. [5]

### Is a two-stage EMI filter always better?

Not at every frequency. In Würth's measurement both filters gave almost the same attenuation at the 300 kHz switching frequency; the difference appeared at higher frequencies. [5]

## Technical sources

- [1] [TDK Electronics: EMC filters, general technical information](https://www.tdk-electronics.tdk.com/download/528632/7f30b0110a521bb506ace36f0c56af5c/pdf-technical-information.pdf).
- [2] [TDK (EPCOS): Current-compensated ring core chokes, general information](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
- [3] [TDK (EPCOS): EMI suppression capacitors, general information and standards](https://www.tdk-electronics.tdk.com/download/187708/73cd72e2e0c87913fbca16a2c9b597bb/pdf-emigeneralstandard.pdf).
- [4] [Vishay: Safety capacitors, film, ceramic single disc and MLCC technologies (document 45023)](https://www.vishay.com/docs/45023/vishaysafetycapacitors.pdf).
- [5] [Würth Elektronik: ANP015, 1-phase line filter design](https://www.we-online.com/files/pdf1/anp015_en.pdf).
