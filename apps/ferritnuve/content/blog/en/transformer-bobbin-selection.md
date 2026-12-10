# What is a transformer bobbin (coil former)? Core fit, pins, winding area and insulation

A transformer bobbin, or coil former, is the plastic part of a ferrite-core transformer that the windings are wound on; the centre leg of the core passes through it, and its pins connect the winding ends to the printed circuit board. Each bobbin is made for one core shape and size; its horizontal or vertical mounting, pin layout, winding area and material class are stated separately in the datasheet. In mains-isolated transformers the insulation distances also come out of that winding area.

## What are the parts of a bobbin?

The [bobbin](https://www.ferritnuve.com/en/sozluk#bobbin-coil-former) (coil former) in TDK's ETD 39/20/13 document has four parts: a tube with the hole for the centre leg, flanges that bound the winding on both sides, the winding space between them, and the pin rows underneath. [1] According to TDK, excessive winding force may break the flanges or squeeze the tube so that the cores no longer fit. [1]

## Why does a bobbin belong to one core size?

Because its dimensions follow those of the core. An [ETD core](https://www.ferritnuve.com/en/sozluk#etd-core) example: in TDK's ETD 39/20/13 drawing the centre leg diameter is at most 12.8 mm and the window depth of one half at least 14.2 mm; the coil former in the same document has a hole of at least 13.1 mm and a length of at most 28.4 mm. [1] Two halves give a window of 2 × 14.2 = 28.4 mm, so the former is dimensioned to just fit it. The winding width between the flanges is at least 25.7 mm [1]; about 2.7 mm of the window length goes to the flanges. These dimensions belong to TDK's own core and former; for a core of the same name from another maker, use that maker's drawing. Choosing core and bobbin together is covered in the [SMPS transformer core and bobbin selection guide](https://www.ferritnuve.com/en/blog/smps-transformer-core-and-bobbin-selection).

## What is the difference between a horizontal and a vertical bobbin?

The difference is the direction of the core's magnetic axis relative to the board. TDK lists the E 25/13/7 (EF 25) coil former with the magnetic axis horizontal or vertical; both versions have 10 pins and the same winding cross-section, 61 mm². [2]

What changes is the footprint: in the drawings the pin rows are 20.32 mm apart on the horizontal version and 12.7 mm on the vertical one, and the former is at most 17.8 mm high horizontal and 26 mm vertical. [2] A vertical bobbin takes less board area and is taller in exchange.

## How do pin count and pin pitch match the PCB?

The pin layout of the bobbin is the hole layout of the board. TDK's ETD 39/20/13 former has 16 pins in two rows of eight: pin pitch 5.08 mm, rows 30.48 mm apart, 0.8 mm square pins and a recommended hole of 1.6 mm. [1] TDK gives this arrangement as a drilling recommendation and asks that the positioning tolerance of the drilling be allowed for by a larger hole diameter. [1]

## How much wire fits in the winding area?

TDK gives the maximum number of turns as N = AN × fCu / Awire: AN is the winding cross-section of the coil former (178 mm² for the ETD 39/20/13 former) and fCu the copper space factor, about 0.55 for 0.05 mm wire. [1][3]

The bobbin itself uses part of the core window. In Texas Instruments' ETD34 example, the window area falls from 1.89 cm² to 1.23 cm² and the breadth from 2.36 cm to 1.5 cm once the bobbin and the creepage allowance are deducted. [4] Litz wire reduces the copper area further [4]; see the [skin effect and litz wire guide](https://www.ferritnuve.com/en/blog/skin-effect-and-litz-wire).

## How does the bobbin change in a mains-isolated transformer?

According to Würth Elektronik, clearance is the distance through air and creepage the distance along the surface of the material; creepage is determined by the working voltage, the pollution degree, the insulation grade (basic, supplementary, reinforced) and the material group (CTI). [5] The same source shows an extended rail bobbin and shelf (margin) tape increasing the distance from the secondary pins to the primary winding, as well as a two-section bobbin and triple-insulated wire on the secondary. [5]

The difference shows in the data: TDK's E 25/13/7 coil former for SMPS transformers with line isolation has a winding cross-section of 56.9 mm², an average length of turn of 69.2 mm and 9 pins; the other formers for the same core have 61 mm², 50 mm and 10 pins. [2]

## How do you read the bobbin material and temperature class?

TDK states the material of the ETD 39/20/13 coil former as glass-fibre-reinforced polyterephthalate, with a flammability rating of UL 94 V-0. The insulation class to IEC 60085 depends on the ordering code: one version is class F (maximum operating temperature 155 °C), the other class H (180 °C). [1] These values apply to that former only; for another bobbin, check its own datasheet.

## How are the core halves held on the bobbin?

For ETD 39/20/13, TDK lists a yoke of 0.4 mm stainless spring steel; two are required per set. [1] Ferroxcube lists the holder for the same ETD39 size as a clip. [6]

TDK advises clamping the cores with the mounting assemblies belonging to the coil former; if adhesive is used, the centre post must stay free of it. [3]

## When asking Artek for a bobbin

State the following in your enquiry:

- Core shape and exact size.
- Horizontal or vertical mounting, and the permitted height.
- Pin count, pin pitch and row spacing; the PCB hole drawing if available.
- Number of sections, the winding area needed and the wire type.
- The applicable standard and the insulation construction (margin tape, triple-insulated wire).
- Temperature class, whether clips or yokes are needed, and quantity.

The Artek catalog lists EE, ETD and UU ferrite cores (for example ETD 39 / 20 / 13- CF139 and EE 42 / 21 / 15 - CF139), but it does not list bobbins. The catalog does not state the pin layout, winding area or material class of a bobbin that fits these cores; ask for the bobbin together with the core, in the same enquiry. You can [browse the ferrite cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit) or [send Artek a request](https://www.ferritnuve.com/en/contact) with this list. If you need a wound part, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide).

## Frequently asked questions

### What material is a ferrite core bobbin made of?

TDK lists its ETD 39/20/13 and E 25/13/7 coil formers in glass-fibre-reinforced polyterephthalate, rated UL 94 V-0, in insulation class F (155 °C) or H (180 °C). [1][2]

### Is the pin pitch of a bobbin standard?

Go by the hole arrangement in the bobbin drawing. TDK's ETD 39/20/13 and E 25/13/7 coil formers have a pin pitch of 5.08 mm, but the row spacing depends on the former and on the horizontal or vertical version. [1][2]

### Is margin tape still needed when triple-insulated wire is used?

According to Texas Instruments, triple-insulated wire satisfies the insulation thickness requirement and eliminates the creepage requirement. [4] The standard that applies to the equipment decides which construction is accepted; Würth Elektronik also shows margin tape and triple-insulated wire together in one construction. [5]

## Technical sources

- [1] [TDK: ETD 39/20/13 core and accessories data](https://www.tdk-electronics.tdk.com/inf/80/db/fer/etd_39_20_13.pdf).
- [2] [TDK: E 25/13/7 (EF 25) core and accessories data](https://www.tdk-electronics.tdk.com/inf/80/db/fer/e_25_13_7.pdf).
- [3] [TDK: Ferrites and accessories, processing notes](https://www.tdk-electronics.tdk.com/download/531538/d5537837a7b4f3cd2fc2e7da8e093820/pdf-processingnotes.pdf).
- [4] [Texas Instruments: Power transformer design (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [5] [Würth Elektronik: Transformer safety, updates on IEC 61558 standard](https://www.we-online.com/files/pdf1/transformer-safety-updates-on-iec-61558-standard.pdf).
- [6] [Ferroxcube: ETD39/20/13 core data](https://www.ferroxcube.com/upload/media/product/file/Pr_ds/ETD39_20_13.pdf).
