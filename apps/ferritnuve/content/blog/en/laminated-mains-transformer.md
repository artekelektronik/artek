# What is a laminated mains transformer and how do you specify one? 50/60 Hz power transformers

A laminated mains transformer is a power transformer that converts the 50 or 60 Hz mains supply into one or more voltages a piece of equipment needs, isolates the windings from each other, and uses a core built from thin electrical-steel laminations. It comes in EI, toroidal and C-core forms, which differ in size, stray magnetic field and switch-on current. To get the right one you need to state each secondary's voltage and current, the type of load, the ambient temperature and the safety standard together. This guide covers equipment, PCB and panel transformers from a few watts up to a few kVA; it does not cover distribution transformers used in substations.

## What is a mains transformer, and how is it different from a distribution transformer?

A mains transformer sits inside a device or control panel and turns the mains voltage into the voltage used by the electronics, relays or control circuit. Buyers also search for it as a "230 V to 24 V transformer", "power transformer" or "EI transformer". Distribution transformers in substations are part of the electricity network itself, work at much higher power and are outside the scope of this guide.

A mains transformer has two jobs: changing the voltage according to the turns ratio, and separating the primary electrically from the secondary. Why that separation matters is covered in the [isolation transformer guide](https://www.ferritnuve.com/en/blog/what-is-an-isolation-transformer).

## Why does a mains transformer use a steel core instead of ferrite?

At mains frequency the main limit is core saturation, so a metal core with a high saturation flux density is used. According to TI, saturation is usually the most important limit at low frequencies, and tape-wound metal cores saturate at around 0.8 T against roughly 0.3 T for ferrite. [1]

The weakness of metal is its low resistivity. TI gives only 50–150 micro-ohm·cm for metal alloy cores, which is why the core is split into thin, mutually insulated layers and why these cores are used mainly at 50, 60 and 400 Hz. [1] Cleveland-Cliffs' grain-oriented electrical steel grades, for example, come in nominal thicknesses from 0.23 to 0.35 mm. [2]

As frequency rises the picture reverses. TI notes that eddy-current loss dominates in metal alloy cores above a few hundred hertz, while power ferrites have a resistivity of 200–2000 ohm·cm. [1] That is why transformers running at tens of kHz use ferrite cores; see [what is an SMPS](https://www.ferritnuve.com/en/blog/what-is-an-smps) and [what is a ferrite core](https://www.ferritnuve.com/en/blog/what-is-a-ferrite-core), and for loss mechanisms the [hysteresis, core loss and copper loss guide](https://www.ferritnuve.com/en/blog/hysteresis-core-loss-and-copper-loss).

## What is the difference between EI, toroidal and C-core transformers?

All three use electrical steel; the difference is how the steel is shaped into a core and how the winding sits on it.

- **EI core:** E- and I-shaped laminations are stacked into a coil wound on a bobbin. Talema puts the efficiency of EI laminated transformers typically below 90% and their stray field well above that of a toroid. [4] The joints in the core also keep residual magnetism lower than in a toroid. [3]
- **Toroidal core:** Electrical-steel strip is wound into a ring and the winding goes directly onto the ring. According to Talema, a toroid is lighter and smaller for the same power, typically 90–95% efficient, and has a stray field around 85–95% lower than a laminated transformer. [4] The price is switch-on (inrush) current: with no air gap, residual magnetism can be much stronger than in an EI core. Talema recommends an NTC thermistor in series with the primary and slow-blow fuses. [3]
- **C-core:** Strip is wound and then cut into two halves, which are pushed into a separately wound coil and clamped together. In strip-wound cores the flux follows the rolling direction, and Cleveland-Cliffs states that grain-oriented steel offers higher permeability and lower core loss in that direction. [2]

No single criterion decides the choice: mounting, nearby sensitive circuits and fusing are weighed together.

## How do you size a mains transformer in VA?

The rating is the sum of each secondary's RMS voltage multiplied by its RMS current, and when the load is a rectifier with a smoothing capacitor the secondary current is larger than the DC load current. Hammond's rectifier guide gives the ratio between DC load current and secondary AC current for each rectifier and filter type; these ratios exclude losses such as diode drops. [5]

- **Full-wave bridge, capacitor input:** I(DC) = 0.62 × I(AC); peak DC voltage 1.41 × V(AC). [5]
- **Full-wave centre-tap, capacitor input:** I(DC) = 1.00 × I(AC); peak DC voltage 0.71 times the full winding voltage. [5]
- **Half-wave, capacitor input:** I(DC) = 0.28 × I(AC). [5]
- **Full-wave bridge, resistive load:** I(DC) = 0.90 × I(AC). [5]

Example: a circuit drawing 2 A DC through a bridge and capacitor takes 2 / 0.62 ≈ 3.2 A RMS from an 18 V secondary. That winding accounts for 18 × 3.2 ≈ 58 VA; the naive 18 × 2 = 36 VA would undersize the transformer. Add a second 12 V output feeding a 0.5 A resistive load and you add 12 × 0.5 = 6 VA, for a total of about 64 VA. The peak DC voltage, before diode drops, is 1.41 × 18 ≈ 25 V.

Hammond also asks for margin for the lowest line voltage and the regulator's input, and notes that the RMS ripple current in the capacitor can be 2–3 times the DC load current. [5] Talema likewise says rectified loads depend on capacitor size, using a form factor from 1.1 for small capacitors up to 2.5 for large ones. [3]

## What is regulation, and why is the off-load voltage higher?

Regulation is the difference between the secondary voltage at no load and at full load, expressed as a percentage. Talema defines it from the no-load (VNL) and full-load (VFL) secondary voltages; the nameplate voltage applies at rated load, and at partial load the output rises above it by an amount that depends on transformer size. [3]

Manufacturers' datasheets also express this through the short-circuit voltage (uk); for example, a 100 VA Block control and safety isolating transformer lists uk as 9.5%. [6] Hammond also asks designers to allow for the DC voltage rise caused by transformer regulation when choosing the capacitor voltage. [5] In your enquiry, state the load at which the nameplate voltage is required and the highest voltage you can accept at no load.

## Is a 50 Hz transformer the same as a 60 Hz transformer?

No; at the same voltage a lower frequency pushes the core closer to saturation, so a transformer built only for 60 Hz has limited use on a 50 Hz supply. According to Schneider Electric, a transformer rated 50 Hz or 50/60 Hz can be used at either frequency, while a 60 Hz-only unit can run at 50 Hz only if the applied voltage does not exceed about 83% of its rated voltage, and then with reduced output voltage and capacity. [7] That figure matches the ratio 50 / 60 ≈ 0.83.

Talema also notes that a 60 Hz toroidal transformer is around 20% smaller than its 50 Hz equivalent. [3] If the equipment will be sold for both supplies, write "50/60 Hz" in the enquiry. For what saturation does, see the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

## How do you specify temperature, insulation class and thermal protection?

These depend on where and how the transformer will run, so they should be stated explicitly. Talema designs its standard toroids for a 60–70 °C temperature rise at rated load. [3] Block's example datasheet gives insulation class B (130 °C), an ambient range of -20 °C to 40 °C, and notes that the unit is not short-circuit proof. [6]

- **Ambient temperature:** the highest temperature inside the enclosure or panel where the transformer will sit.
- **Insulation class:** the temperature the winding insulation must withstand, given on datasheets as a letter and °C. [6]
- **Thermal protection:** according to Talema these devices cut off the transformer on overheating; a one-shot thermal fuse opens once, while a thermal switch resets when it cools. [3]
- **Short-circuit behaviour:** whether the transformer must be short-circuit proof, and if not, where the protective fuse will go. [6]

## Which safety standard should you ask for?

The deciding factor is the product standard your equipment falls under; for the transformer itself the usual family is IEC 61558 (EN 61558 in Europe), and the enquiry should state which part is required. Datasheets show which parts a transformer is built to; Block's example lists EN 61558-2-2 and EN 61558-2-6. [6] Talema names EN 61558-1, -2-4 and -2-6 for its toroidal transformers. [4]

Rather than asking for "an isolated transformer", state the standard and part, the protection class and, if needed, the test voltage. Designing to a standard and being tested and certified to it are different things; if you need certification, raise it at the quotation stage.

## Custom laminated mains transformer production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008. As part of custom transformer and coil production for your project, laminated 50/60 Hz power transformers are made from 1 W to 10 kVA, and enquiries above that range are welcome. Quotes are given within 2 days at the latest and there is no minimum quantity; series production starts after a paid sample is approved, and lead time is stated in the quote. When you enquire, include:

- Primary voltage(s) and frequency: single or dual primary; 50 Hz or 50/60 Hz.
- For each secondary, the voltage, the current and the load at which that voltage is required.
- Load type: resistive, bridge or centre-tap rectifier with capacitor, relay or motor.
- Mounting and size: PCB, chassis or flying leads; maximum dimensions.
- Ambient temperature, required insulation class and thermal protection.
- The standard and part to meet; sample and series quantities.

The related products shown below are catalogue ferrite cores for high-frequency transformers and inductors, not finished transformers. For a general checklist see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), for the process see the [custom production page](https://www.ferritnuve.com/en/ozel-uretim), for a ring core see [toroidal transformer production](https://www.ferritnuve.com/en/ozel-uretim/toroid-trafo-imalati), or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Should I choose a toroidal or an EI transformer?

If stray field, weight and size matter, the toroid has the edge; Talema puts its stray field around 85–95 percent lower than a laminated transformer. [4] Because its switch-on current can be higher, Talema recommends an NTC thermistor in series with the primary or slow-blow fuses. [3] The decision is made together with mounting, fusing and nearby circuits.

### Why does a transformer feeding a capacitor-input rectifier need a higher VA rating?

With a capacitor-input filter the RMS current drawn from the secondary is larger than the DC load current. Using Hammond's bridge-rectifier ratio of I(DC) = 0.62 × I(AC), a 1 A DC load needs about 1 / 0.62 ≈ 1.6 A RMS from the secondary, and the VA rating must be based on that current. [5]

### Why does a mains transformer hum?

One source of hum is that steel changes its dimensions very slightly as it is magnetised (magnetostriction); Cleveland-Cliffs lists potential reduction of magnetostriction-related transformer noise among the benefits of some of its grades. [2] According to Talema, toroidal construction helps to dampen acoustic noise because the uniform winding leaves no air gaps in the core. [4]

## Technical sources

- [1] [Texas Instruments: Magnetic core characteristics (Magnetics Design, section 2)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [2] [Cleveland-Cliffs: CARLITE grain-oriented electrical steels, product data](https://www.clevelandcliffs.com/_assets/_55901e6ecec4b7127f2b520e9bb71227/clevelandcliffs/db/1190/10487/file/CLF_ProductData_CARLITE_052021.pdf).
- [3] [Talema: 12 steps for designing toroidal transformers](https://talema.com/12-steps-for-designing-toroidal-transformers/).
- [4] [Talema: Introduction to toroidal transformers](https://talema.com/introduction-to-toroidal-transformers/).
- [5] [Hammond: Design guide for rectifier use](https://www.hammfg.com/files/products/700/hammond-recitifier-guide.pdf).
- [6] [Block: USTE 100/2x12 control and safety isolating transformer, technical data](https://www.block.eu/en_EN/productversion/uste-1002x12).
- [7] [Schneider Electric: Can a 60 Hz transformer be used on a 50 Hz system?](https://www.se.com/us/en/faqs/FA174756/).
