# What is ferrite? What it is made of, how it is produced, and hard vs soft ferrite

Ferrite is a magnetic ceramic made by combining iron oxide with the oxides of metals such as manganese, zinc or nickel and firing the mixture at high temperature. Unlike a metal it has a high electrical resistivity, which is why it is used as the core of transformers and inductors that work at high frequency. Soft ferrite is a core material; hard ferrite is a permanent-magnet material.

## What is ferrite made of?

The main raw material of ferrite is iron oxide (Fe2O3). According to Magnetics, it is mixed with oxides or carbonates of one or more metals such as manganese, zinc, nickel or magnesium. [2] Ferroxcube gives the general composition of soft ferrites as MeFe2O4, where Me stands for one or several of these metals. [1]

The two most common combinations are: [1]

- **Manganese-zinc (MnZn):** iron oxide with manganese and zinc.
- **Nickel-zinc (NiZn):** iron oxide with nickel and zinc.

The choice between them is covered in the [MnZn vs NiZn ferrite guide](https://www.ferritnuve.com/en/blog/mnzn-vs-nizn-ferrite), and markings such as CF139 in the [CF ferrite material codes guide](https://www.ferritnuve.com/en/blog/cf-ferrite-material-codes).

Ferroxcube describes ferrite as a dark grey or black ceramic that is very hard, brittle and chemically inert. It consists of small crystals, typically 10 to 20 µm in size. [1]

## How is ferrite made?

Ferrite production is a ceramic process: a powder is prepared, shaped and fired in a kiln. Ferroxcube describes these steps for its own soft ferrites: [1]

- **Weighing and mixing:** Metal oxides or carbonates are weighed out to the required composition and mixed until uniform.
- **Calcining (pre-sintering):** The mixture is heated to about 1000 °C; a solid-state reaction takes place and ferrite is already formed at this stage.
- **Milling and granulation:** The material is milled to a specific particle size, a little organic binder is added, and spray-drying turns the slurry into granules.
- **Pressing:** The granules are compressed in a die. The resulting “green” part is still very fragile. Long rods and tubes can be extruded instead.
- **Sintering:** The part is fired at 1150 to 1300 °C, depending on the grade, and gains its final magnetic properties.
- **Grinding:** Where a tighter tolerance or a smooth mating face is needed, the part is ground, usually with diamond-coated wheels.

The die sets a limit too. Fair-Rite explains that dry pressing compacts the powder along one axis only, so details that do not lie along that axis need extra machining or a different forming method. [4] For a non-standard core shape, the direction of holes, slots and steps should therefore be discussed at the start.

## How does shrinkage in the kiln affect dimensions?

Ferrite shrinks considerably during sintering. Magnetics puts the linear shrinkage at 10 to 20% of the pressed dimensions and the resulting final tolerance at 1 to 4%. [3] Ferroxcube states that dimensions are typically within 2% of nominal. [1]

**Example (hypothetical values):** a ring core should have a fired outer diameter of 25 mm, and the linear shrinkage is 17%.

- Pressed diameter = 25 / (1 − 0.17) ≈ 30.1 mm.
- If the shrinkage is 18% instead of 17%, the diameter becomes 30.12 × 0.82 ≈ 24.7 mm; one percentage point moves the dimension by 0.3 mm.
- A ±2% tolerance on 25 mm is ±0.5 mm, so the part may arrive anywhere between 24.5 and 25.5 mm.

For the buyer this means:

- Choose bobbins, housings and clips against the maximum and minimum dimensions in the data sheet, not the nominal size.
- Mark critical surfaces separately on the drawing. According to Magnetics, dimensions that can be machined after firing can be held to tighter tolerances. [3]
- Inductance varies as well: Magnetics gives a production range of ±20% to ±30% for ungapped ferrite cores, while an air gap machined into the core tightens the AL tolerance. [3]

## Why is ferrite brittle?

Ferrite is a ceramic and behaves like one. TDK states that ferrite cores are sensitive to shock, fast temperature changes and tensile load; high cooling rates under ultrasonic cleaning and high static or cyclic loads can cause cracks. [5]

In assembly this comes down to heating rate and choice of adhesive. Magnetics warns that ferrites will crack if temperature changes exceed 5 to 10 °C per minute. It also asks for an adhesive whose coefficient of thermal expansion matches the ferrite, because the cracks that otherwise form degrade the core properties. [3]

## What does high resistivity do at high frequency?

A changing magnetic field drives [eddy currents](https://www.ferritnuve.com/en/sozluk#eddy-current) inside a conductive core and heats it. The higher the resistivity, the weaker these currents are; Magnetics attributes the advantage of ferrites over other magnetic materials to high resistivity and low eddy current losses. [2] Ferroxcube gives a bulk resistivity of 0.1 to 10 Ωm for MnZn ferrites and 10⁴ to 10⁶ Ωm for NiZn ferrites, and attributes it to an isolating layer between the crystals. [1]

The value TDK gives for copper is about 1.72 × 10⁻⁸ Ωm. [5] The resistivity of a 1 Ωm MnZn ferrite is therefore about 58 million times that of copper.

There are two practical results:

- Ferrite can be used up to very high frequencies without being divided into thin laminations, as magnetic metals normally have to be. [1] At 50 Hz, the [laminated mains transformer](https://www.ferritnuve.com/en/blog/laminated-mains-transformer) is a separate solution.
- According to TDK, eddy current losses between 1 kHz and 2 MHz can practically be disregarded, except in cores with a large cross-section. [5]

## What is the difference between hard and soft ferrite?

Hardness here is magnetic, not mechanical; both types are ceramics. The difference is what happens once the field is removed.

- **Hard ferrite:** Its magnetism is essentially permanent. [6] Magnetics classes permanent magnets as “hard” magnetic materials for this reason. [3]
- **[Soft ferrite](https://www.ferritnuve.com/en/sozluk#soft-ferrite):** It is magnetised by the current in a winding and can be driven back and forth along its B-H curve. This is what makes it usable in transformers and inductors. [3]

Fair-Rite notes that naturally occurring magnetite (Fe3O4) is itself a weak hard ferrite. [6] When cores, inductors and transformers are discussed, soft ferrite is meant; the [guide to what a ferrite core is](https://www.ferritnuve.com/en/blog/what-is-a-ferrite-core) explains what the finished part does.

## What does the Curie temperature mean for ferrite?

The [Curie temperature](https://www.ferritnuve.com/en/sozluk#curie-temperature) is the temperature at which ferrite loses its magnetic properties. According to TDK, the relative permeability drops to 1 above it, and the properties return once the temperature falls below it again. [5] Magnetics gives a range of 120 to 300 °C when discussing MnZn ferrites and points out that the insulating coating on a core can be ruined long before that temperature is reached. [3] For design, use the figure in the data sheet of the material itself.

## Custom ferrite-core transformers and inductors at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008; SMPS and high-frequency ferrite transformers, common-mode chokes, and toroid and rod inductors are produced to the customer's specification. A quote is given within 2 days at the latest; series production starts after a paid sample is approved. If you are only looking for a ferrite part in a special size, our technical team will assess the enquiry. Please state:

- Application and operating frequency.
- Voltage, current and any DC component; for inductors, the target inductance and its tolerance.
- Core shape, dimensions, material code and manufacturer, if known.
- Critical dimensions and acceptable tolerances.
- Ambient temperature and mounting method.
- Sample quantity and the expected series quantity.

To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Is ferrite a metal?

No, ferrite is a ceramic. It contains metals such as iron, manganese, zinc or nickel, but in the form of oxides. That is why, unlike a metal, it is brittle and has a high electrical resistivity.

### Does ferrite conduct electricity?

Only slightly; electrically it behaves like a semiconductor. NiZn ferrites have a much higher resistivity than MnZn ferrites. Because ferrite does not count as a full insulator, the insulation between winding and core is designed separately.

### Can a ferrite core be cut or drilled afterwards?

Ferrite can be machined after firing, but it is difficult because the material is very hard and brittle; manufacturers usually grind it with diamond-coated wheels. Cutting or drilling without suitable equipment can crack the core. If a different dimension or an air gap is needed, it is better to specify it when ordering.

### Who made the first soft ferrite?

According to Fair-Rite, J. L. Snoek of the Philips Research Laboratories in the Netherlands succeeded in 1945 in producing a soft ferrite for commercial applications. The first parts came in a few shapes and sizes, mainly for inductors and antennas.

## Technical sources

- [1] [Ferroxcube: Soft ferrites and accessories data handbook, introduction to soft ferrites](https://www.ferroxcube.com/en-global/download/download/11).
- [2] [Magnetics: Learn more about ferrite cores](https://www.mag-inc.com/Products/Ferrite-Cores/Learn-More-about-Ferrite-Cores).
- [3] [Magnetics: Frequently asked questions booklet](https://www.mag-inc.com/Media/Magnetics/File-Library/Product%20Literature/General%20Information/3MagneticsFAQ.pdf?ext=.pdf).
- [4] [Fair-Rite: Forming](https://fair-rite.com/forming/).
- [5] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [6] [Fair-Rite: History of ferrite](https://fair-rite.com/history-of-ferrite/).
