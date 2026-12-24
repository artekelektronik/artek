# What is a transformer and how does it work? Turns ratio, magnetizing current and losses

A transformer is a device with two or more windings on a shared magnetic core that transfers alternating-current energy from one winding to another through magnetic flux. It steps voltage up or down in the ratio of the turns; current changes in the inverse ratio, and in the ideal case the power stays the same. It does not work on a steady DC voltage, because the flux has to keep changing for a voltage to appear in the secondary.

## How does a transformer work? Faraday's and Ampere's laws

The purpose of a true transformer is not to store energy but to transfer it instantaneously from input to output; the windings are often insulated to provide high-voltage isolation between the two as well. [1] Two laws explain the transfer.

**Faraday's law** ties voltage to flux: the rate of change of flux through a winding equals the volts per turn applied to it. If 2.5 V per turn is applied to winding A, the flux changes by 2.5 webers per second, and a winding B linked to all of that flux has 2.5 V per turn induced in it. [1] Because both windings share the same flux, the volts per turn are the same in both; the number of turns sets the total voltage.

**Ampere's law** ties the magnetic field to current: the total magnetic field around a closed path equals the total ampere-turns (N × I) enclosed by that path. [1]

Two practical consequences follow. Flux cannot change instantaneously; every change takes time. And even the smallest DC voltage applied to a winding will ultimately saturate the core, unless it is offset by the voltage drop in the winding resistance. [1] That is why transformers are driven with alternating or pulsed voltage.

## Turns ratio: how do voltage and current change?

The turns ratio is the number of secondary turns divided by the number of primary turns. In an ideal transformer the voltage ratio is directly related to the turns ratio and the current ratio inversely; a step-up transformer raises voltage and lowers current, a step-down transformer does the opposite. [3] For example, a 100-turn primary and a 200-turn secondary step a 100 V input up to 200 V. [2]

**Worked example (hypothetical values):** To get 12 V from a 230 V input, the turns ratio must be 12 / 230 ≈ 1 / 19.2. With 960 primary turns, the secondary needs 960 × 12 / 230 ≈ 50 turns. When the secondary delivers 2 A the power is 12 × 2 = 24 VA, and the primary ideally draws 24 / 230 ≈ 0.10 A.

