# What is a toroidal inductor and how is it wound? Turns, wire and layout checklist

A toroidal inductor is a coil wound by passing wire through the centre hole of a ring-shaped core. Because the magnetic path is a closed ring and the winding can cover the whole circumference, the field stays largely inside the core and little flux strays outside. Each pass of the wire through the hole counts as one turn, and the same hole limits the wire thickness and the number of turns.

## What is a toroidal inductor and why use a toroid core?

A toroidal inductor is wound on a [toroid core](https://www.ferritnuve.com/en/sozluk#toroid-core), a ring-shaped core. According to Texas Instruments (TI), powdered-metal toroids with windings distributed uniformly around the entire core suit any inductor or flyback transformer application, with very low stray flux and EMI propagation. [1]

The reason is that the winding matches the air gap: TI states that, to minimise stray flux, the winding distribution must conform to the gap, and in a powder core the gap is distributed throughout the core. [1] A ferrite toroid with a cut gap cannot meet this; TI calls it a very bad choice because of large stray fields and radiated EMI. [1]

For choosing the core, see [ferrite toroid core selection](https://www.ferritnuve.com/en/blog/ferrite-toroid-core-selection) and [ferrite vs iron-powder toroids](https://www.ferritnuve.com/en/blog/ferrite-vs-iron-powder-toroids).

## How do you count turns on a toroid?

KEMET's rule for ring cores is explicit: turns are counted by the passes of the wire through the inner hole; windings on the outside do not count. [2] A wire passed once straight through is therefore one turn. [2]

Toroidal inductor calculations rest on this number: inductance follows L = N² × AL, the square of the turns. [1] Units, tolerance and a worked example are in [turns and inductance from the AL value](https://www.ferritnuve.com/en/blog/turns-and-inductance-from-al-value). Turns for a toroidal transformer are counted the same way, winding by winding.

## What is the difference between single-layer and multi-layer winding?

According to Magnetics, the turns of a single-layer winding are limited by the inside circumference of the core divided by the wire diameter. Its advantages are lower winding capacitance, more repeatable parasitics, good cooling and low cost; its disadvantages are reduced power handling and higher flux leakage. [3]

In Micrometals' tables for its own T68 size, AWG 20 wire fits 27 turns in a single layer and 60 as a full winding; for AWG 14 the figures are 12 and 16. [4] They apply only to that manufacturer's part size.

## How much of the centre hole can be filled, and what limits the wire size?

Magnetics defines the winding factor (fill factor) as the ratio of total conductor cross-section to the core window area. For toroids it varies from 20% to 60%, typically 35–40%; a “full winding” of 30–45% is normally a reasonable trade-off between using the window and manufacturing cost. [3] Up to about 65% is achievable, but only with expensive measures such as finishing each coil by hand once the residual hole is too small for the winding shuttle. [3]

Micrometals likewise bases its full-winding table on 45% of the toroid's inside diameter remaining. [4] It follows that about one fifth of the hole area (0.45² ≈ 0.20) stays open. Thicker wire quickly reduces the turns that fit.

## Should the winding be spread around the whole core or bunched in one area?

According to TI, the windings on a toroid should be distributed uniformly around the entire core. [1] Micrometals tests its toroids with an evenly spaced, full single-layer winding to minimise leakage effects, and notes that iron-powder cores tested with a few unevenly distributed turns read higher inductance than expected. [4]

If two samples with equal turns measure differently, check the layout first.

## Why do the core edges, the coating and wire tension matter?

According to TDK, the coating protects the edges and provides insulation. Thick wires on large toroids undergo high mechanical stress during winding, which can damage the wire insulation and the core coating and reduce the breakdown voltage. TDK therefore chamfers the edges of its toroids. [5]

The same document notes that high winding forces can lower the initial permeability, especially in high-permeability materials. [5] Pulling the wire tighter than necessary can therefore affect both insulation and inductance.

## How are two windings placed for a common-mode choke and for a coupled inductor?

Würth Elektronik distinguishes two layouts. In a bifilar winding the two wires are wound together, closely in parallel; coupling is excellent, but the proximity of the wires raises interwinding capacitance. In a sectional winding the windings sit in separate, spaced sections of the core; capacitance falls, some [leakage inductance](https://www.ferritnuve.com/en/sozluk#leakage-inductance) appears because coupling is lower, and the part is often larger. [6]

Winding the wires together suits parts that need tight coupling; a sectional layout suits a [common-mode choke](https://www.ferritnuve.com/en/blog/common-mode-choke-selection) whose leakage inductance is to serve as a differential-mode filter. [6]

## What should be measured after winding?

- **Inductance at a stated frequency:** Micrometals bases its AL values on 10 kHz and 1 mT peak flux density; measurements under other conditions give different results. [4] Record the measuring frequency with the result.
- **DC resistance:** According to Magnetics, the nominal [DC resistance](https://www.ferritnuve.com/en/sozluk#dc-resistance-dcr) of a single-layer winding is calculated from the mean length of turn (MLT). [3] With the values in Micrometals' T68 table (2.43 cm per turn, 0.333 mΩ/cm for AWG 20), 27 turns come to about 22 mΩ. [4]
- **Leakage inductance (two-winding parts):** In Würth's method one winding is short-circuited and the impedance of the other is measured. [6]

## When asking Artek for a core for a toroidal inductor

State the following in your request:

- Outside diameter, inside diameter, height and material mark of the core.
- Target inductance, measuring frequency and tolerance.
- Peak and RMS current, and any DC component.
- Number of windings, turns per winding and intended wire diameter.
- Insulation requirement and quantity.

The Artek catalog includes ferrite toroids (for example T 25 / 15 / 10 - CF199) and iron-powder toroids (for example T 106 - 26). It lists bare cores, not wound inductors, and does not state AL values; another manufacturer's winding table must not be applied to these parts. You can [browse the ferrite cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit) or [send Artek a request](https://www.ferritnuve.com/en/contact) with this information.

## Frequently asked questions

### Does a wire passed once straight through a toroid count as a turn?

Yes. Under KEMET's rule for ring cores, turns are counted by passes through the inner hole; a single pass is one turn. [2]

### Should a toroidal inductor always be wound in a single layer?

No. According to Magnetics, a single layer gives lower winding capacitance and good cooling but reduces power handling; a full winding at 30–45% fill is normally a reasonable trade-off. [3]

### What happens if the turns are bunched on one side of a toroid?

Stray flux increases and the inductance may measure higher than expected: TI asks for windings distributed uniformly around the entire core, and Micrometals notes that a few uneven turns read high. [1][4]

## Technical sources

- [1] [Texas Instruments: Inductor and flyback transformer design](https://www.ti.com/lit/ml/slup127/slup127.pdf).
- [2] [KEMET: ESD-R toroidal EMI cores for round cables, datasheet](https://yageogroup.com/content/datasheet/asset/file/KEM_E5001_ESD-R).
- [3] [Magnetics: Powder core calculations design guide](https://www.mag-inc.com/design/design-guides/powder-core-calculations).
- [4] [Micrometals: 2023 product catalog](https://s3.amazonaws.com/micrometals-production/filer_public/f4/da/f4da63c8-44fc-4d87-a290-bf3f5c8ae2de/micrometals_2023_catalog-final_122123.pdf).
- [5] [TDK: Toroids (ring cores), general information](https://www.tdk-electronics.tdk.com/download/531586/73928c3d18a19eefb58bf397e6c83a42/pdf-toroids-general-information.pdf).
- [6] [Würth Elektronik: ANP146, WE-CMDC common mode chokes application note](https://www.we-online.com/components/media/o868432v410%20ANP146a_WE-CMDC_EN.pdf).
