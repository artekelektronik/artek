# What is a gate drive transformer? Volt-seconds, turns calculation, leakage inductance and isolation

A gate drive transformer is a small high-frequency ferrite transformer that passes the pulse switching a MOSFET or IGBT gate on and off, while isolating the control circuit from the floating power switch. Its average power is low, but it has to deliver the high peak currents that carry the gate charge. Its size is set not by power but by the volt-second product it can support without saturating the core.

## What does a gate drive transformer do?

The source of a high-side MOSFET is not tied to ground; it rises to the input voltage when the switch turns on. Keeping the gate on therefore needs a drive voltage that floats with the source. [2] The gate drive transformer transfers the ground-referenced pulse across that potential difference. [1] Pulse transformer is the more general name for the same part, and it is the name Infineon uses when it describes this circuit. [3]

It differs from a power transformer in its priorities. According to TI, the turns ratio is usually 1:1 and the temperature rise from losses is usually negligible, while low leakage inductance is imperative to avoid time delays. The core is a high-permeability ferrite, chosen to keep the magnetizing current down, in shapes such as toroid, RM or P. [1]

## Gate drive transformer or isolated gate driver IC?

Both are in use, and the operating conditions decide:

- **Floating supply:** The transformer carries the energy that drives the gate along with the pulse, so it needs no separate isolated DC-DC supply. An isolated IC needs a bootstrap circuit or an isolated supply on the floating side. [3]
- **Duty cycle and frequency:** Infineon puts pulse transformers in a general range of 40 kHz to 1 MHz and at a maximum duty cycle of 50% when the same voltage is used for turn-on and turn-off. An isolated IC covers 0–100% and has no minimum frequency. [3]
- **dv/dt immunity:** Because of the interwinding capacitance, Infineon limits the transformer solution to about 50 V/ns and states that isolated ICs can exceed 150 V/ns. [3]
- **Delay:** The sources disagree here. TI and Coilcraft count the short delay of the transformer as an advantage; [1][2] Infineon gives at least 35 ns for the transformer solution and rates that as equivalent to its own isolated IC. [3] Decide with the figures of the actual parts.

In short, a transformer is a strong option in half and full bridges running near 50% duty and across high potential differences. An isolated IC is the better fit for a very wide duty range, very fast dv/dt or a very low profile.

## DC blocking capacitor, reset and duty cycle limits

The average voltage across a winding has to be zero; even a small DC component makes the flux walk and eventually saturates the core. [1] A single-ended gate drive transformer circuit therefore has a capacitor in series with the primary. A voltage of VC = D × VDRV builds up on it and resets the core in every cycle. [1]

The price is a gate voltage that changes with duty cycle. For a 1:1 ratio and a 12 V drive:

- D = 0.3: VC = 3.6 V; the gate sees +8.4 V when on and −3.6 V when off.
- D = 0.7: VC = 8.4 V; the gate sees only +3.6 V when on and −8.4 V when off.

For wide duty cycles, a second capacitor and a diode on the secondary side restore the original pulse amplitude (DC restore). When the duty cycle changes suddenly, the capacitor can resonate with the magnetizing inductance; TI finds a low-value series resistor sufficient in most cases. [1]

## Gate drive transformer design: volt-seconds and turns

The number of primary turns follows from: [1]

**N = V × t / (ΔB × Ae)**

