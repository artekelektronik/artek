# How to choose magnet wire (enamelled wire): diameter, current density, insulation class and resistance

Magnet wire, the enamel-insulated copper wire used for windings, is chosen on four criteria: a cross-section that carries the current, a diameter suited to the operating frequency, the thermal class and solderability of the enamel, and the total resistance of the winding. A current density of 4.2 A/mm² can be used for the first calculation; at that value 2 A needs a wire of about 0.8 mm diameter. The final decision rests on the temperature rise of the winding and on whether the wire fits the bobbin.

## How is the wire cross-section found from current density?

Current density is the RMS current in the winding divided by the copper cross-section. A common core-sizing formula for switch-mode transformers assumes a current density of 420 A/cm² (4.2 A/mm²) in the windings and a window filled 40 percent with copper. [1] Where there are several windings, keeping the RMS current density roughly equal in all of them minimizes the total winding loss. [1]

**Example (hypothetical values):** A winding that carries 2 A RMS.

- Required cross-section: 2 / 4.2 ≈ 0.48 mm².
- Required diameter: d = √(4 × 0.48 / π) ≈ 0.78 mm. With 0.80 mm wire the cross-section is 0.503 mm² and the current density about 4.0 A/mm².
- If the same current is passed through 0.500 mm wire (0.196 mm²), [3] the density rises to about 10.2 A/mm² and the loss grows markedly.

