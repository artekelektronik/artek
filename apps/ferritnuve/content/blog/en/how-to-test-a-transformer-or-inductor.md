# How to test a transformer or inductor: multimeter, LCR meter, turns ratio and insulation test

A transformer or inductor is tested, removed from the circuit and de-energised, by measuring its winding resistance, its inductance and Q, its turns ratio and its insulation. A multimeter shows an open winding but usually does not show a single shorted turn; that takes an LCR meter. The high-voltage insulation (hipot) test should be done only by qualified people with suitable equipment.

## Safety before measuring

The measurements in this guide are only for parts that have been removed from the circuit and are not connected to any source. Do not measure inside equipment that is running or connected to the mains.

- Unplug the equipment; for permanently wired equipment a licensed electrician should isolate the supply.
- If the circuit includes a capacitor, it must be discharged before any resistance reading. [1] Capacitors in power supplies can hold a dangerous voltage even after unplugging; leave this to qualified people.
- Separate the part from the circuit. Paths in parallel with a part left in circuit change the reading. [1]
- Have the datasheet, or a part of the same type known to be good, ready for comparison.

## How is winding resistance measured with a multimeter?

Set the multimeter to resistance (Ω) and connect the leads to the two ends of the same winding. On an open circuit the display shows OL. For low resistances the relative (REL) mode subtracts the test lead resistance, typically 0.2 to 0.5 Ω. Do not touch the metal part of the leads, because the body forms a parallel path. [1]

Compare the result with the DC resistance (DCR) in the datasheet, which is usually given as a maximum. [4]

- **OL on a winding:** The winding or its lead connection is open, or a thermal fuse in series with the winding has opened.
- **Higher than expected:** There may be a poor solder joint, thin wire or a partial break.
- **Lower than expected:** There may be the wrong wire, missing turns or a short between turns.
- **A value between two isolated windings:** There is an insulation fault or a common connection. In an autotransformer the windings are connected by design, so this rule does not apply.

