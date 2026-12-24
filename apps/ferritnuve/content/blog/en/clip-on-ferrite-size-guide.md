# Clip-on ferrite size guide: which ferrite core fits which cable?

A clip-on ferrite is sized by measuring the cable's outer diameter and asking for the nearest inner diameter that is not smaller than it; a 7 mm cable needs an inner diameter of at least 7 mm, not 6 mm. If the cable is to pass through the core twice, the inner diameter must be at least twice the cable diameter. Size decides whether the part fits; how much noise it removes depends on the core length, the material and the noise frequency.

## How do you measure the outer diameter of a cable?

Clip-on ferrite, snap-on ferrite core and cable noise suppressor are names for the same part; how it works is explained in the [ferrite ring guide](https://www.ferritnuve.com/en/blog/what-is-a-ferrite-ring). Before measuring, switch the equipment off and unplug the cable; do not strip the jacket.

- **With a caliper:** Measure over the jacket where the ferrite will sit, without squeezing it. Take several readings around the cable and note the largest.
- **Without a caliper:** Wrap a strip of paper around the cable, measure the circumference and divide by 3.14. A circumference of 22 mm means a diameter of 22 / 3.14 ≈ 7.0 mm.
- **For a bundle:** Measure the widest point of the whole bundle that will pass through, not a single cable.
- **For a flat cable:** Width and thickness are needed instead of a diameter; see the [flat cable ferrite guide](https://www.ferritnuve.com/en/blog/flat-cable-ferrite-selection).

## How much larger than the cable should the inner diameter be?

In its table of snap-on cores, Fair-Rite gives a maximum cable diameter for each part, and that value is practically the same as the core's inner diameter: the part with a 6.3 mm inner diameter is for cables up to 6.3 mm, and the 12.75 mm part for cables up to 12.7 mm. [1] The opening cannot be smaller than the cable, but a large clearance is not required either.

Murata recommends selecting a core with the smallest inner diameter and the widest cross-section possible. [3] Together these give the rule: the smallest inner diameter the cable fits into. If the cable falls between two sizes, take the larger one; a clip that closes only by crushing the jacket is the wrong size.

Do not confuse the outer size with the inner diameter when ordering. The case of Fair-Rite's snap-on part with a 6.3 mm inner diameter is about 20 mm wide and 39.5 mm long. [1]

## Clip-on ferrite sizes by cable diameter: one manufacturer's example

The values below belong to Fair-Rite's snap-on parts in its 31 material; the impedances are typical values for a single pass. [1] They cannot be transferred to another brand's part of the same diameter.

- **Cable up to 4.1 mm:** 23 mm long; 164 Ω at 100 MHz.
- **Cable up to 4.9 mm:** 172 Ω at 25 mm long, 324 Ω at 36.2 mm long with a thicker body.
- **Cable up to 6.3 mm:** 39.5 mm long; 315 Ω.
- **Cable up to 8.7 mm:** 39.4 mm long; 256 Ω.
- **Cable up to 9.85 mm:** 39.5 mm long; 239 Ω.
- **Cable up to 12.7 mm:** 39.5 mm long; 265 Ω.
- **Cable up to 18 mm:** 47.5 mm long; 388 Ω.

The list shows that impedance can differ by almost a factor of two even for the same cable diameter. “A clip-on ferrite for a 5 mm cable” is therefore an incomplete description; the length should be stated as well.

## How does core length affect impedance?

According to Fair-Rite, length is the most significant of the three core dimensions (outer diameter, inner diameter, length): doubling the length also doubles the [impedance](https://www.ferritnuve.com/en/sozluk#impedance). If the same increase in volume is made by changing the outer or inner diameter, the impedance rises by only about 40%. [2] Where there is room along the cable, ask for a longer part rather than a wider one.

## What inner diameter do you need to pass the cable through twice?

A cable that runs straight through the core counts as one turn. [5] Two cables of equal diameter fit side by side in a round opening only if the opening is 2 times the cable diameter, and three only if it is about 2.15 times. This is the geometric minimum; leave some margin in practice.

**Example:** a 7 mm cable needs an inner diameter of at least 7 mm for one pass; in the Fair-Rite table that means the 8.7 mm part. Two passes need 2 × 7 = 14 mm; 12.7 mm is not enough, and the next suitable part is the 18 mm one. [1]

- 8.7 mm part, one pass, 1 MHz: 23 Ω. [1]
- 18 mm part, one pass, 1 MHz: 32 Ω. [1]
- 18 mm part, two passes: since impedance is proportional to the square of the number of turns, [2] roughly 4 × 32 = 128 Ω at low frequency.

The gain does not last at high frequencies. In Fair-Rite's graph for a cable core in its 43 material, the impedance peaks at about 300 MHz with one turn, slightly below 50 MHz with two and below 30 MHz with three; at 300 MHz one turn gives a higher impedance than two or three. [2] Extra turns make sense when the problem is at low frequency.

## Which material suits which frequency range?

Two clips of the same size can be made of different materials. Fair-Rite suggests these ranges for its own materials: 1–300 MHz for 31, 20–300 MHz for 43, 44 and 46, and 200 MHz and above for 61. [2] It adds that the noise frequency need not be known exactly; an approximation is enough to select the material. [2] For the material families see [MnZn vs NiZn ferrite](https://www.ferritnuve.com/en/blog/mnzn-vs-nizn-ferrite), and for a step-by-step assessment the [cable ferrite selection guide](https://www.ferritnuve.com/en/blog/cable-ferrite-selection).

## Clip-on ferrite or solid ring?

According to Fair-Rite, split cores are used when the cable end cannot easily be disconnected, and the air gap between the two halves lowers the impedance at low frequencies. [5] Two parts the same manufacturer lists as equivalents put numbers on the difference: the 6.3 mm snap-on part has 20 Ω at 1 MHz [1] and its solid counterpart 46 Ω, while at 100 MHz they are almost equal at 315 Ω and 322 Ω. [1][4]

If the connector is already fitted and the noise is at tens of megahertz or above, a clip-on part is the practical choice. If the cable has not been terminated yet and the problem lies around a few megahertz, a solid ring is the better fit.

## Where does the clip go, and how is it closed?

Murata writes that the effective place for a ferrite bead is directly next to the noise source or at the contact point of the interface cable. [6] That is also the starting point for a cable clip: fit it close to the connector of the equipment that generates the noise, then try the other end to compare the result.

- All conductors of the cable should pass through the same opening; Fair-Rite explains that the fields of the currents then cancel and common-mode noise is attenuated. [2]
- Clean the mating surfaces of the two halves before closing the clip. [5]
- Check that there is free space next to the connector for the length and width of the clip.

## Requesting clip-on ferrites from the Artek catalog

For round cables, the Artek catalog lists clip-on parts under the name “Round Plastic Cable Cores” in 6, 7, 9, 10, 11, 13, 13.5 and 14.5 mm sizes. The size in the name is for pre-selection; confirm the exact inner diameter, the length and the impedance data at the quotation stage. The Fair-Rite values in this guide do not apply to the parts in the catalog. In your enquiry, please state:

- The measured outer diameter of the cable or bundle, and how many times it will pass through.
- The connector diameter and whether the connector can be removed.
- The length and width available for the clip.
- The approximate noise frequency, if known, and the type of equipment.
- The quantity required and, if there is one, a photo or part number of the existing part.

You can [browse the round cable ferrites](https://www.ferritnuve.com/en/products?categories=Ferrit&productTypes=YUVARLAK) in the catalog or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) with your measurements. [EMI power filters](https://www.ferritnuve.com/en/products?categories=PEM) for the mains input are a separate product group. For a size that is not in the catalog, our technical team will assess your enquiry.

## Frequently asked questions

### Does a clip-on ferrite work if its inner diameter is larger than the cable?

Yes, the cable still passes through the core, so the impedance is there even if the opening is not filled. For the same outer size, however, a larger inner diameter leaves less ferrite cross-section and lowers the impedance. The clip can also slide along the cable, which is why the smallest inner diameter that fits is preferred.

### What size clip-on ferrite fits a 7 mm cable?

For a single pass, choose the nearest size with an inner diameter of at least 7 mm. If the cable measures exactly 7 mm and the manufacturer's drawing does not state a tolerance for the inner diameter, the next size up is safer. If the cable is to pass through twice, an inner diameter of at least 14 mm is needed.

### Does the connector diameter matter when choosing a clip-on ferrite?

A clip-on part closes around the cable, so the connector does not have to pass through the opening and the cable sets the inner diameter. With a solid ring that is threaded on after the connector is fitted, the opening must be larger than the connector. That can lead to a ring that is wider than the cable needs.

## Technical sources

- [1] [Fair-Rite: Round cable Snap-It cores in 31 material, size and impedance table](https://fair-rite.com/product-category/suppression-components/round-cable-snap-it-core/lower-broadband-frequencies-1-300-mhz-31-material-round-cable-snap-its/).
- [2] [Fair-Rite: How to choose ferrite components for EMI suppression](https://fair-rite.com/wp-content/uploads/2023/06/How-to-Choose-Ferrite-Components-for-EMI-Suppression.pdf).
- [3] [Murata: Basics of noise countermeasures, lesson 8 — ferrite cores](https://article.murata.com/en-us/article/basics-of-noise-countermeasures-lesson-8).
- [4] [Fair-Rite: Solid round cable core 2631540002](https://fair-rite.com/product/round-cable-emi-suppression-cores-2631540002/).
- [5] [Fair-Rite: 75 material for low-frequency EMI suppression](https://fair-rite.com/wp-content/uploads/2023/06/75-material-for-Low-Frequency-EMI-Suppression-Demystified.pdf).
- [6] [Murata: How do I make effective use of a ferrite bead? (FAQ)](https://www.murata.com/en-us/support/faqs/emc/emifil/char/0001).
