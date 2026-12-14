# What is a current transformer and how does it work? Current sensing in electronic circuits

A current transformer is a transformer that scales the alternating current in a conductor down by its turns ratio and galvanically isolates the measuring circuit from the power circuit. In electronic circuits the primary is usually a conductor passing once through the core; an N-turn secondary then carries 1/N of the primary current, which a burden resistor turns into a measurable voltage. A current transformer does not measure DC, and its secondary must not be left open while it is in use.

## What is a current transformer, and where is it used in electronics?

A current transformer (CT) is a measuring transformer that couples the magnetic field of a current into a secondary winding instead of measuring the current directly. Coilcraft describes current transformers measuring high-frequency current of sinusoidal, triangular, trapezoidal, rectified or pulsed shape from 1 A to over 100 A, while also providing galvanic isolation. [2] In switched-mode power supplies (SMPS) they monitor average or peak current for control and protection decisions. [2] For how a switched-mode supply is built, see the [SMPS guide](https://www.ferritnuve.com/en/blog/what-is-an-smps).

Pulse Electronics divides current sensing into three groups: DC applications such as battery monitoring, 50/60 Hz mains applications, and switched-mode circuits operating above 40 kHz. [5] This guide focuses on the third group: small sensing transformers on the circuit board.

## How does a current transformer work, and what does the turns ratio mean?

In a current transformer the secondary current equals the primary current divided by the turns ratio: with a one-turn primary, Is = Ip / N. [1] The relation Coilcraft gives holds for any transformer: Np / Ns = Is / Ip. [1] With a 1:100 current transformer, for example, 10 A in the primary drives 0.1 A in the secondary.

Coilcraft distinguishes two constructions: a “sensor only” type, where a wire from the circuit passes through the hole in the core and acts as the primary, and a transformer type with its own primary, usually a single turn. [1] With the through-hole type, looping the wire through the hole several times lowers the turns ratio; each pass counts as one turn. [1] For counting turns in detail, see the [toroidal inductor winding guide](https://www.ferritnuve.com/en/blog/toroidal-inductor-winding). Pulse's SMT current sense transformer series are offered in ratios from 1:20 to 1:200. [5]

## What is a burden resistor, and how is the output voltage calculated?

The burden resistor, also called the terminating resistor, converts the secondary current into a voltage that is easy to measure. [2] With a one-turn primary the output voltage is V = Ip × Rb / N, where Rb is the burden resistance and N the number of secondary turns. [1][2] Rearranged, the required resistance is Rb = N × V / Ip. [1]

A worked example with hypothetical values:

- Peak current to be measured 10 A, turns ratio 1:100, wanted output 1 V at the highest current.
- Burden resistor: Rb = 100 × 1 V / 10 A = 10 Ω.
- Secondary current: 10 A / 100 = 0.1 A; output: 0.1 A × 10 Ω = 1 V.
- Getting the same 1 V directly from a series sense resistor (shunt) needs 1 V / 10 A = 0.1 Ω. At 10 A that resistor dissipates 10 W; the CT's burden resistor dissipates 0.1 A × 1 V = 0.1 W (winding and diode losses excluded).

Coilcraft notes that current transformers sense high currents while dissipating less power than resistive methods. [2] The turns ratio and burden resistor are chosen together, balancing a low secondary current against the need for enough output voltage. [1]

## Why must a current transformer secondary never be left open?

A current transformer secondary must always be connected to a burden or short-circuited, because while primary current flows the secondary keeps trying to drive that current and its voltage rises once the load is removed. The output relation V = Ip × Rb / N shows this: the larger the burden resistance, the higher the voltage for the same current. [1] Schneider Electric states that mains-type current transformers must never be open-circuited when current may pass through their window, and that as much as 4000 V has been measured on the open secondary of large-core CTs. [6] According to the same source, a CT whose secondary has been left open must be demagnetised, or its accuracy may be reduced. [6]

The same applies to small board-mounted parts: Coilcraft notes that a Zener diode may be used to prevent overvoltage across the secondary. [2] A high secondary voltage also raises the flux in the core and takes the measurement out of its linear range. [1]

## Can a current transformer measure DC? How does it compare with a Hall sensor and a shunt resistor?

No, a current transformer cannot measure DC or very low-frequency current, because transformer coupling only passes changing current. [4] Texas Instruments points out that, for this reason, the current during the switch's off-time is lost when sensing AC line current, which costs accuracy. [4] The three methods compare as follows:

- **Shunt resistor:** current is measured from the voltage drop across a resistor (I = V / R). Coilcraft explains that the resistor is kept small to limit losses, so the voltage is small and often needs amplifying. [1] On its own it does not isolate the measuring circuit from the power circuit.
- **Hall-effect sensor:** according to TI it senses the magnetic field and so measures both DC and AC, with accuracy down to 1 % and packages as small as SOIC-8. [4]
- **Current transformer:** AC only; TI's comparison rates its accuracy as low and dependent on many factors, but a good fit for peak current control and overcurrent protection. [4] It provides galvanic isolation and can be used at frequencies above 1 MHz. [2]

## What frequency range does a current transformer work in?

A current transformer designed for an SMPS works above the kilohertz range; 50/60 Hz needs a different design. Pulse explains that saturation depends not on the size of the primary current but on the secondary voltage divided by the secondary turns and frequency; as long as the frequency is not below about a kilohertz saturation is not an issue, but for the same reason current sense magnetics made for switched-mode power cannot be used in 50/60/400 Hz applications. [5] Coilcraft ties the upper limit to how much measurement error and phase angle the circuit can tolerate at the frequency of interest. [2]

## What are core reset and the duty-cycle limit in an SMPS?

In a current transformer sensing unipolar current pulses, the core must be reset after every pulse; otherwise flux builds up each cycle and the core saturates. [2][3] TI's (Unitrode) design note DN-41 says the problem arises particularly in single-ended circuits such as boost converters; if the core saturates, overcurrent protection is lost, regulation is lost under current-mode control, and an overvoltage can result. [3] Coilcraft describes an even more dangerous consequence: the saturated transformer makes the current appear lower, the controller raises the current further, and the circuit can be destroyed. [2]

- **Diode reset:** a diode in series with the secondary sets the core flux to zero every cycle; Coilcraft advises it for high-duty-cycle applications. [2]
- **Limit of self-reset:** according to DN-41, above a 50 % duty factor the core may not have enough stored energy to reset completely, and this gets worse as the duty factor approaches 100 %. [3]
- **Forced reset:** simple circuits that drive a reset current from a separate supply reach duty factors above 90 %. [3]

More turns also mean more leakage inductance and winding capacitance; DN-41 warns that with too much capacitance the reset does not finish before the next pulse. [3]

## What do current transformer accuracy and phase error depend on?

The accuracy of a current transformer depends on how much the secondary current waveform “droops” over a pulse, and the magnetising inductance sets that droop. [2][3] Coilcraft states that the percentage error depends on the transformer and the operating conditions and is not a fixed value, and that the secondary magnetising inductance typically has a ±20 % tolerance. [2] DN-41 notes that the higher the inductance, the lower the droop, and that droop works against slope compensation. [3]

Magnetising inductance grows with the core's AL value and the square of the turns; for the calculation see the [AL value and turns guide](https://www.ferritnuve.com/en/blog/turns-and-inductance-from-al-value). Coilcraft adds that, in the same package, a higher turns ratio gives higher accuracy and lower flux density. [2] The burden matters too: Coilcraft's selection tool calculates the peak flux density from the output voltage, duty cycle, secondary turns and frequency, and states that above 2000 gauss (0.2 T) the output of most current sensors becomes non-linear. [1] At the same current, a larger burden resistor means a higher output voltage and therefore more flux.

## How is the core chosen for a current transformer?

High-frequency current transformers use ferrite cores; TI notes that shrinking a CT is not easy because it needs a ferrite core. [4] In the through-hole type the core is usually a ferrite toroid; for sizes see the [ferrite toroid core selection guide](https://www.ferritnuve.com/en/blog/ferrite-toroid-core-selection), and for how the material sets inductance the [magnetic permeability guide](https://www.ferritnuve.com/en/blog/what-is-magnetic-permeability).

For 50/60 Hz meter current transformers the priorities differ. VACUUMSCHMELZE writes that these require core materials with the highest permeability and linearity, and builds them on its nanocrystalline VITROPERM alloys. [7]

## How do metering and panel CTs differ from electronic current transformers?

Metering and panel CTs feed a meter or relay at mains frequency, whereas electronic current transformers produce a control and protection signal on a circuit board at kilohertz to megahertz frequencies. VACUUMSCHMELZE's meter CTs cover 6 A to 200 A with ratios up to 1:2500, and the maker highlights low amplitude and phase error over a wide temperature range. [7] In the panel CTs Schneider Electric describes, the secondary is wired to a meter or relay and shorting blocks are used during service. [6]

## Custom current transformer production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008. Its custom transformer and coil production includes current transformers, with ferrite cores and bobbins supplied in-house alongside production. Quotes are given within 2 days at the latest; there is no minimum quantity, as this depends on the job. Series production starts after approval of a paid sample.

State in your current transformer enquiry:

- The primary current range (minimum, nominal, peak) and waveform: sine, pulse, unipolar or bipolar; for an SMPS, the maximum duty cycle.
- The operating or switching frequency range.
- The turns ratio or the required output: how many volts at the highest current, with which burden resistor; any reset circuit.
- The isolation voltage and insulation level required between primary and secondary.
- The form of the primary (a wound primary or a conductor through the hole), the mounting style and the maximum dimensions.
- Sample quantity and expected series quantity.

For details see the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) and the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), or [send Artek a request](https://www.ferritnuve.com/en/contact). The catalog items listed below are ferrite cores, not finished current transformers.

## Frequently asked questions

### Can a current transformer measure DC current?

No. Transformer coupling only passes changing current, so a current transformer cannot measure DC or very low-frequency current. [4] DC is measured with a shunt resistor or a Hall-effect sensor; Hall sensors can measure both DC and AC. [4]

### What happens if a current transformer secondary is left open?

If the secondary is open while current flows in the primary, the secondary voltage can rise to dangerous levels; up to 4000 V has been measured on large-core mains CTs. [6] The secondary should therefore always be connected to a burden or shorted, and a CT that has been left open should be demagnetised. [6]

### What does a 1:100 current transformer mean?

The primary has one turn and the secondary 100, so the secondary current is one hundredth of the primary current. [1] For example, 10 A in the primary drives 0.1 A in the secondary, which gives 1 V across a 10 ohm burden resistor.

## Technical sources

- [1] [Coilcraft: Selecting current sensors and transformers](https://www.coilcraft.com/getmedia/5ecee9c4-03af-4088-b536-9c1f4d7afccc/Doc1288_Current_sensor_selection.pdf).
- [2] [Coilcraft: Current sense transformers for switched-mode power supplies](https://www.coilcraft.com/getmedia/eea4f36a-4c91-4fd4-91af-754ac30a6f66/Doc1723_Current_Sense_Transformer_SMS.pdf).
- [3] [Texas Instruments (Unitrode) DN-41: Extend current transformer range](https://www.ti.com/lit/pdf/slua174).
- [4] [Texas Instruments: How to use Hall-effect current sensors in telecom rectifiers and server PSUs](https://www.ti.com/lit/pdf/sszt306).
- [5] [Pulse Electronics: SMT current sense transformers for switch mode power applications (brochure, Mouser copy)](https://mouser.com/pdfDocs/currentsenseoverview.pdf).
- [6] [Schneider Electric: Current transformer shorting blocks and the hazards of an open-circuited secondary](https://www.se.com/us/en/faqs/FA125574).
- [7] [VACUUMSCHMELZE: Current transformers for energy meters](https://vacuumschmelze.com/products/inductive-components-and-cores/current-transformers).