- V: voltage across the primary (V), t: pulse duration (s)
- ΔB: peak-to-peak change in flux density (T)
- Ae: [effective cross-section](https://www.ferritnuve.com/en/sozluk#effective-magnetic-cross-section-ae) of the core (m²)

The worst case is D = 0.5 in a capacitor-coupled single-ended circuit, and the maximum duty cycle in a double-ended drive. To cover transients, TI recommends a three-to-one margin between saturation and peak flux density. [1]

**Example (hypothetical design):** 12 V drive, 100 kHz (T = 10 µs), Ae = 20 mm². The material figure is the 390 mT that TDK gives for N87 at 100 °C. [6] One third of it is a 130 mT peak, which means ΔB = 260 mT with bidirectional magnetization.

- Single-ended, capacitor-coupled, D = 0.5: the winding sees 6 V × 5 µs = 30 V·µs. N = 30 × 10⁻⁶ / (0.26 × 20 × 10⁻⁶) ≈ 5.8, so at least 6 turns.
- Double-ended, at most 5 µs in each direction: 12 V × 5 µs = 60 V·µs. N ≈ 11.5, so at least 12 turns.

At 50 kHz the volt-seconds and the required turns double. The same method applied to a power transformer is in the [ferrite transformer turns calculation guide](https://www.ferritnuve.com/en/blog/ferrite-transformer-turns-calculation), and the reason for the margin is in the [core saturation guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

## Why check the magnetizing current separately?

The saturation calculation gives the minimum number of turns but does not limit the magnetizing current. That current adds to the gate current and can reverse the current at the driver output, so the driver must handle current in both directions. [1][3]

If AL = 1500 nH is assumed for the 12-turn example, Lm = 12² × 1500 nH = 216 µH and the peak-to-peak magnetizing current is 60 V·µs / 216 µH ≈ 0.28 A. With 24 turns, Lm = 864 µH and the current is about 0.07 A. The winding window, wire resistance and leakage inductance limit how far the turns can be increased.

## How does leakage inductance affect rise time?

[Leakage inductance](https://www.ferritnuve.com/en/sozluk#leakage-inductance) sits in series with the gate current path and limits how fast the current can rise. In Infineon's example, 12 V and 470 nH give a di/dt of about 25.5 mA/ns, and charging a gate-source charge of 10 nC takes about 28 ns. Leakage inductance can also cause ringing and spurious turn-on. [3]

The gate drive transformer winding arrangement decides the leakage. TI recommends bifilar or trifilar windings on a toroid, and a single layer for each winding on a pot core. [1] Bringing windings closer together has to be weighed against the insulation requirement.

## Creepage and hipot: how should isolation be specified?

The isolation rating should be selected for worst-case conditions. [2] Writing “3 kV isolation” is not enough: state the test voltage, its duration, creepage, clearance and the insulation class separately. Two manufacturer examples:

- **Vishay MGDT:** 3750 VAC for 1 minute from drive to gate and 2500 VAC between the two gate windings; at least 8 mm creepage and clearance from drive to gates. [4]
- **TDK InsuGate:** creepage of at least 9 mm, clearance of at least 8.14 mm, a 3 kV RMS high-voltage test and triple-insulated wire. [5]

These figures belong to those manufacturers' parts. Hipot is a withstand test, not a continuous working voltage: for the same TDK series the working voltage for reinforced insulation is 300 V AC. [5]

## Custom gate drive transformer enquiries at Artek

A gate drive transformer is a high-frequency ferrite transformer. Artek Elektronik has been active since 1987 and has produced high-frequency ferrite transformers to order since 2008; our technical team assesses gate drive transformer enquiries within that scope. A quote is given within 2 days at the latest; series production starts after a paid sample is approved, and there is no minimum quantity. Please state in your enquiry:

- Drive voltage, switching frequency, maximum duty cycle and drive type (single-ended or double-ended).
- Number of outputs, turns ratio and required volt-seconds.
- MOSFET or IGBT part number, total gate charge and peak gate current.
- Maximum leakage inductance, minimum magnetizing inductance and any limit on interwinding capacitance.
- Working voltage, insulation class, hipot, creepage and clearance.
- Package, pinout, maximum dimensions, ambient temperature, sample and series quantities.

To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide) and the [custom production page](https://www.ferritnuve.com/en/ozel-uretim), or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Is a gate drive transformer the same as a pulse transformer?

A gate drive transformer is a pulse transformer used to drive a gate, and semiconductor makers' documents use both names for the same part. If an enquiry only says “pulse transformer”, add the application, the volt-second product and the turns ratio.

### Can a gate drive transformer work above 50% duty cycle?

In a capacitor-coupled single-ended circuit it can, but the on-state gate voltage falls as the duty cycle grows, so a DC restore circuit is needed on the secondary side. In a double-ended drive that uses the same voltage for turn-on and turn-off, the limit is 50%.

### When is an off-the-shelf gate drive transformer enough?

A standard part is enough when its volt-second rating equals or exceeds the highest value in the application and its turns ratio, leakage inductance, isolation and package also fit. If the number of outputs, the ratio, the insulation distances or the pinout do not match, custom production is worth assessing.

## Technical sources

- [1] [Texas Instruments: Fundamentals of MOSFET and IGBT gate driver circuits (SLUA618A)](https://www.ti.com/lit/ml/slua618a/slua618a.pdf).
- [2] [Coilcraft: Getting started with transformers for switchmode power supplies, gate drivers and industrial applications](https://www.coilcraft.com/getmedia/dfcc40da-a2b8-453a-ac59-bb412782daa8/Coilcraft_PowerTransformers_eBook.pdf).
- [3] [Infineon: EiceDRIVER isolated gate driving solutions, application note](https://www.infineon.com/assets/row/public/documents/24/42/infineon-gatedriveric-eicedriver-isolated-gate-driving-solutions-applicationnotes-en.pdf).
- [4] [Vishay: MGDT miniaturized gate drive transformers](https://www.vishay.com/docs/48292/_mgdt_vmn_pt0524_1801.pdf).
- [5] [TDK: B78541A InsuGate series SMT gate-drive transformers](https://www.tdk-electronics.tdk.com/inf/85/ds/b78541a-ui7.pdf).
- [6] [TDK: SIFERRIT N87 material data](https://www.tdk-electronics.tdk.com/download/528882/990c299b916e9f3eaf7c5d2bd6e3d0ea/pdf-n87.pdf).
