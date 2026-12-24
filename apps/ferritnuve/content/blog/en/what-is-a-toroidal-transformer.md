# What is a toroidal transformer? Advantages, inrush current, mounting and applications

A toroidal transformer is a transformer whose windings are spread around a ring-shaped core; in the mains-frequency type, the core is made by winding a strip of silicon steel into a ring. It is usually smaller, lighter and quieter than an E-I laminated transformer of the same rating and spreads less magnetic field around it. The price is a high inrush current when power is first applied, and the fuse and mounting are planned accordingly.

## How is a toroidal transformer built and how does it work?

A toroidal transformer works by electromagnetic induction like any other; power is transferred from the primary winding to the secondary. [1] The principle is explained in [how a transformer works](https://www.ferritnuve.com/en/blog/how-a-transformer-works). This guide covers the steel-core toroidal transformer that runs at 50/60 Hz.

The difference is in the construction. The core is tightly wound, spot welded and annealed, then coated with epoxy resin or insulated with Mylar tape. The uniform winding leaves no air gaps and no loose sheets to vibrate. Because the windings are spread symmetrically over the entire core, the wire length is short. [1]

The magnetic flux runs in the rolling direction of the grain-oriented steel, which allows operation at a higher flux density. [1] E-I, C-core and toroidal types are compared in the [laminated mains transformer guide](https://www.ferritnuve.com/en/blog/laminated-mains-transformer).

## What are the advantages of a toroidal transformer?

The figures below are typical values given by Talema, a manufacturer of toroidal transformers; the values of a particular transformer must be read from its own datasheet.

- **Size and weight:** Short wire length, high flux density and cooling of the windings along the core surface make the transformer smaller and lighter. [1]
- **Efficiency:** Typically 90–95% for toroidal transformers and below 90% for E-I laminated ones. Fewer turns or a smaller core cross-section are enough, so losses fall. [1]
- **Low stray field:** The stray magnetic field is roughly 85–95% lower than that of conventional laminated transformers. [1] The difference matters when sensitive electronics are nearby.
- **Low hum:** The absence of loose sheets and the low magnetostriction of the steel reduce hum; any sound heard at switch-on fades within a few seconds. [1] For the causes of the sound, see [why transformers hum](https://www.ferritnuve.com/en/blog/why-transformers-hum).
- **Low no-load loss:** Iron loss in the core is typically 1.1 W/kg at 1.7 T and 50 Hz, so the magnetizing current and no-load loss stay small. [1]
- **Dimensional flexibility:** Cores can be produced in virtually any diameter or height. [1] The transformer can therefore be designed low and wide or narrow and tall.

## Why is the inrush current of a toroidal transformer high?

Because a toroidal core has no air gap, the magnetization left after switch-off can be much more pronounced than in an E-I core. If power is removed at an unfavourable moment, a strong remanence stays in the core; when power returns, the current peak may be as high as the peak primary voltage divided by the DC resistance of the primary. [2]

**Worked example (hypothetical values):** Take a 300 VA transformer with a 230 V input and a primary resistance of 5 Ω. The full-load current is 300 / 230 ≈ 1.3 A. The peak of the voltage is 230 × 1.414 ≈ 325 V, so the upper limit of the inrush current is 325 / 5 = 65 A. The resistance of the supply and wiring lowers the real value.

The outcome depends on the point in the mains cycle at which power is applied: sometimes the transformer starts without a problem, sometimes it blows the fuse. The overload rarely lasts longer than half a cycle. [3] Possible measures are:

- Using a slow-blow (time-delay) fuse in the supply line. [2][3]
- Using a time-delayed circuit breaker or a soft-start circuit. [3]
- Adding an NTC thermistor in series with the primary. [2]
- Reducing the residual magnetization by design; one way is to introduce a gap in the core. [2]

## How is a toroidal transformer mounted? The shorted-turn warning

Standard mounting up to 1000 VA uses a metal centering washer and a single screw or bolt. A resin-potted centre, pressure-less mounting plates, a plastic or metal housing, PCB mounting and DIN-rail mounting are the other options. [1] In Hammond's 182 series, for example, models of 160 VA and below come with two rubber insulating pads and a metal centering washer; in units over 225 VA the centre is potted for strength. [3]

The most important rule is not to join the two ends of the bolt through the core with a conductive path. If the bolt touches the chassis at the bottom and a metal cover at the top, a closed loop forms around the core. Every turn linked to the core flux has the volts per turn induced in it. [4] The loop behaves like a shorted single-turn secondary, carries a high current and heats up. Only one end of the bolt should be connected to the metal chassis; insulation or sufficient clearance must be left between the other end and the cover.

The ambient temperature and the ability of the mounting place to remove heat must also be considered when choosing the size; there are standard toroidal transformers designed for a temperature rise of 60–70 °C at nominal load. [2] See [why transformers get hot](https://www.ferritnuve.com/en/blog/why-transformers-get-hot).

## Where are toroidal transformers used?

Manufacturer examples include general-purpose power supplies, audio and video equipment, isolation transformers for medical equipment, inverters and chargers, welding machines and three-phase industrial power. [1] What isolation does and does not provide is explained in [what is an isolation transformer](https://www.ferritnuve.com/en/blog/what-is-an-isolation-transformer).

## Toroidal core or E-I laminations: which one fits?

- **A toroidal core** stands out when space and weight are limited, when nearby circuits would be affected by stray field or when hum is unwanted. [1] The inrush current has to be taken into account from the start.
- **An E-I laminated core** can be considered where inrush current is a problem, because its remanence is less pronounced than that of a toroid. [2] The size and stray-field limits must allow it.

## Custom toroidal transformer production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008. 50/60 Hz toroidal transformers are produced to your specification from 1 W to 10 kVA; laminated transformers and isolation transformers are also part of the production range. A quote is given within 2 days at the latest and there is no minimum quantity; series production starts after a paid sample is approved. Details are on the [toroidal transformer production page](https://www.ferritnuve.com/en/ozel-uretim/toroid-trafo-imalati). So that our technical team can assess your enquiry, please state:

- Input voltage and frequency; voltage and current of every output.
- Total power (VA) and the type of load (resistive, rectifier, motor).
- Size and weight limits, mounting style.
- Any special requirement on stray field, hum or inrush current.
- Insulation requirement and the applicable standard.
- Sample quantity and the expected series quantity.

To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Why does a toroidal transformer blow the fuse?

When power is first applied the core can saturate briefly, and the current is then limited almost only by the low DC resistance of the primary winding. The peak depends on the point in the mains cycle at which power is applied, which is why the fuse blows sometimes and not at other times. A slow-blow fuse, a time-delayed circuit breaker or a soft-start circuit reduces the problem.

### Is a toroidal transformer more efficient than a laminated one?

By typical figures, yes: 90–95% is given for toroidal transformers and below 90% for E-I laminated ones. For an exact comparison, look at the no-load and load losses in the datasheets of two transformers of the same rating.

### Why can the mounting bolt of a toroid cause a short circuit?

If both ends of the bolt through the core touch the metal chassis or cover, a closed conducting loop forms around the core. The loop behaves like a shorted single-turn secondary and carries a high current. Only one end of the bolt should be connected to the chassis.

### Are a toroidal transformer and a toroidal inductor the same thing?

No. In a toroidal transformer, power is transferred from one winding to another on a shared core. A toroidal inductor is used to store energy or suppress interference and often has a single winding. What they share is the ring-shaped core.

## Technical sources

- [1] [Talema: Introduction to toroidal transformers](https://talema.com/introduction-to-toroidal-transformers/).
- [2] [Talema: 12 steps for designing toroidal transformers](https://talema.com/12-steps-for-designing-toroidal-transformers/).
- [3] [Hammond Manufacturing: 182 series toroidal transformer datasheet](https://www.farnell.com/datasheets/2239258.pdf).
- [4] [Texas Instruments: Magnetics design for switching power supplies, Section 1 (SLUP123)](https://www.ti.com/lit/ml/slup123/slup123.pdf).
