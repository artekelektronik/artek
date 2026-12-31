# How a common-mode choke is wound: sectional vs bifilar winding and leakage inductance

Common-mode choke winding describes how two windings with equal turns are placed on the same core: in bifilar winding the two wires are wound side by side, together; in sectional winding each winding occupies its own region of the core with a gap between them. The winding style sets the coupling between the windings, and with it the leakage inductance and the interwinding capacitance. Bifilar winding is chosen for symmetry on data lines, sectional winding mostly for differential-mode suppression in mains and power filters.

## What is the difference between bifilar and sectional winding?

Würth Elektronik separates the two styles as follows. In bifilar winding two or more wires are wound together closely in parallel on the core; coupling is excellent, the inductance for common-mode currents is high, and the part is compact and easy to manufacture. The same proximity cancels the inductance for differential-mode currents and increases interwinding capacitance, which can degrade performance at very high frequencies. In sectional winding the windings sit in physically distinct areas of the core with spacing between them; interwinding capacitance falls, high-frequency performance improves, the reduced coupling leaves some differential-mode inductance, and heat dissipation improves. In return the common-mode inductance is lower than with bifilar winding and the choke is often larger. [1]

TDK offers the same ring-core double choke in both styles. The bifilar version suppresses asymmetrical interference coupled onto the lines while data signals up to some MHz pass unaffected; the sector-wound version also suppresses symmetrical interference through its stray inductance and trims the high-frequency portions of the data signal. [3] According to TDK's data-line choke guide, bifilar windings are more favourable than other winding designs for producing chokes with excellent symmetry; the result is a very low stray inductance, of the order of one thousandth of the rated inductance, which is desirable for the lowest possible attenuation of the differential-mode data signal. [2] Which noise is which mode is explained in the [common-mode vs differential-mode noise guide](https://www.ferritnuve.com/en/blog/common-mode-vs-differential-mode-noise).

## Where does leakage inductance come from, and how does the winding change it?

According to Coilcraft's filter design guide, for a differential current the net magnetic flux coupled between the two inductors is zero; any inductance encountered by the differential signal is the result of imperfect coupling. The windings then perform as independent components, and it is their leakage inductances that attenuate the differential signal, while the mutual inductance attenuates the common signal. [8] Coilcraft's analysis document adds that leakage inductance acts as an inductance in series with each winding and that all multiple-winding chokes display it. It is undesirable in a transformer, but in a low-pass filter it adds to the attenuation, and in line-frequency common-mode chokes the uncoupled leakage inductance aids the suppression of high-frequency differential noise. [6]

