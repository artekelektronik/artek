# How to calculate SMPS transformer turns: primary and secondary turns on a ferrite core

SMPS transformer turns are calculated from Faraday's law: N = V × t / (ΔB × Ae), the volt-seconds applied to the winding divided by the product of the permitted flux swing (ΔB) and the core's effective cross-section (Ae). The order is: find the turns ratio from the duty cycle and the output voltage plus the rectifier drop, choose ΔB from the core loss at the operating frequency, calculate the lowest-voltage secondary, round it to a whole number of turns and check ΔB again. The result is a starting design; losses, leakage inductance and temperature are confirmed by measuring a prototype.

## Which formula is a ferrite transformer turns calculation based on?

A ferrite transformer turns calculation is based on Faraday's law, which Texas Instruments states as: the flux through a winding equals the integral of the volt-seconds per turn. [1] With a rectangular voltage, as in a forward converter transformer, this becomes:

**N = V × t / (ΔB × Ae)**

- **N:** number of turns.
- **V:** voltage applied to the winding, in volts.
- **t:** time the voltage is applied, in seconds; on a forward converter primary, the switch on-time.
- **ΔB:** peak-to-peak flux density swing, in tesla.
- **Ae:** effective core cross-section, in m², taken from the datasheet.

Ae is set by geometry: Ferroxcube gives 125 mm² for the ETD39/20/13 [2], and TDK gives the same value for its ETD 39/20/13 made to IEC 63093-6. [4] Core loss and saturation, by contrast, depend on the material.

In half-bridge, full-bridge and push-pull transformers the core is driven in both directions, so ΔB is twice the peak flux density (Bpk); TI notes that in push-pull circuits the transformer runs at half the switching frequency. [1] Setting the half-period volt-seconds V / (2f) equal to N × 2Bpk × Ae gives N = V / (4 × f × Bpk × Ae) for a symmetrical square wave at transformer frequency f, and N = Vrms / (4.44 × f × Bpk × Ae) for a sine wave. Power does not appear in the formula; it decides how much copper the window must hold, and so the core size.

## Is a flyback transformer calculated the same way?

