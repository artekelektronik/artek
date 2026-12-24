# What is transformer leakage inductance? Formula, measurement and effects

Leakage inductance is the part of a transformer winding's inductance produced by flux that does not link the other winding, and it appears in the circuit as an inductance in series with the windings. It is measured at the primary with the secondary shorted, and it is related to the coupling coefficient by k = √(1 − Lshort / Lopen). In a flyback converter it causes a voltage spike and loss, so it is kept small; in an LLC resonant converter it can be used deliberately as the resonant inductor.

## What causes leakage inductance, and how is it related to the coupling coefficient?

According to Texas Instruments (TI), leakage inductance represents energy stored in the non-magnetic regions between windings, caused by imperfect flux coupling. In the equivalent circuit it is in series with the windings, and the stored energy is proportional to load current squared. [1]

The coupling coefficient (k) expresses the same effect as a ratio. onsemi calculates it from two measurements: [2]

**k = √(1 − Lshort / Lopen)**

- Lopen: inductance measured at the primary with the secondary open
- Lshort: inductance measured at the primary with the secondary shorted

With no leakage at all, k would be 1. TI notes that in flyback transformers the leakage inductance is often on the order of 1% of the magnetizing inductance. [3]

## How is leakage inductance measured?

The measurement is made with an LCR meter on a transformer that has been removed from the circuit and is not connected to any supply. The primary inductance is measured with all secondary windings open, then the leakage inductance with all secondary windings shorted. [4] The usual sources of error are:

- **The short itself:** Bourns lists the resistance of the shorting bar among the reasons why measured and simulated values differ. [5]
- **Which winding is shorted:** With several outputs, each choice gives a different value. In onsemi's three-winding example the primary reads 199 µH with the auxiliary winding shorted and 127 µH with the power winding shorted. [2]
- **Test frequency:** State the value together with its frequency; Bourns measured its prototypes at 80 kHz. [5]
- **The circuit model:** onsemi warns that the shorted-secondary reading is not the primary leakage inductance in every model. Where the leakage is split between the two windings, the primary share is (1 − k) × Lopen. [2]

## What does leakage inductance do in a flyback converter?

When the switch turns off, the current in the leakage inductance cannot transfer to the secondary. According to TI, this drives the MOSFET drain voltage above the reflected output voltage, so a clamp made of a resistor, capacitor and diode (an RCD snubber) is added. [3] Leakage inductance also slows the switching transitions and takes energy that should have reached the output. [6]

The energy stored in the leakage inductance per second is: [3]

**P = 1/2 × Lk × I² × f**

**Example (hypothetical values):** take Lopen = 500 µH, Lshort = 10 µH, a peak primary current of 1.2 A and a switching frequency of 100 kHz.

- Coupling coefficient: k = √(1 − 10 / 500) = √0.98 ≈ 0.990.
- Energy per cycle: 1/2 × 10 µH × 1.2² = 7.2 µJ.
- Power: 7.2 µJ × 100 kHz = 0.72 W.
- With the leakage reduced to 5 µH under the same conditions: 0.36 W.