An OL reading between windings does not prove that the insulation withstands high voltage. Calculating the expected resistance is covered in the [magnet wire selection guide](https://www.ferritnuve.com/en/blog/magnet-wire-selection). Because the resistance of copper changes with temperature, note the temperature of the measurement.

## How are inductance and Q measured with an LCR meter?

An LCR meter measures inductance and Q with a small AC signal. One instrument maker's example settings for a transformer are: parameters Ls, Q and Rdc, a measurement frequency no higher than the self-resonant frequency, DC bias off and a signal no higher than the rated current. All windings other than the one being measured are left open. [2]

The measurement frequency should be the same as the test frequency in the datasheet. Q falls to zero at the self-resonant frequency; [4] a reading in that region does not show the usable inductance of the winding.

The expected inductance is calculated from L = AL × N². [5] **Example (hypothetical values):** With an AL value of 2000 nH and 40 turns, L = 2000 × 40² = 3,200,000 nH, so 3.2 mH is expected. The measured value should fall within the AL tolerance. If the reading is far too low, turns may be missing, the core may be wrong or cracked, the core halves may not be fully closed or the air gap may be too large. If it is far too high, there may be too many turns, a different core or a missing air gap.

## How is a short between turns found?

In a winding with hundreds of turns, one shorted turn changes the total resistance very little. In 200 turns, for example, one turn accounts for only 0.5 percent; the difference can disappear within measurement error and the effect of temperature.

A shorted turn does, however, behave like a small shorted secondary. When the secondary is shorted, leakage inductance remains on the primary; [2] in a faulty winding the inductance and Q therefore fall markedly. The most reliable method is to measure a good part with the same settings and compare the results.

In the surge test used in production, a high-voltage pulse is applied to the winding and the decay time is compared with that of a good sample; a shorted turn dissipates part of the energy, so the decay is shorter. [7] This test, too, is done only with suitable equipment and by qualified people.

## How are turns ratio and leakage inductance measured?

For a part removed from the circuit, the safest way is to calculate the turns ratio from inductance. The primary and secondary inductances are measured separately, and the ratio is the square root of the ratio of the inductances. This method reduces the effect of losses and gives a result close to the physical turns ratio. [6] Because of magnetic leakage the result is still approximate. [2]

**Example (hypothetical values):** If the primary measures 3.2 mH and the secondary 0.032 mH, the ratio is √(3.2 / 0.032) = √100 = 10, that is 10:1.

Transformer testers instead apply a low voltage to one winding, read the voltage induced in the other and also determine the phase. One manufacturer's voltage range for this test is 1 mV to 5 V. [6] Do not apply mains voltage to a winding to find the turns ratio: in an unknown transformer a dangerously high voltage can appear on the other winding.

Leakage inductance is found by shorting the secondary terminals and measuring the inductance of the primary with the LCR meter. The capacitance between two windings is measured by connecting the LCR meter's terminals to the separate windings. [2] Interpreting the results is covered in the [leakage inductance guide](https://www.ferritnuve.com/en/blog/transformer-leakage-inductance).

## What is the insulation (hipot) test and who should do it?

The hipot test verifies that insulation withstands a specified voltage without breaking down. A high voltage is applied between two isolated points, for example between primary and secondary, and the leakage current is measured. A current above the specified limit, an uncontrolled rise or arcing is a failure. [3]

The test involves hazardous voltage; it should be done only by trained, qualified people, with equipment built for the purpose and following the manufacturer's instructions. If the voltage or duration is excessive, sound insulation can also be damaged. [3] An insulation resistance (megger) measurement also uses high voltage, so the same rule applies.

The test voltage is set by the safety standard that applies to the equipment. A frequently quoted rule of thumb is twice the working voltage plus 1000 V: for 220 V, 2 × 220 + 1000 = 1440 V. The duration is usually 60 seconds. [3] The rule does not replace the standard; see [what is an isolation transformer](https://www.ferritnuve.com/en/blog/what-is-an-isolation-transformer).

## Custom transformer and coil production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008; SMPS transformers, 50/60 Hz laminated power transformers, isolation and current transformers, common-mode chokes and toroidal, rod-core and air-core coils are produced to your specification from 1 W to 10 kVA. A quote is given within 2 days at the latest; series production starts after a paid sample is approved. So that our technical team can assess your enquiry, please also state your acceptance criteria:

- Inductance of every winding, its tolerance and the measurement frequency.
- Maximum permitted DC resistance.
- Turns ratio, its tolerance and phase (dot) markings.
- Leakage inductance limit, if any.
- The applicable safety standard and the required insulation test voltage and duration.
- Sample quantity and the expected series quantity.

If you need a replacement for a faulty part, add the label data, dimensions and connection diagram. To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### How do you test a transformer with a multimeter?

Remove the transformer from the circuit, set the multimeter to resistance and measure each winding separately. OL on a winding suggests a break, and a resistance reading between two isolated windings suggests an insulation problem. A multimeter does not reliably show a short between turns or the ability to withstand high voltage.

### How can you tell that a transformer is sound?

No single measurement is enough. The winding resistances, inductance, Q and turns ratio should agree with the datasheet or a good sample, and the insulation test should be carried out by qualified people and passed. A part with burn marks, melted tape or a cracked core should not be used.

### How is a shorted turn detected?

The clearest sign is an inductance and Q far lower than those of a good part of the same type. The winding resistance may look almost normal. The measurement should be made with the other windings open and at the same frequency on both parts.

### At what voltage is a hipot test done?

The voltage is set by the safety standard the product must meet and by the type of insulation; there is no single general value. Twice the working voltage plus 1000 V is only a rule of thumb. Because the test involves hazardous voltage, it should be done by qualified people with suitable equipment.

## Technical sources

- [1] [Fluke: How to measure resistance with a digital multimeter](https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-measure-resistance).
- [2] [Hioki: Measuring transformers with an LCR meter](https://www.hioki.com/global/learning/usage/lcr-meters_8.html).
- [3] [Coilcraft: Hipot testing of magnetic components (document 1226)](https://www.coilcraft.com/getmedia/0a2a7ef0-3fd8-4823-a32e-92df227208b9/Doc1226_Hipot_Testing.pdf).
- [4] [Vishay: Inductors and magnetics definitions (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [5] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [6] [Voltech: Turns ratio and the types of test available](https://www.voltech.com/resources/technical-articles/turns-ratio/).
- [7] [Voltech: Detecting shorted windings](https://www.voltech.com/resources/technical-articles/detecting-shorted-windings/).