Würth measures this with the coupling factor: K = M / √(L1 · L2), with typical values between 0.80 and 0.95. A high K means strong coupling and minimal stray inductance; it maximises the common-mode impedance but lowers differential-mode attenuation. A lower K raises the stray inductance and improves differential-mode suppression; that [leakage inductance](https://www.ferritnuve.com/en/sozluk#leakage-inductance) can be used as a differential-mode filter together with an X capacitor. The balance can only be adjusted with sectional winding; in bifilar winding K is inherently high, so differential-mode noise needs additional components such as ferrite beads. [1]

The numbers show the gap. In TDK's data-line choke with 0.025 mH rated inductance, the stray inductance is 60 nH in the bifilar version and 1400 nH in the sector-wound version; in the 0.051 mH type it is 70 nH against 2100 nH. [3] On the mains side, TDK's sector-wound B82720S chokes give a stray inductance of roughly 0.7 percent of the rated value, 130 µH on the 22 mH type. [4] According to TDK's general information, the operating current in a current-compensated ring-core choke sees only this stray inductance and the generally low ohmic resistance. [5] The transformer counterpart is covered in the [leakage inductance guide](https://www.ferritnuve.com/en/blog/transformer-leakage-inductance).

## How are leakage inductance and coupling measured?

Würth's method is this: first the two windings are connected in parallel and the total inductance L0 is measured; then the secondary winding is short-circuited and the impedance of the primary is measured. The coupled inductance appears short-circuited from the primary's point of view, and what remains is LS, the sum of the leakage inductances of both windings. The measurement should be taken in a frequency region where the phase angle is above 80°, so that inductance dominates. In the example part L0 was 18.91 µH and LS 2.01 µH, giving a coupling factor K = (L0 − LS) / L0 = 0.89. The winding capacitance is calculated from the resonant frequency of the differential-mode impedance; in the example a resonance at 241.77 MHz gave 1.26 pF. [1]

Datasheets follow the same logic. In Coilcraft's CMT series the leakage inductance is measured from pin 1 to pin 4 with pins 2 and 3 shorted, and the inductance is given for each winding at 15.75 kHz. [7] TDK measures stray inductance at 5 mA [3] and records the impedance curve with the windings in parallel. [4] When choosing the core for the choke you measure, the [common-mode choke selection guide](https://www.ferritnuve.com/en/blog/common-mode-choke-selection) helps.

## Single-layer, multilayer and progressive winding: what does winding capacitance decide?

Coilcraft examines three ways of laying down each individual winding. In a single-layer winding the start and finish are as far apart as possible and the distributed capacitance is the lowest. A multilayer winding has capacitance between the layers and between the start and finish leads, which end up close together; its capacitance is the greatest and its high-frequency attenuation the lowest. A progressive, or banked, winding advances a few turns, backs up a couple of turns and repeats; it holds as many turns as a multilayer winding while its capacitance lies between the single-layer and multilayer values. [6]

Measurements confirm this: progressively wound chokes show the same self-resonant frequency as their single-layer equivalents, while double-layer versions resonate lower and give less attenuation at high frequencies. Raising the leakage inductance from 6.6 µH to 30.6 µH produced no apparent trend in common-mode attenuation. Coilcraft's conclusion is explicit: the winding pattern of the individual windings is far more significant than the relationship between the two windings, and specifying a single layer may bring unnecessary cost and size penalties. [6] The limits of single-layer winding on a toroid are described in the [toroidal inductor winding guide](https://www.ferritnuve.com/en/blog/toroidal-inductor-winding).

## Winding balance and the core: what does unbalanced current do?

According to Magnetics, a ferrite toroid has no air gap and a uniform cross-section, and very high permeability materials in toroid and E-core form are the recommended choice for common-mode chokes. [9] What protects these cores from saturation is winding balance: according to TDK, the vector sum of all currents flowing through the choke must be zero. If even a small percentage of the rated current returns along another path, for example through the ground connection, the choke is no longer compensated, the core is partially saturated and the inductance drops; TDK's curve shows a 2 percent current difference already as a partially uncompensated state. [5] The kinds of choke are covered in the [choke guide](https://www.ferritnuve.com/en/blog/what-is-a-choke); the glossary definition is under [common-mode choke](https://www.ferritnuve.com/en/sozluk#common-mode-choke).

## Asking Artek about common-mode choke winding

The Artek catalog holds the ferrite toroids used as cores for these chokes (for example T 25 / 15 / 10 - CF199, T 36 / 23 / 15 - CF199 and T 63 / 38 / 25 - CF199) and UU ferrite cores (for example UU 10.5, UU 16 and UU 25 / 19 / 7.5). Wound chokes are made to order: [choke manufacturing](https://www.ferritnuve.com/en/ozel-uretim/sok-bobini-imalati). In your enquiry, share:

- The preferred winding style (bifilar or sectional) or the target leakage inductance.
- Line current, line voltage and the number of lines.
- Common-mode inductance per winding and the frequency band to be suppressed.
- Insulation requirement between windings, size limit and quantity.

You can [browse the ferrite toroid cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit&productTypes=TOROID) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) with your details.

## Frequently asked questions

### Does a bifilar-wound common-mode choke suppress differential-mode noise?

Very little. Because the two wires are wound side by side, coupling is very high and the inductance for differential-mode current falls almost to zero; the leakage inductance stays around one thousandth of the rated value. Differential-mode noise needs sectional winding or additional parts such as ferrite beads and X capacitors.

### How is the leakage inductance of a common-mode choke measured?

One winding is short-circuited and the inductance of the other is measured with an LCR meter. The coupled inductance appears as a short circuit, and what remains is the sum of the leakage inductances of both windings. Datasheets follow the same route, for example by shorting the terminals of one winding and measuring between the terminals of the other.

### What fraction of the rated inductance is the leakage inductance of a sectional winding?

In mains-type ring-core chokes it is of the order of 1 percent of the rated inductance; manufacturer datasheets show values between 0.4 and 1.2 percent. In data-line chokes the gap is wider: with the same core and inductance, the leakage inductance of the sector-wound version can be more than twenty times that of the bifilar version.

## Technical sources

- [1] [Würth Elektronik: ANP146, theoretical insights and practical applications of the WE-CMDC common mode chokes](https://www.we-online.com/components/media/o868432v410%20ANP146a_WE-CMDC_EN.pdf).
- [2] [TDK Electronics: Data and signal line chokes, selection guide and general information](https://www.tdk-electronics.tdk.com/download/531396/f1e00a439b40479ddb1c362ce041c8fe/pdf-general.pdf).
- [3] [TDK Electronics: B82790C0/S0 ring core common-mode chokes, bifilar and sector winding](https://www.tdk-electronics.tdk.com/inf/30/db/ind_2008/b82790c0_s0.pdf).
- [4] [TDK Electronics: B82720S current-compensated SMD ring core double chokes](https://www.tdk-electronics.tdk.com/inf/30/db/ind_2008/b82720s.pdf).
- [5] [TDK Electronics: Power line chokes, current-compensated ring core chokes, general information](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
- [6] [Coilcraft: Common mode filter inductor analysis (document 200)](https://www.coilcraft.com/getmedia/2d8d9a4d-3057-46de-bd23-450985f43253/doc200_CMFiltAnalysis.pdf).
- [7] [Coilcraft: CMT series common mode line chokes datasheet](https://www.coilcraft.com/getmedia/76bae3db-61c6-46b3-a704-e0609219dd4f/cmt.pdf).
- [8] [Coilcraft: Common mode filter design guide (document 191)](https://www.coilcraft.com/getmedia/9c231e30-04a2-4463-b679-c38b99b2669e/doc191_cmfiltdesign.pdf).
- [9] [Magnetics: Ferrite cores catalog 2021, toroids and application table](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/Ferrite%20Literature/Magnetics-2021-Ferrite-Catalog.pdf?ext=.pdf).