In a real transformer the voltage ratio can differ from the physical turns ratio. The causes are the leakage inductance and resistance of the windings, interwinding capacitance, magnetizing inductance and core loss. [3] The difference between the no-load and full-load secondary voltage is called regulation; it is covered in the [laminated mains transformer guide](https://www.ferritnuve.com/en/blog/laminated-mains-transformer).

## What are magnetizing current and leakage inductance?

A practical transformer stores some energy in its magnetizing inductance and leakage inductances. These are normally considered undesirable parasitics, and minimizing them is one of the important goals of the design. [1]

- **Magnetizing current:** The current that sets up the flux in the core; it flows in the primary even with the secondary open. In a ferrite-core transformer its exact value is hard to determine, because it varies with the core material, the temperature and the flatness of the mating surfaces of the core halves. [1]
- **Leakage inductance:** Leakage flux that links only one winding does not contribute to the voltage transformation and appears as that winding's [leakage inductance](https://www.ferritnuve.com/en/sozluk#leakage-inductance). It is determined by shorting the secondary and measuring the inductance of the primary. [2] In switch-mode power supplies it delays the transfer of current between switches and rectifiers and causes voltage spikes. [4] See the [transformer leakage inductance guide](https://www.ferritnuve.com/en/blog/transformer-leakage-inductance) for details.

## Why do some transformers use steel and others ferrite?

The operating frequency is the first thing that decides the core material. At low frequencies the most important limit is usually saturation of the core; at switching frequencies of 100 kHz and above, core loss limits the transformer. [5]

Metal-alloy cores saturate at a higher flux density than ferrite, but their resistivity is low. To limit eddy currents they are built from thin layers insulated from each other, and the tape-wound types are used primarily at 50, 60 and 400 Hz. [5] The insulating surface of a lamination is commonly an oxide finish; in some grades the grains are oriented to reduce loss. [6]

Ferrite has a low saturation flux density of about 0.3 T, but at high frequency its loss is considerably lower than that of tape-wound metal-alloy cores. [5] This is why mains transformers have steel cores and SMPS transformers have ferrite cores; see [what is an SMPS](https://www.ferritnuve.com/en/blog/what-is-an-smps).

## Transformer losses and heating

Power turns into heat in two places in a transformer: the core and the windings.

- **Core loss:** Caused by the alternating magnetic field in the core; it depends on frequency and total flux swing and is made up of hysteresis, eddy-current and residual losses. [6]
- **Eddy current:** The core behaves like a single-turn secondary linked to all the windings. A voltage equal to the volts per turn is induced around its periphery, and the resulting current produces I²R loss in the resistance of the core. [5]
- **Copper loss:** The square of the current multiplied by the resistance of the wire (I²R). [6]

At switching frequencies where the core is loss-limited, total loss is at its lowest when core loss is approximately equal to, or a little less than, winding loss. Temperature rise is the power loss multiplied by the thermal resistance. [4] For example, 2 W of loss and a thermal resistance of 20 °C/W give a rise of 2 × 20 = 40 °C. More in the [hysteresis, core loss and copper loss](https://www.ferritnuve.com/en/blog/hysteresis-core-loss-and-copper-loss) and [why transformers get hot](https://www.ferritnuve.com/en/blog/why-transformers-get-hot) guides.

## Types of transformer

- **Mains transformer:** Works at 50/60 Hz with an electrical-steel core; for the ring-core type see [what is a toroidal transformer](https://www.ferritnuve.com/en/blog/what-is-a-toroidal-transformer).
- **SMPS transformer:** Works at the switching frequency with a ferrite core; see [ferrite transformer turns calculation](https://www.ferritnuve.com/en/blog/ferrite-transformer-turns-calculation).
- **Isolation transformer:** Its main job is to separate input and output galvanically; see [what is an isolation transformer](https://www.ferritnuve.com/en/blog/what-is-an-isolation-transformer).
- **Current transformer:** Scales a current down for measurement; see [what is a current transformer](https://www.ferritnuve.com/en/blog/what-is-a-current-transformer).
- **Flyback transformer:** Actually an inductor with multiple windings; it stores energy during one part of the switching period and delivers it to the output in a later interval. [1] See [flyback transformer core and air gap](https://www.ferritnuve.com/en/blog/flyback-transformer-core-and-air-gap).

## Custom transformer production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008. SMPS and high-frequency ferrite transformers, 50/60 Hz laminated and toroidal transformers, isolation transformers and current transformers are produced to your specification; the power range is 1 W to 10 kVA. A quote is given within 2 days at the latest and there is no minimum quantity; series production starts after a paid sample is approved. So that our technical team can assess your enquiry, please state:

- Input voltage and frequency (mains or switched).
- Voltage and current of every output; total power.
- Insulation requirement: working voltage, required test voltage, applicable standard.
- Ambient temperature, cooling conditions and duty (continuous or intermittent).
- Size and mounting limits, termination style.
- Sample quantity and the expected series quantity.

To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Does a transformer work on direct current?

No. The flux has to change for a voltage to be induced in the secondary; a steady DC voltage drives the core towards saturation instead, after which only the winding and source resistance limit the current. In power supplies fed from DC, the voltage is first switched into pulses and the transformer works on that changing voltage.

### Does a transformer increase power?

No. A transformer that steps voltage up steps current down in the same ratio, so in the ideal case input and output power are equal. In a real transformer the output power is slightly lower than the input power because of core and winding losses.

### What do primary and secondary winding mean?

The primary is the input winding, where energy is supplied; the secondary is the output winding, where the load is connected. A transformer can have more than one secondary, and the voltage of each is set by its own number of turns.

### How is the turns ratio of a transformer measured?

With the transformer de-energized and disconnected from the circuit, a tester applies a known low voltage to one winding and measures the voltage induced in another. That ratio includes the effect of the losses. Measuring the inductance of each winding separately and taking the square root of their ratio gives a result closer to the physical turns ratio.

## Technical sources

- [1] [Texas Instruments: Magnetics design for switching power supplies, Section 1 (SLUP123)](https://www.ti.com/lit/ml/slup123/slup123.pdf).
- [2] [Hioki: Electric transformers and their measurement with an LCR meter](https://www.hioki.com/global/learning/usage/lcr-meters_8.html).
- [3] [Voltech: Turns ratio and the types of test available](https://www.voltech.com/resources/technical-articles/turns-ratio/).
- [4] [Texas Instruments: Power transformer design (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [5] [Texas Instruments: Magnetic core characteristics (SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [6] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
