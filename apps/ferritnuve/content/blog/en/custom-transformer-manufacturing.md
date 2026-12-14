# How does custom transformer manufacturing work? From enquiry to series production

Custom transformer manufacturing means designing and building a transformer to one customer's specification, made to order, when no catalogue part meets the project's electrical or mechanical requirements. The process usually runs in five steps: gathering the requirements, a design review that settles the core, bobbin, winding structure and insulation, a sample, the customer's own tests and approval, and series production. Cost and lead time depend mostly on material availability, winding complexity, insulation and test requirements, and quantity.

## What is a custom transformer, and when do you need one instead of a standard part?

A custom transformer is one designed and built for a single customer's requirements; Vishay describes a custom magnetic device as most often a transformer, inductor or choke made with copper wire wound on a soft magnetic core. [1] Designers normally try catalogue parts with datasheets first, and turn to a custom magnetics manufacturer only when nothing fits their electrical or mechanical requirements. [1]

In practice a custom transformer comes up when the combination of voltages and windings is not in any catalogue, when the part must fit a given volume or pin layout, when a specific insulation level is required, or when an obsolete transformer needs replacing. According to Vishay, custom parts generally cost more than standard ones, which is why some designers accept a compromise in size, performance or efficiency to stay with a standard part. [1]

## What are the steps of custom transformer production?

A made-to-order transformer starts with an enquiry and moves into series production only after a sample is approved:

- **Enquiry:** The customer shares operating conditions, limits and priorities.
- **Design review:** The manufacturer's engineers settle the core, bobbin, winding structure and insulation, and ask about anything missing.
- **Sample:** The design is built and measured.
- **Customer test and approval:** The sample is tried in the customer's own circuit under real load.
- **Series production:** The approved construction is repeated with the same materials.

## What does the manufacturer need to know at the enquiry stage?

The manufacturer needs to know what the transformer has to do and under which conditions; how much detail you give depends on your experience. According to Vishay, a build-to-print request gives values such as inductance, DC resistance, leakage inductance and turns ratio with tolerances, plus the core, drawings and test requirements; a "black box" request gives only input and output voltages and currents; most requests sit in between, and the manufacturer provides design guidance for the missing parts. [1]

Würth Elektronik asks for project information, electrical specifications, topology and size limits, and also for your priority: speed of samples, size, efficiency or cost; test requirements and safety standards are on the same list. [2] Vishay recommends a signed mutual non-disclosure agreement to protect the design. [1] For the full list of what to send, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide).

## How are the core, bobbin, windings and insulation decided in the design review?

The design review looks for a construction that meets the electrical targets and the safety distances at the same time. In Bourns' example of a 70 W flyback power supply with reinforced isolation, the primary inductance is calculated from the flyback energy equation, the transformer's size is set first and foremost by the target power, and spacings are checked against standards such as IEC 62368-1. [3] Different winding orders are compared for leakage inductance, and insulating and margin tapes are included in the model. [3]

