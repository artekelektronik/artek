# Why do transformers and inductors get hot? Temperature rise, insulation class and cooling

Transformers and inductors get hot because losses in the core and the windings turn into heat. The temperature rise is the power loss (W) multiplied by the thermal resistance (°C/W): a 2 W loss with 24 °C/W means a rise of about 48 °C. The permitted limit is usually set not by the core but by the thermal class of the insulating materials, such as the wire enamel, the bobbin and the tape.

## Where does the heat come from? Core and winding losses

There are two sources. Core loss is caused by the alternating magnetic field in the core; it depends on the frequency and the total flux swing, and consists of hysteresis, eddy-current and residual losses. [2] Winding loss comes from the resistance of the wire: it is the square of the current times the resistance (I²R) and turns into heat. [2]

At high frequency, skin and proximity effects raise the AC resistance of the wire above its DC resistance. [4] At switching frequencies where the core is loss-limited, total loss is at a broad minimum when core loss is about equal to, or a little less than, winding loss. [1] The loss types are covered in the [hysteresis, core loss and copper loss guide](https://www.ferritnuve.com/en/blog/hysteresis-core-loss-and-copper-loss), and wire loss at high frequency in the [skin effect and litz wire guide](https://www.ferritnuve.com/en/blog/skin-effect-and-litz-wire).

Heating also feeds itself: the DC resistance of copper rises by about 0.385 percent for every degree above 25 °C. [5] When a winding goes from 25 °C to 100 °C its resistance reaches 1 + 0.00385 × 75 ≈ 1.29 times the starting value, so at the same current the DC copper loss also grows by about 29 percent.

## How is the temperature rise calculated?

The relation is simple: ΔT = RT × PL. The hard part is knowing the thermal resistance (RT). It has two components: the internal resistance from the heat sources to the surface and the external resistance from the surface to the ambient. With natural convection the external part is considerably larger, and it changes with the mounting and the airflow around the part. [1]

For switch-mode transformers there is a crude rule of thumb: with natural convection the external thermal resistance is 800 °C·cm²/W divided by the total surface area, excluding the mounting surface. In ETD and EC cores this area is about 22 times the window area, so the external resistance is about 36 / AW °C/W (AW: window area in cm²). [1]

**Example (hypothetical values):** For an ETD core with a window area of 1.5 cm² the external resistance is about 36 / 1.5 = 24 °C/W.

- With a total loss of 2 W the rise is about 48 °C, giving an internal temperature of about 88 °C in a 40 °C ambient.
- If the loss climbs to 3 W the rise reaches 72 °C and the internal temperature about 112 °C.

In consumer and industrial applications a rise of 40 to 50 °C with a maximum internal temperature of 100 °C may be acceptable; [1] in the second case the loss has to come down or the next larger core is needed. Because the calculation ignores the internal thermal resistance, it is only a starting value.

Temperature rises in manufacturers' data also describe different conditions. For inductors, Irms is often the current that raises the part 40 °C above a 25 °C ambient in still air; for chip inductors the limit is typically 15 °C. [5] One toroidal transformer maker designs its standard products for a rise of 60 to 70 °C at nominal load. [6] When comparing parts, check the ambient temperature at which the rise is defined.

## Where is the hot spot?

The hottest point is the core surface inside the centre of the windings. Copper conducts heat well, but the insulation and voids inside the winding raise the thermal resistance. [1] A temperature measured on the outer surface therefore understates the temperature inside.

At the design stage the final check is made on a prototype, with a thermocouple cemented at the hot spot near the middle of the centre post. [1] This is a laboratory measurement for qualified staff; do not open equipment that is running or connected to the mains to measure its temperature.

## What sets the temperature limit? Insulation class

IEC 60085 establishes the criteria for evaluating the thermal endurance of electrical insulating materials and insulation systems, and the procedure for assigning thermal classes. [7] For example, one version of the same ETD 39 bobbin is class F with a maximum operating temperature of 155 °C, and another is class H with a maximum of 180 °C. [10]

For enamelled wire, the temperature index is determined to IEC 60172 for a life of 20,000 hours. In one manufacturer's class 155 wire the index is 158 °C, and the breakdown voltage is 25 percent lower at 155 °C. [8] The class is therefore a measure of long-term life, not an instant melting point. Details are in the [magnet wire selection guide](https://www.ferritnuve.com/en/blog/magnet-wire-selection).

The core coating sets a limit too: on Magnetics ferrite toroids the nylon coating withstands up to 155 °C and the epoxy coating up to 200 °C. [9]

## How temperature affects a ferrite core

Loss in a power ferrite does not follow a straight line with temperature. The lowest loss occurs at the temperature of the secondary permeability maximum. [3] That point depends on the material: 90 to 110 °C for Magnetics P material and 80 to 100 °C for R material. If a core is designed to run beyond it, loss rises as the core heats and there is a risk of thermal runaway. [9]

Above the Curie temperature ferrite loses its magnetic properties and its relative initial permeability drops to 1; the properties return when the temperature falls. [3] For P and R materials this temperature is 210 °C. [9] In practice the insulation class and rising losses usually limit the design before that point. Because the saturation flux density also falls as the core heats, [9] the current margin should be set for the hot condition; see the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

## How can heating be reduced?

- **Choose the next larger core:** Even where a rise of 40 to 50 °C is acceptable, this may be wiser for lower losses and better efficiency. [1]
- **Balance the losses:** More turns reduce the flux swing and core loss but increase winding loss; the aim is to make the two roughly equal. [1]
- **Lower the wire resistance:** Use a larger copper cross-section as far as the window allows and, at high frequency, fine paralleled strands or litz wire. [4]
- **Improve the cooling:** Forced air can bring the external thermal resistance down to a very small value; a tight enclosure and tall neighbouring parts raise it. [1]
- **State the ambient correctly:** The ambient temperature and the heat-sinking of the mounting place are taken into account when a size is chosen. [6]

## Custom transformer and coil production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008; SMPS transformers, 50/60 Hz laminated power transformers, isolation and current transformers, common-mode chokes and toroidal, rod-core and air-core coils are produced to your specification from 1 W to 10 kVA. A quote is given within 2 days at the latest; series production starts after a paid sample is approved. So that our technical team can assess your enquiry, please state:

- Maximum ambient temperature and mounting place: open air, closed cabinet or on a PCB.
- Cooling: natural convection, forced air or mounting on a heat sink.
- Permitted temperature rise or required insulation class.
- Duty: continuous or intermittent, and the duration of any peak load.
- Input and output values, frequency and power.
- Sample quantity and the expected series quantity.

To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### How hot can a transformer get?

For switch-mode transformers in consumer and industrial applications, a temperature rise of 40 to 50 °C with a maximum internal temperature of 100 °C may be acceptable. The exact limit depends on the design: the ambient temperature plus the temperature rise must not exceed the thermal class of the insulating materials. If there is a burning smell, smoke or discolouration, the equipment should be switched off and taken to an authorised service.

### Does a transformer lose efficiency when it heats up?

On the winding side, yes: the resistance of copper rises with temperature, so the loss grows at the same current. In a power ferrite, core loss is lowest at a particular temperature and rises below and above it. The overall effect depends on the share of each loss at the operating temperature.

### Is a ferrite core damaged by getting too hot?

Exceeding the Curie temperature does not permanently damage ferrite; its magnetic properties return when the core cools. Ferrite is a ceramic, however, and can crack when the temperature changes quickly. Excessive heat can also damage the coating, the bobbin and the wire insulation.

### What do insulation classes F and H mean?

The letters give the thermal class of the insulating material: class F is for 155 °C and class H for 180 °C. In a transformer the bobbin, wire enamel and tapes are considered together; class H wire alone does not make the whole transformer class H.

## Technical sources

- [1] [Texas Instruments: Power transformer design (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [2] [Vishay: Inductors and magnetics definitions (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [3] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [4] [Texas Instruments: Windings and magnetic field behaviour (SLUP125)](https://www.ti.com/lit/ml/slup125/slup125.pdf).
- [5] [Coilcraft: Current and temperature ratings (document 361)](https://coilcraft.com/pdfs/Doc361_Current_Temp.pdf).
- [6] [Talema: 12 steps for designing toroidal transformers](https://talema.com/12-steps-for-designing-toroidal-transformers/).
- [7] [IEC: IEC 60085:2007 — Electrical insulation, thermal evaluation and designation](https://webstore.iec.ch/en/publication/666).
- [8] [Elektrisola: Enamelled copper wire manufacturing program and technical data](https://www.elektrisola.com/Download/Enamelled%20wire_eng.pdf).
- [9] [Magnetics: Designing with magnetic cores at high temperatures (CG-06)](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/General%20Information/CG-06.pdf?ext=.pdf).
- [10] [TDK: ETD 39/20/13 core and accessories data](https://www.tdk-electronics.tdk.com/inf/80/db/fer/etd_39_20_13.pdf).
