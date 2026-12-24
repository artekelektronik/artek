# What is a flat wire coil? Edgewise winding, flat wire vs round wire and DC resistance

A flat wire coil is a coil wound from copper conductor with a rectangular cross-section instead of round wire, used to carry high current with low DC resistance in a low profile. In an edgewise (helical) winding the strip is bent on its narrow edge and the turns stack up as a helix. Its limit is high-frequency current: because of skin and proximity effects, the AC resistance of a flat wire winding can be tens of times its very low DC resistance.

## What are flat copper wire and flat wire coils?

Flat copper wire is a conductor specified by width and thickness rather than by diameter, for example 6 × 1 mm. A flat wire coil is that conductor wound to a given opening, number of turns and lead shape. The turns sit close enough to touch, so the conductor is insulated; Vishay uses polyamide-insulated copper in one of its edge-wound series. [1]

The coil may or may not have a core. TDK's ERU 33 series combines a helical flat wire winding with a ferrite core, [2] while Vishay's IHDC series combines edge-wound flat wire with a powdered iron alloy core. [1] For how a coil behaves without a core, see the [air-core coil guide](https://www.ferritnuve.com/en/blog/what-is-an-air-core-coil).

## What is the difference between edgewise and flatwise winding?

The difference is which side of the strip it is bent on:

- **Edgewise (edge-wound, helical) winding:** The strip is bent on its narrow edge, its wide face stands perpendicular to the coil axis, and the turns stack on top of each other. The strip width sets the radial build of the coil and the strip thickness sets the height per turn.
- **Flatwise winding:** The strip is bent on its wide face. If the turns are wound over one another they form a spiral, like a roll of foil: the coil is as tall as the strip is wide, and every turn adds to the outer diameter.

A paper co-authored by Bourns finds that flat spiral and helix shapes perform best among solid-wire options; it adds that spirals have proximity effect issues and are more suitable for high-frequency planar transformers. [4]

## Why use flat wire instead of round wire?

- **Fill factor:** Round wires leave gaps between them. Bourns puts the unused space in the winding at 5% for flat wire and 30% for round wire. [3]
- **Low DC resistance:** More copper fits into the same volume. Vishay states that edge-wound flat wire achieves low [DC resistance](https://www.ferritnuve.com/en/sozluk#dc-resistance-dcr) and high current capacity. [1]
- **Low height:** TDK describes its helically wound ERU 33 series as very low profile with an extremely small footprint. [2]
- **Heat:** The Bourns paper notes that solid flat wire gives better thermal conductivity and DC resistance, but needs careful design optimization. [4] Cooling still matters: TDK writes that the choke may have to be connected to a cooling system to stay within its component temperature limit. [2]

## How do you calculate the DC resistance of a flat wire coil?

For a round edgewise coil, a first estimate uses the average radius: [4]

**R = ρ × 2π × N × Rav / (t × w)**

N is the number of turns, Rav is the inner radius plus half the strip width, t is the strip thickness and w is the strip width. TI gives the resistivity of copper as 1.724 × (1 + 0.0042 × (T − 20)) × 10⁻⁶ Ω·cm. [6]

**Example (hypothetical values):** a 12-turn edgewise coil with a 20 mm opening, wound from 6 × 1 mm strip.

- The average radius is 10 + 3 = 13 mm, the conductor length is 2π × 13 × 12 ≈ 980 mm and the cross-section is 6 mm².
- At 20 °C, R ≈ 1.724 × 10⁻⁸ × 0.980 / (6 × 10⁻⁶) ≈ 2.8 mΩ; at 100 °C it is 1.336 times that, about 3.8 mΩ.
- At 30 A DC the I²R loss is about 2.5 W at 20 °C and about 3.4 W at 100 °C.

Ignoring insulation, this coil is 12 mm tall. To fit 12 turns of round wire into the same height in a single layer, the wire has to be 1 mm in diameter; that coil has a resistance of about 17.4 mΩ at 20 °C, six times as much. In exchange, the flat wire coil has an outer diameter of 32 mm instead of 22 mm. Round wire with the same 6 mm² cross-section is about 2.76 mm in diameter: its DC resistance comes out similar, but 12 turns take up 33 mm of height. The gain comes from how the copper is arranged, not from the copper itself.

Leads and terminals are not included; the resistance of the finished coil is confirmed by measurement.

## What are the limits of flat wire coils?

**Skin and proximity effect.** According to TI, the penetration depth in copper at 100 °C is 0.024 cm, or 0.24 mm, at 100 kHz; when the layer thickness equals or exceeds it, AC resistance becomes high, especially with multiple layers. [5] Bourns counts the roughly 60% larger surface of flat wire at equal cross-section as an advantage against [skin effect](https://www.ferritnuve.com/en/sozluk#skin-effect). [3] That does not guarantee a low AC resistance in every design. In the Bourns paper, a 41-turn prototype with strip of about 8 × 0.58 mm on a ferrite core measured 12.4 mΩ at DC, while the AC resistance of its winding at 100 kHz was estimated at about 425 mΩ: roughly 34 times higher. [4]

Flat wire therefore suits inductors that carry a large DC current with a small ripple on top; TI likewise notes that a filter inductor with a small AC ripple can tolerate a much larger ratio of AC to DC resistance. [5] If most of the current is high-frequency, consider [litz wire](https://www.ferritnuve.com/en/blog/skin-effect-and-litz-wire). According to the same paper, litz wire has a fill factor of about 50% or less and a higher DC resistance. [4]

**Air gap.** Flux fringing from a core gap induces eddy currents in nearby conductors. Splitting one large gap into several small ones and moving the winding away from the gap reduces the AC loss; moving it away also shrinks the copper cross-section, so DC resistance rises. [4]

**Bending radius and tooling.** In edgewise winding the outer edge of the strip stretches and the inner edge is compressed. In the example coil, one turn measures 62.8 mm along the inner edge and 100.5 mm along the outer edge. The difference grows with a wider strip and a smaller opening; in a rectangular coil the corners are the most demanding spot. The smallest corner radius depends on the strip, its insulation and the tooling, and should be settled early in the design.

**Winding capacitance.** TI explains that a single-layer winding has very little end-to-end capacitance, while in windings wound back and forth in several layers the effect of the capacitance between layers is magnified. [5] A single-layer edgewise coil is favourable in this respect.

## Where are flat wire inductors used?

For its edge-wound IHDC series Vishay lists power factor correction (PFC), DC battery filters, DC/DC converters, high-current differential-mode chokes and inverters. [1] TDK positions the ERU 33 series as energy storage chokes for buck/boost stages in 48 V vehicle electrical systems and for DC-DC converters. [2] In designs with a core, saturation limits the current as well as temperature; see the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).

## Custom flat wire coil enquiries at Artek

The Artek catalog shows 23 [flat wire coil samples](https://www.ferritnuve.com/en/products?categories=YASSI-TEL): rectangular, round, square, oval and trapezoidal shapes, and flat wire on a toroidal core. The samples illustrate shape and lead options; for a coil made for your project, our technical team assesses the enquiry. Please state:

- Coil shape, dimensions of the opening, corner radius and maximum outer dimensions.
- Conductor width and thickness, insulation type, number of turns and winding direction.
- Lead direction and length; for drilled terminals, the hole diameter and position, and any plating required.
- Continuous (RMS) and peak current, ripple current and operating frequency.
- Target inductance and maximum DC resistance; if a core is used, its type and material.
- Working voltage, ambient temperature and cooling conditions.
- Sample quantity and expected series quantity, with a technical drawing if you have one.

To prepare, see the [custom inductor RFQ guide](https://www.ferritnuve.com/en/blog/custom-inductor-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Does flat wire have a lower resistance than round wire?

With the same cross-sectional area and conductor length, their DC resistance is the same. The advantage of flat wire is that more copper fits into the same height or winding window, which gives a lower DC resistance in a given volume. For high-frequency current the result depends on the winding arrangement and the core gap, and has to be calculated or measured separately.

### Is an edgewise coil the same as a helical coil?

For flat wire the two names usually describe the same structure: the strip is bent on its narrow edge and the turns stack along the axis. Since helical on its own can also describe a coil of round wire, it is clearer to write edgewise in an enquiry and give the strip dimensions with it.

### Can I request a flat wire coil without a technical drawing?

Yes. Without a drawing, you can give the overall dimensions of the coil, the width and thickness of the wire, the number of turns and the quantity. A photo or a dimensioned sketch showing the lead direction and any holes also helps the assessment.

## Technical sources

- [1] [Vishay: IHDC-1107BB-x0 high current inductor, edge-wound flat wire (document 34701)](https://www.vishay.com/docs/34701/ihdc-1107bb-x0.pdf).
- [2] [TDK: ERU 33 high current flat wire inductors (B82559A series)](https://www.tdk-electronics.tdk.com/inf/30/db/ind_2008/b82559_a033.pdf).
- [3] [Bourns: Advantages of flat wire inductors for high frequency, high current designs](https://www.bourns.com/docs/technical-documents/technical-library/inductive-components/application-notes/bourns_ic046_flatwire_inductor_appnote.pdf).
- [4] [Bourns: Analytic design of flat-wire inductors for high-current and compact DC-DC converters](https://bourns.com/docs/technical-documents/technical-library/inductive-components/publications/analytic_design_of_flat-wire_inductors_for_high-current_and_compact_dc-dc_converters.pdf).
- [5] [Texas Instruments: Magnetics Design 3 — Windings (SLUP125)](https://www.ti.com/lit/ml/slup125/slup125.pdf).
- [6] [Texas Instruments: Inductor and flyback transformer design (SLUP127)](https://www.ti.com/lit/ml/slup127/slup127.pdf).