Insulation often shapes the whole construction. Würth Elektronik explains that functional insulation is needed only for the circuit to work, while basic, supplementary, double and reinforced insulation protect against electric shock. [4] Clearance (through air) and creepage (along a surface) are set mainly by the working voltage, the pollution degree and the insulation grade, and are achieved with margin tape, extended bobbins or triple-insulated wire. [4] For details on core and bobbin choice, see [SMPS transformer core and bobbin selection](https://www.ferritnuve.com/en/blog/smps-transformer-core-and-bobbin-selection) and [transformer bobbin selection](https://www.ferritnuve.com/en/blog/transformer-bobbin-selection).

## Why is a sample made, and what does the customer test on it?

A sample is the first physical part that shows whether the calculated design really gives the expected values. Bourns attributes part of the gap between measured and simulated leakage inductance to how the winding is distributed across the bobbin and to the thickness tolerance of the insulation, and concludes that nothing replaces testing actual samples and verifying the results. [3]

The customer tries the sample in their own circuit, under real load and ambient conditions, while the manufacturer reports the agreed measurements. The insulation test needs to be defined separately. According to Coilcraft, a hipot (dielectric withstand) test applies a voltage between two points that must be isolated, such as primary and secondary, and measures the leakage current; the test voltage depends on the grade of insulation, the expected environment and the safety standard that applies. [5] Coilcraft's rule of thumb is twice the working voltage plus 1000 V: for 220 V that is 2 × 220 + 1000 = 1440 V, which is why 1500 V is a common test voltage. [5] The same note warns that excessive or repeated hipot testing can damage insulation, so repeat tests should use a lower voltage. [5]

## What happens between sample approval and series production?

The approved sample becomes the reference: series parts should repeat the same core material, bobbin, wire, winding order and insulation layers. The causes Bourns lists for measurement differences show that even small changes in winding distribution or insulation thickness can shift leakage inductance. [3] That is why the construction should be documented and any change of material or method agreed with the customer first.

Tests can also differ between sample and series. Coilcraft notes that a hipot test usually lasts 60 seconds, but safety standards typically allow one or two seconds on the production line if the voltage is raised by about 20%. [5] Coilcraft also points out that magnetic components are not usually certified as standalone items by UL, CSA, TÜV or CE; safety listings generally apply to complete assemblies such as power supplies. [5]

## What drives the cost and lead time of a custom transformer?

- **Material availability:** When sample speed matters, Würth Elektronik uses bobbins, cores and wire from stock; special requirements move it to tooled cores and bobbins. [2] According to Vishay, development, assembly tooling and custom core tooling costs are usually passed on as one-time non-recurring engineering (NRE) fees. [1]
- **Winding complexity:** In Würth Elektronik's step-by-step build example, each winding, wrapper tape and margin tape is a separate operation. [4] Vishay notes that unless volumes are very high, custom parts involve some manual labour, which raises cost. [1]
- **Insulation requirement:** Compared with a transformer that has only functional insulation, Würth Elektronik shows that a safety-insulated design reduces efficiency, increases component size and raises cost. [4]
- **Test scope:** Whether a test is run on the sample or on every part, and under which conditions, changes the workload; Coilcraft writes that humidity, waveform and duration all affect hipot results. [5]
- **Quantity:** One-time fees are generally paid up front, though some suppliers offer to amortise them into the unit price. [1]

## What should you check when choosing a transformer manufacturer?

The first thing to check is whether the manufacturer asks about missing information before quoting and defines the work in writing:

- **Does it ask technical questions?** Vishay writes that good communication between the customer's design engineer and the manufacturer's engineer is required for the best results. [1]
- **Does it offer a sample before series production?** A sample is how the design is verified in the real circuit before a series order. [3]
- **Can it state the tests done on the sample?** Which windings, what voltage and for how long should be in writing. [5]
- **Does it document the design?** Values with tolerances, core shape and material, drawings and test requirements should be on record. [1]
- **Does it keep materials consistent in series?** Ask whether changes to core, wire or insulating tape are notified.
- **Is it clear about what documents cover?** A component's paperwork does not replace the safety listing of the finished equipment. [5]

## Which transformers and coils are usually made to order?

Parts whose combination of voltage, power, windings and dimensions changes from project to project are usually made to order:

- **SMPS and flyback transformers:** Designed around the topology, frequency and air gap; see [flyback transformer core and air gap](https://www.ferritnuve.com/en/blog/flyback-transformer-core-and-air-gap) and [SMPS transformer turns calculation](https://www.ferritnuve.com/en/blog/ferrite-transformer-turns-calculation).
- **Laminated 50/60 Hz mains transformers, isolation and current transformers:** Voltages, power, current range and mounting follow the application; see [laminated mains transformer](https://www.ferritnuve.com/en/blog/laminated-mains-transformer), [isolation transformer](https://www.ferritnuve.com/en/blog/what-is-an-isolation-transformer) and [current transformer](https://www.ferritnuve.com/en/blog/what-is-a-current-transformer).
- **Common-mode chokes:** See [common-mode choke selection](https://www.ferritnuve.com/en/blog/common-mode-choke-selection).
- **Toroid and rod-core power inductors, air-core coils:** Vishay notes that coreless "air core" custom devices are used in high-frequency applications such as wireless charging. [1] For details see the [air-core coil guide](https://www.ferritnuve.com/en/blog/what-is-an-air-core-coil); for what to send, see the [custom inductor RFQ guide](https://www.ferritnuve.com/en/blog/custom-inductor-rfq-guide).

## Custom transformer and coil production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008. Products made to your specification are SMPS and high-frequency ferrite transformers, laminated 50/60 Hz power transformers, isolation and current transformers, common-mode chokes, toroid and rod-core power inductors, and air-core coils; AEC-Q200 qualified transformers for automotive applications are also within this scope. The power range is 1 W to 10 kVA; for higher power, send your enquiry. Ferrite cores and bobbins are supplied in-house alongside production. Quotes are given within 2 days at the latest; there is no minimum quantity, the order size depends on the job, and lead time depends on the requested materials and is stated in the quote. Samples are paid for, and series production starts after sample approval. Artek produces for customers in Türkiye and abroad, for defence industry projects, universities and large R&D projects such as robotics.

In your enquiry, include:

- The type of job: new design, build to drawing, or replacement for an existing transformer; any drawing, sample photo and winding data.
- The transformer or coil type and operating frequency: SMPS or flyback, laminated 50/60 Hz, isolation, current transformer or choke.
- Your priority: sample speed, size, efficiency or cost.
- The tests you want on the sample and in series: between which windings, at what voltage and for how long; any standard or specification that applies.
- How you will approve the sample: in which circuit, and at what load and ambient conditions.
- The sample quantity and expected series quantity.

The EE, ETD, toroid and rod cores in the related products box below are catalogue parts, not finished transformers. See the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) for the scope of the service and the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide) for the full list of technical details, and when you are ready, [send Artek a request](https://www.ferritnuve.com/en/contact).

## Frequently asked questions

### Should the customer or the manufacturer design a custom transformer?

Either can. According to Vishay, some customers supply complete values, core choice and drawings, others know only the input and output voltages and currents; most requests sit in between, and the manufacturer provides design guidance where details are missing. [1] What the customer must know is the circuit the transformer will work in and its operating conditions.

### Why is a custom transformer sample often charged for?

A sample includes design and preparation work done for a single customer. According to Vishay, a custom part involves development, assembly tooling and sometimes core tooling costs, which are usually passed on as one-time fees; at low volumes some manual labour also raises the unit cost. [1]

### Can materials change in series production after the sample is approved?

They can, but not without telling the customer. Because details such as winding distribution on the bobbin and the thickness tolerance of the insulation can change measured values like leakage inductance, a change of core material, wire or insulating tape should be checked again to confirm the new construction matches the approved sample. [3]

## Technical sources

- [1] [Vishay: Custom magnetics: what are they and when do you need them?](https://www.vishay.com/docs/48131/_a098_custom_magnetics_what_are_they_and_when_do_you_need_them_ts_ebn_sep16.pdf).
- [2] [Würth Elektronik: Customised transformers and magnetics design service](https://we-online.com/en/products/components/service/custom-transformers).
- [3] [Bourns (EEPower): Optimising the prototyping and design of custom magnetics](https://eepower.com/technical-articles/optimizing-the-prototyping-and-design-of-custom-magnetics/).
- [4] [Würth Elektronik: Transformer safety, updates on the IEC 61558 standard (presentation)](https://www.we-online.com/files/pdf1/transformer-safety-updates-on-iec-61558-standard.pdf).
- [5] [Coilcraft: Hipot testing of magnetic components](https://www.coilcraft.com/getmedia/0a2a7ef0-3fd8-4823-a32e-92df227208b9/Doc1226_Hipot_Testing.pdf).
