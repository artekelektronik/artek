# What is a PFC inductor? Inductance, peak current and core selection for a boost PFC stage

A PFC inductor, also called a PFC choke or boost inductor, is the power inductor between the rectifier and the switch of an active power factor correction stage; it lets the converter shape the mains current to follow the mains voltage. Its inductance and peak current are calculated at the lowest input voltage and full load, where the current is highest. The core is usually a powder core or a gapped ferrite, and the choice depends on the conduction mode, the ripple current and the losses.

## What is PFC, and what does active PFC do?

Power factor is the ratio of real power (W) to apparent power (VA). In a switched-mode supply without PFC, the capacitor after the rectifier recharges only near the voltage peaks, so current is drawn in short, high pulses. PFC makes the input current resemble the mains voltage and so reduces harmonics. onsemi notes that IEC 61000-3-2 limits input current harmonics up to the 39th. [2]

- **Passive PFC:** a single inductor in the same position spreads the current pulse; its iron core and copper winding make it large and heavy. [2]
- **Active PFC:** a switching converter, most often a boost converter, is placed between the rectifier and the storage capacitor. [2]

For the overall structure of the supply, see the [SMPS guide](https://www.ferritnuve.com/en/blog/what-is-an-smps).

## How does the inductor work in a boost PFC stage?

While the switch is on, the input voltage is applied across the inductor and the current rises with a slope of Vin/L. When the switch turns off, the current flows through the diode to the output and falls with a slope of (Vout − Vin)/L. [3] The mains peak can reach about 375 V, so the DC bus is set to 380 V or more. Having the inductor at the input keeps the input current continuous, which makes it easier to filter. [1]

## What do CCM, CrCM and DCM ask of the inductor?

The conduction mode depends on whether the inductor current returns to zero:

- **CCM (continuous conduction mode):** the full-load ripple is typically designed to be 20-40% of the average input current. Peak current is lower, but more inductance is needed than in CrCM; CCM is preferred at high power. [1]
- **CrCM (critical conduction mode, also CrM or boundary mode):** the current returns to zero every cycle and its peak is twice the average. The inductor needs low high-frequency core and winding loss and a stable inductance. [1] onsemi prefers this mode for medium power, below 350 W. [3]
- **DCM (discontinuous conduction mode):** the highest peak current of the three. [1]

A higher inductance in CCM does not always mean a larger part: size depends on the RMS current as well as the inductance. [2]

## How do you calculate PFC inductor value and peak current?

Infineon's CCM boost PFC design guide gives these equations: [1]

**L = (1 / r) × (Vac² / Po) × (1 − √2 × Vac / Vo) × (1 / f)**

**Ipeak = (√2 × Po / Vac) × (1 + r / 2)**

- Vac: minimum input voltage, RMS
- Po: output power; Vo: DC bus voltage
- f: switching frequency
- r: peak-to-peak ripple as a fraction of the input current at the line peak

**Example (hypothetical values):** Vac = 90 V, Po = 600 W, Vo = 390 V, f = 100 kHz, r = 0.30.

- L = (1 / 0.30) × (90² / 600) × (1 − 127.3 / 390) × 10 µs ≈ 303 µH.
- Average current at the line peak = √2 × 600 / 90 ≈ 9.43 A; ripple ≈ 2.83 A.
- Ipeak = 9.43 × 1.15 ≈ 10.8 A.
- RMS current ≈ 600 / 90 ≈ 6.7 A.

These equations leave out efficiency. At 95% efficiency the input power is higher and the peak current becomes about 11.4 A. The [saturation current](https://www.ferritnuve.com/en/sozluk#saturation-current) of the inductor must be above the calculated peak. [1]

If CrCM were used for the same power, onsemi's equation Ipeak = 2√2 × Po / (η × Vac) would give about 18.9 A with no losses. [2] The frequency is not fixed in CrCM: the inductance is chosen from the minimum permitted switching frequency, and the calculation is repeated at high line. [2]

## PFC inductor core selection: gapped ferrite or powder core?

A power inductor stores its energy in an air gap. In a gapped ferrite the gap is in one place; in a powder core it is distributed through the material. [4]

- **Gapped ferrite:** its high resistivity keeps AC core loss low at high frequency. The inductance stays close to its unbiased value until saturation, then drops suddenly. Saturation flux density falls significantly with temperature, and fringing at the gap can add winding loss and EMI. [4]
- **Powder core:** the inductance rolls off gradually and predictably with DC bias. Saturation flux density is higher than in ferrite and changes little with temperature, and there is no fringing loss. [4]

With a powder core, the zero-current inductance is not enough: the design has to use the full-load value read from the DC bias curve. In Infineon's 1200 W example the inductor measures 680 µH at no load and about 165 µH at low line and full load. This rise in inductance at light load helps the stage stay in CCM at high line. [1]

In CrCM the large ripple raises core loss, and it is often harder to reach the required efficiency with an inexpensive iron-powder core. In its 270 W CrCM example, onsemi uses a ferrite core with litz wire and aims for a peak flux density of around 0.25 T. [2] For more detail, see the guides to [core saturation and air gap](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap) and [ferrite versus iron-powder toroids](https://www.ferritnuve.com/en/blog/ferrite-vs-iron-powder-toroids).

## Where do the losses come from?

Copper loss is set by the RMS current and the winding resistance; [core loss](https://www.ferritnuve.com/en/sozluk#core-loss) is set by the AC flux swing and the frequency. Infineon's CCM example calculates about 14 W of copper loss and about 0.6 W of average core loss at low line. [1] That split belongs to that design; the share of core loss grows with ripple. The loss types are explained in the [hysteresis, core loss and copper loss guide](https://www.ferritnuve.com/en/blog/hysteresis-core-loss-and-copper-loss).

## When is a zero-current detection (ZCD) winding needed?

A CrCM controller starts the next cycle when the inductor current reaches zero. A common way to detect this is a small auxiliary winding on the inductor that gives a scaled copy of the inductor voltage. [3]

The turns ratio follows from the controller's threshold. For the NCP1608 the upper limit is (Vout − √2 × Vac,max) / 1.55 V; [3] with a 400 V output and a 265 V input this is about 16:1. Some circuits sense the current with a resistor and do not need the winding. [2] In an enquiry, state the controller, the turns ratio and the winding polarity.

## Custom PFC inductor enquiries at Artek

Artek Elektronik has produced to order since 2008; toroid and rod inductors and high-frequency ferrite transformers are among the products it makes to the customer's specification. Enquiries for PFC inductors are assessed individually by our technical team against the core, current and temperature-rise requirements. Where the job is suitable, a quote is given within 2 days at the latest; series production starts after a paid sample is approved. Please state:

- Input voltage range, output power and DC bus voltage.
- Conduction mode (CCM, CrCM, DCM) and the switching frequency or frequency range.
- Minimum inductance required at full load, and the permitted ripple.
- Peak and RMS current.
- Size limits, mounting style, ambient temperature and cooling conditions.
- If a ZCD winding is needed, its ratio, polarity and insulation requirement.
- Sample quantity and the expected series quantity.

To prepare, see the [custom inductor RFQ guide](https://www.ferritnuve.com/en/blog/custom-inductor-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### What happens if a PFC inductor saturates?

The inductance falls, the ripple and peak current grow, and the switch is stressed more heavily. The drop is sudden in a gapped ferrite and gradual in a powder core. The saturation current is therefore chosen above the peak current at minimum input voltage and full load.

### Is a PFC inductor the same as an EMI filter choke?

No. A PFC inductor is a power inductor that stores energy and passes it to the output in every switching cycle. An EMI filter choke sits at the mains input and suppresses the remaining high-frequency switching noise. One cannot replace the other.

### Why is a PFC inductor designed at the lowest input voltage?

For the same output power, the current drawn from the mains rises as the input voltage falls. Peak current, RMS current and copper loss are therefore highest at low line and full load. High line and light load are checked separately.

### Can a toroid core be used for a PFC inductor?

Yes. Toroids made of powder materials are common in PFC inductors. If the number of turns is high, a core shape with a bobbin can make winding easier. An ungapped, high-permeability ferrite toroid can saturate at a low current, so it is generally unsuitable for this energy-storage role.

## Technical sources

- [1] [Infineon: PFC CCM boost converter design guide](https://www.infineon.com/assets/row/public/documents/24/42/infineon-applicationnote-pfcccmboostconverterdesignguide-applicationnotes-en.pdf).
- [2] [onsemi: Power Factor Correction (PFC) Handbook (HBD853)](https://www.onsemi.com/pub/collateral/hbd853-d.pdf).
- [3] [onsemi: NCP1608 critical conduction mode PFC controller data sheet](https://www.onsemi.com/download/data-sheet/pdf/ncp1608-d.pdf).
- [4] [Magnetics Inc.: Inductor core material and shape choices](https://www.mag-inc.com/design/design-guides/inductor-core-material-and-shape-choices).