The real loss in the clamp is higher. TI states that when the clamp voltage is 1.5 times the reflected voltage, the loss is almost three times the loss associated with the leakage energy. [3] In this example that is about 2.2 W. A higher ratio lowers the loss but raises the voltage seen by the switch. [3] For core and air-gap choice, see the [flyback transformer guide](https://www.ferritnuve.com/en/blog/flyback-transformer-core-and-air-gap).

## When is leakage inductance wanted?

- **LLC transformer:** Infineon explains that the resonant inductor can be integrated into the transformer by using a two-section bobbin. With primary and secondary in separate chambers, the coupling is weaker and the leakage inductance is high. [4]
- **Phase-shifted full bridge:** Leakage inductance provides the resonant inductance needed for zero-voltage switching. TI notes that it may be difficult to control accurately enough, and that an external inductor can be added when it is too low. [7]
- **Common-mode choke:** The operating current sees only the leakage (stray) inductance; TDK puts it at around 1% of the rated value, so differential-mode suppression is low. [8] See the [common-mode choke selection guide](https://www.ferritnuve.com/en/blog/common-mode-choke-selection).

## How does the winding structure change leakage inductance?

- **Interleaved winding:** The primary or secondary is split and the other winding is placed in between. In one TI flyback example the non-interleaved design has a calculated leakage of about 5 µH and an interwinding capacitance of about 50 pF; interleaving would more than halve the leakage but double the capacitance. [6]
- **Winding width and layers:** A wide window reduces the number of layers, and with it the leakage inductance and AC resistance. [1] See [SMPS transformer core and bobbin selection](https://www.ferritnuve.com/en/blog/smps-transformer-core-and-bobbin-selection).
- **Insulation thickness:** Because the energy is stored in the region between the windings, [1] thicker tape means more leakage. Isolation limits how close the windings can be: in Bourns' example, two of the windings must be separated by at least one layer of tape. [5]
- **Spread of the turns:** In Bourns' measurements the same winding order gave 5.5 µH with the turns kept close together and 6.5 µH with the turns spread across the bobbin. [5]

The goal is therefore not the lowest possible leakage, but a value that can be met together with the capacitance and isolation requirements.

## Custom transformers at Artek: what should the specification say?

Artek Elektronik has been active since 1987 and has produced to order since 2008; SMPS and high-frequency ferrite transformers are made to the customer's specification. A quote is given within 2 days at the latest; series production starts after a paid sample is approved, and there is no minimum quantity. For leakage inductance, please state:

- The type of value: a maximum for a flyback (for example "10 µH max."), or a target value with a tolerance for an LLC.
- Test frequency and test voltage.
- Which winding is measured, which windings are shorted and which are left open.
- Primary inductance, turns ratio, peak current and operating frequency.
- Isolation requirement and, if relevant, a limit on interwinding capacitance.
- Sample quantity and the expected series quantity.

For the sample and approval stages, see the [custom transformer manufacturing guide](https://www.ferritnuve.com/en/blog/custom-transformer-manufacturing), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Does changing the air gap reduce leakage inductance?

No, not noticeably. As the air gap grows, the magnetizing inductance and the coupling coefficient fall, while the leakage inductance stays almost constant. To change the leakage inductance, change the winding structure.

### Is leakage inductance the same as leakage current?

No. Leakage inductance represents magnetic flux that does not link both windings and is measured in henries. Leakage current is an unwanted electric current that flows through insulation and capacitances and is measured in amperes.

### Why is the leakage inductance of an LLC transformer made high?

Because it serves as the series inductor of the resonant circuit and can replace a separate component. It affects the resonant frequency, so the target is specified together with a tolerance.

## Technical sources

- [1] [Texas Instruments: Power transformer design (SLUP126)](https://www.ti.com/lit/pdf/slup126).
- [2] [onsemi: How to deal with leakage elements in flyback converters (AN1679/D)](https://www.onsemi.com/pub/Collateral/AN1679-D.PDF).
- [3] [Texas Instruments: Snubbing the flyback converter (SSZTCV6)](https://www.ti.com/lit/pdf/ssztcv6).
- [4] [Infineon: Design of resonant half-bridge converter using IRS2795 control IC (AN-1160)](https://www.infineon.com/assets/row/public/documents/24/42/an-1160.pdf).
- [5] [Bourns: Design considerations to optimize and expedite custom magnetic prototypes](https://www.bourns.com/docs/technical-documents/technical-library/inductive-components/application-notes/bourns-custom-magnetics-application-note.pdf).
- [6] [Texas Instruments: Inductor and flyback transformer design (SLUP127)](https://www.ti.com/lit/pdf/slup127).
- [7] [Texas Instruments: Phase-shifted full-bridge, zero-voltage transition design considerations (SLUA107A)](https://www.ti.com/lit/pdf/slua107).
- [8] [TDK (EPCOS): Current-compensated ring core chokes](https://www.tdk-electronics.tdk.com/download/531436/64c998b4b1ca11d100791d28bd36e89b/pdf-currentcompensatedchokes.pdf).