No; TI points out that flyback transformers are actually coupled inductors and treats them separately. [1] Because a flyback transformer stores energy in its air gap, its turns follow from the primary inductance and peak current; that calculation is in the [flyback transformer core and air gap guide](https://www.ferritnuve.com/en/blog/flyback-transformer-core-and-air-gap). This guide covers forward and bridge transformers.

## How do you choose ΔB: saturation or core loss?

In ferrite SMPS transformers ΔB is usually chosen by core loss rather than saturation. According to TI, flux swing is limited by saturation at low frequencies, but above 50 kHz in ferrite it is usually limited by core loss. For a first estimate TI suggests the ΔB that gives 100 mW/cm³ (100 kW/m³) of core loss; the flux density on loss curves is a peak value, so it is doubled to get ΔB. [1]

Loss rises steeply with flux density. Ferroxcube 3C94, a power material for transformers up to 0.3 MHz, loses about 50 kW/m³ at 100 kHz, 100 °C and 100 mT peak, and about 350 kW/m³ at 200 mT. [3] Doubling the peak flux multiplies the loss by about seven.

Saturation is the second check. 3C94 reaches about 470 mT at 25 °C and about 380 mT at 100 °C, at 1200 A/m. [3] Because a forward converter core is magnetised in one direction only, TI takes the usable range as Bsat − Br. At start-up or after a sudden load step, the duty cycle can sit at its limit while the input is at maximum, and the volt-seconds and flux swing can then be several times normal and saturate the core. [1] For more, see the [core saturation and air gap](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap) and [SMPS transformer core and bobbin selection](https://www.ferritnuve.com/en/blog/smps-transformer-core-and-bobbin-selection) guides.

## How is the primary-to-secondary turns ratio found?

The turns ratio is the minimum input voltage times the normal maximum duty cycle, divided by the output voltage plus the diode drop. TI writes that in buck-derived converters such as the forward and bridge, Vin × D = n × VO' in steady state, where n = Np / Ns and VO' is the output voltage plus the diode forward drop at full load. [1]

- **Duty cycle limit:** In a forward converter whose reset voltage is clamped to Vin, D must stay below 50%, because the reset time equals the on-time. [1]
- **Headroom:** The normal maximum duty cycle is set a little below the absolute limit, leaving room to respond to load steps. [1]
- **The lowest-voltage secondary decides the rounding:** With few turns, the steps between whole numbers are large; the primary is then set to suit the ratio. [1]

## Worked example: a 12 V, 10 A forward transformer

The values are hypothetical and only show the order of the calculation: single-switch forward converter, input 300–375 V DC, output 12 V / 10 A, 100 kHz (period TS = 10 µs), normal duty cycle 0.42 at minimum input, absolute limit 0.47. A diode and winding drop of 0.7 V is assumed; the real figure comes from the rectifier datasheet. Core: Ferroxcube ETD39/20/13 in 3C94; Ae = 125 mm², Ve = 11,500 mm³. [2][3]

- **Volt-seconds:** Vin × D = 300 V × 0.42 = 126 V.
- **Corrected output:** VO' = 12 + 0.7 = 12.7 V.
- **Ideal ratio:** n = 126 / 12.7 ≈ 9.92.
- **ΔB:** 0.2 T, i.e. Bpk = 100 mT; loss about 50 kW/m³ [3], or 50,000 W/m³ × 11.5 × 10⁻⁶ m³ ≈ 0.58 W in the core. This is under TI's 100 kW/m³ guideline. [1]
- **Secondary:** Ns = VO' × TS / (ΔB × Ae) = 12.7 × 10 × 10⁻⁶ / (0.2 × 125 × 10⁻⁶) = 127 / 25 ≈ 5.08, rounded to 5 turns.
- **Primary:** Np = 9.92 × 5 ≈ 49.6, so 50 turns; n = 10.
- **Duty cycle check:** D = 10 × 12.7 / 300 ≈ 0.423, below the 0.47 limit.
- **ΔB check:** ΔB = Vin × D × TS / (Np × Ae) = 127 × 10 × 10⁻⁶ / (50 × 125 × 10⁻⁶) ≈ 0.203 T.
- **Transient:** 375 V × 0.47 = 176.25 V; ΔB = 176.25 × 10 × 10⁻⁶ / (50 × 125 × 10⁻⁶) ≈ 0.282 T.

The last figure is below the roughly 380 mT of 3C94 at 100 °C, but in a forward transformer the remanence (Br) comes off that margin; Br is read from the material's B-H loop. If the margin is not enough, the remedies TI lists are soft-start (which only helps at start-up), a controller with volt-second limiting, or a lower normal ΔB. [1]

## What changes when turns are rounded to a whole number?

Rounding down raises the flux swing and core loss; rounding up raises the winding loss. [1] In the example, choosing 6 turns gives ΔB = 0.2 × 5.08 / 6 ≈ 0.169 T, but the primary rises to 60 turns and the wire in the same window gets thinner. TI notes that for a 5 V output, the choice between one and two turns is a 2-to-1 step in every winding; if the loss is unacceptable a different core is needed, and once the turns are fixed the initial calculations are redone. [1]

## How is the wire size chosen?

Wire size follows from each winding's rms current and the skin effect at the operating frequency. In TI's forward converter example, the secondary current has a DC component of load current × D and an AC component of DC × √((1 − D) / D) [1]; combined, that is load current × √D. In the example, 10 A × √0.423 ≈ 6.5 A; on the primary, excluding magnetising current, about 0.65 A.

TI's area product formula assumes a current density of 420 A/cm² (4.2 A/mm²) and 40% copper fill. [1] As a start, that gives 6.5 / 4.2 ≈ 1.55 mm² for the secondary and 0.65 / 4.2 ≈ 0.155 mm² for the primary (about 0.44 mm diameter). Both windings then hold about 7.7 mm² of copper (5 × 1.55 and 50 × 0.155), the 50% / 50% split TI recommends for forward converter transformers. [1]

Skin effect limits conductor thickness. With TI's formula, the penetration depth in copper is 7.6 / √f cm [1]: about 0.024 cm, or 0.24 mm, at 100 kHz. A single 1.55 mm² round wire is about 1.4 mm in diameter, far beyond that. In TI's example a single-layer 0.72 mm solid primary at 200 kHz has an AC/DC resistance ratio of 3.1, judged unacceptable; Litz wire and copper foil are used instead. [1] See the [skin effect and Litz wire guide](https://www.ferritnuve.com/en/blog/skin-effect-and-litz-wire) for the choice.

## Why must a calculated transformer be measured as a prototype?

The turns calculation only estimates losses, leakage inductance and temperature; they are confirmed on a wound sample.

- **Leakage inductance:** TI describes it as energy stored in the non-magnetic regions between windings; it causes voltage spikes at switching and ends up as loss in snubbers. TI's example uses an interleaved winding structure to reduce it. [1]
- **Magnetising inductance:** Estimated with L = AL × N². For the ETD39/20/13 in 3C94, AL is 2900 nH ±25% [2]; at 50 turns that is 2900 nH × 2500 ≈ 7.25 mH, or about 5.4–9.1 mH within tolerance. TI notes this energy is often unpredictable, depending on how well the core halves mate. [1] The relationship is explained in the [AL value turns and inductance guide](https://www.ferritnuve.com/en/blog/turns-and-inductance-from-al-value).
- **Loss data:** Manufacturers' core loss data is not always dependable, because it is measured with sine waves. [1]
- **Temperature:** TI considers a 40–50 °C rise acceptable in consumer and industrial applications; the final check is a thermocouple cemented to the middle of the centre post, with the transformer running in a prototype supply. [1]

## Custom SMPS transformer production at Artek

Artek Elektronik, active since 1987, has produced SMPS and high-frequency ferrite transformers to order since 2008. Our technical team reviews your turns calculation, or just your operating conditions, from a design standpoint and produces the transformer to your specification for projects from 1 W to 10 kVA; ferrite cores and bobbins are supplied in-house alongside production. Quotes are given within 2 days at the latest; series production starts after a paid sample is approved.

State in your enquiry:

- Topology (forward, half-bridge, full-bridge, push-pull or flyback) and controller.
- Switching frequency, input voltage range, normal and absolute maximum duty cycle.
- For each output: voltage, current and rectifier type.
- If you have a calculation: core and material, chosen ΔB and turns.
- Isolation requirement and any required winding arrangement.
- Ambient temperature and permitted temperature rise.

See [SMPS transformer production](https://www.ferritnuve.com/en/ozel-uretim/smps-trafo-uretimi) and the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), and [send Artek an enquiry](https://www.ferritnuve.com/en/contact) with this list. The ferrite parts in the related products box below the article are cores, not finished transformers; the Ae, AL and loss values in the example belong to Ferroxcube's and TDK's own parts.

## Frequently asked questions

### What happens if the primary has too few turns?

At the same volt-seconds the flux swing is inversely proportional to the number of turns, so fewer turns mean a larger swing. In Ferroxcube 3C94 at 100 kHz, going from 100 mT to 200 mT peak raises the loss from about 50 to 350 kW/m³ [3], and under transient conditions the core also moves closer to saturation. [1]

### Does doubling the switching frequency halve the number of turns?

At the same ΔB, the formula says yes, because the on-time halves. But TI notes that in ferrite, eddy current losses take over above roughly 200–300 kHz and rise with frequency squared [1], so ΔB is usually lowered at higher frequencies and the turns do not fall by a full half.

### Can a secondary have half a turn?

In an ordinary winding the number of turns is a whole number, which is exactly what makes rounding low-voltage secondaries awkward. TI mentions fractional turns as a specialised design technique that can solve this, and refers to a separate paper. [1]

## Technical sources

- [1] [Texas Instruments: Power transformer design (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [2] [Ferroxcube: ETD39/20/13 core product specification](https://www.ferroxcube.com/upload/media/product/file/Pr_ds/ETD39_20_13.pdf).
- [3] [Ferroxcube: 3C94 material specification](https://www.ferroxcube.com/upload/media/product/file/MDS/3c94.pdf).
- [4] [TDK: ETD 39/20/13 core and accessories](https://www.tdk-electronics.tdk.com/inf/80/db/fer/etd_39_20_13.pdf).