This density is a starting value, not a limit. A coil that cools well may tolerate more, and a transformer in a closed cabinet may need less; the calculation is in [why transformers get hot](https://www.ferritnuve.com/en/blog/why-transformers-get-hot).

## How are winding resistance and copper loss calculated?

The DC resistance of a winding is the resistance of the wire per metre times the total wire length. The wire length is the number of turns times the mean length of a turn. Three examples from one manufacturer's nominal values at 20 °C: [3]

- **0.100 mm:** cross-section 0.00785 mm², resistance 2.176 Ω/m.
- **0.250 mm:** cross-section 0.0491 mm², resistance 0.3482 Ω/m.
- **0.500 mm:** cross-section 0.1963 mm², resistance 0.08706 Ω/m.

Doubling the diameter quadruples the cross-section and cuts the resistance per metre to a quarter.

**Example (hypothetical values):** If 100 turns of 0.250 mm wire are wound on a bobbin with a mean turn length of 6 cm, the wire length is 6 m and the resistance 6 × 0.3482 ≈ 2.09 Ω. At 0.5 A RMS the copper loss is 0.5² × 2.09 ≈ 0.52 W. If the same winding could be fitted in 0.500 mm wire, the resistance would fall to 0.52 Ω and the loss to 0.13 W, but the copper would take four times the cross-section.

The calculation is for 20 °C. The resistance of copper rises by about 0.385 percent for every degree above 25 °C; [5] at 100 °C it is about 1.29 times the 25 °C value. Where the bobbin data give an AR value, the shortcut is RCu = AR × N². [4] AR is stated for a particular copper filling factor, so it has to be corrected if the real one differs. [4]

## Why is the wire diameter limited at high frequency?

High-frequency current flows near the surface of the conductor. The penetration (skin) depth is the depth at which the current density has fallen to 1/e of its surface value; in copper at 100 °C it is 0.024 cm, or 0.24 mm, at 100 kHz. [2] The same relation (7.6 / √f, in cm) [1] gives about 10.7 mm at 50 Hz. In wire of ordinary diameters the skin effect is therefore negligible at mains frequency.

The proximity effect raises the AC resistance further, especially in multi-layer windings. Wire whose diameter exceeds the penetration depth often has to be subdivided into many fine paralleled strands. Bundling the strands is not enough: each one must pass through all levels of the winding, and litz wire is made with a special construction that ensures this. [2]

Finer strands also have a price. In a winding with many turns of single round wire, 70 to 75 percent of the area available to that winding can be copper; with 7 × 7 strand litz wire the share falls to about 42 percent. [1] Details are in the [skin effect and litz wire guide](https://www.ferritnuve.com/en/blog/skin-effect-and-litz-wire).

## The enamel: thickness grade, thermal class and solderability

The same copper diameter is made with different enamels. Three properties should be stated separately in an order:

- **Thickness grade (Grade 1, 2, 3):** The overall diameter of 0.250 mm wire is 0.267 to 0.281 mm in Grade 1, 0.282 to 0.297 mm in Grade 2 and 0.298 to 0.312 mm in Grade 3. The minimum breakdown voltage to IEC is 2100, 3900 and 5500 V in the same order. [3] Thicker enamel withstands a higher voltage, but fewer turns fit in the window.
- **Thermal class:** The temperature index is determined to IEC 60172 for a life of 20,000 hours. In the example manufacturer's range, class 155 polyurethane wire has an index of 158 °C and class 180 polyurethane wire 192 °C. [3]
- **Solderability:** The same manufacturer's polyurethane wires solder at 370 to 390 °C and its class 180 polyesterimide wire at 470 °C. No soldering value is given for types 200 and 210; [3] with such wires, how the enamel will be stripped from the ends has to be planned separately.

The breakdown voltage of the enamel does not replace the safety insulation between primary and secondary. Safety insulation brings thickness and creepage requirements; triple-insulated wire is one of the solutions used to meet them. [1]

## Does the wire fit the bobbin?

Fit is calculated with the maximum enamelled diameter, not the copper diameter. For a winding width of 15 mm and 0.250 mm Grade 2 wire, 15 / 0.297 ≈ 50.5, so in theory at most 50 turns fit in one layer. 100 turns then need at least two layers. Margin tape, interlayer insulation and uneven winding reduce the number.

If the wire does not fit, review the number of turns, the core size and the bobbin before raising the current density. Bobbin dimensions and pin layout are covered in the [transformer bobbin selection guide](https://www.ferritnuve.com/en/blog/transformer-bobbin-selection).

## Custom transformer and coil production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008; SMPS transformers, 50/60 Hz laminated power transformers, isolation and current transformers, common-mode chokes and toroidal, rod-core and air-core coils are produced to your specification from 1 W to 10 kVA. A quote is given within 2 days at the latest; series production starts after a paid sample is approved. So that our technical team can assess the choice of wire, please state:

- RMS and peak current of every winding, operating frequency and waveform.
- Maximum permitted DC resistance or copper loss.
- Ambient temperature and the required insulation class.
- Termination style: soldered pins, flying leads or terminals.
- Any required wire type, enamel grade or safety insulation requirement.
- Sample quantity and the expected series quantity.

To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide) or the [custom inductor RFQ guide](https://www.ferritnuve.com/en/blog/custom-inductor-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### How many amps can magnet wire carry?

There is no single figure; the cross-section, the cooling and the permitted temperature rise decide it together. With a starting value of 4.2 A/mm², 0.50 mm wire suits about 0.8 A and 1.0 mm wire about 3.3 A. The result should be confirmed against the temperature rise.

### What does the thermal class of enamelled wire mean?

The thermal class shows how well the wire's insulation withstands temperature over the long term. It is expressed by a temperature index determined for a life of 20,000 hours. The class is chosen for the temperature at the hottest point of the winding, not for the ambient temperature.

### One thick wire or many thin ones?

At 50/60 Hz, solid wire of ordinary diameters is suitable. At hundreds of kilohertz the AC resistance of thick wire can rise quickly, and fine paralleled strands or litz wire are then considered. Because the insulation of fine strands takes up more space, the finest strand is not always the best solution.

### How is winding resistance calculated?

Multiply the number of turns by the mean length of a turn to get the wire length, then multiply that by the resistance of the wire per metre. For example, 6 m of 0.25 mm wire at 0.3482 Ω per metre gives about 2.1 Ω at 20 °C. The value is higher at operating temperature.

## Technical sources

- [1] [Texas Instruments: Power transformer design (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [2] [Texas Instruments: Windings and magnetic field behaviour (SLUP125)](https://www.ti.com/lit/ml/slup125/slup125.pdf).
- [3] [Elektrisola: Enamelled copper wire manufacturing program and technical data](https://www.elektrisola.com/Download/Enamelled%20wire_eng.pdf).
- [4] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [5] [Coilcraft: Current and temperature ratings (document 361)](https://coilcraft.com/pdfs/Doc361_Current_Temp.pdf).
