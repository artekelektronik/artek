# What is an isolation transformer and what is it for? Galvanic isolation explained

An isolation transformer is a transformer whose primary and secondary windings have no conductive connection, so energy crosses only through the magnetic flux in the core. This galvanic isolation separates the secondary from the mains earth reference: a person touching one output conductor has no current path to earth, and ground loops between pieces of equipment are broken. A 1:1 ratio is common but not required. It does not protect someone who touches both secondary conductors at once.

## What is an isolation transformer?

An isolation transformer is any two-winding transformer whose input and output windings are not electrically connected. Schneider Electric counts every two-winding transformer not connected as an autotransformer as an isolation transformer: current in the primary creates magnetic flux in the core, the flux induces current in the secondary, and all of the load current arrives by that induction. [1] The same part is also called an isolating transformer or a galvanic isolation transformer.

The definition is about separation, not ratio. Service benches commonly use 1:1 units with 230 V in and 230 V out, but a laminated-core mains transformer stepping 400 V down to 24 V is galvanically isolated too, as long as its windings are separate. Calling a unit an “isolation transformer” simply says that isolation is its main purpose.

## What does galvanic isolation do?

Galvanic isolation leaves the secondary circuit with no conductive path in common with the mains, which brings three concrete benefits.

- **It removes the shock path through earth:** In common supply arrangements the neutral is bonded to earth, so current flows through anyone who touches the line conductor and earth. Digi-Key's article on medical equipment explains that the secondary of an isolation transformer has no wire from neutral to earth, so the current will not flow through the user. [4]
- **It breaks ground loops:** Rane traces almost all cases of noise in sound systems to ground loops or grounding faults; when the grounds of two units are tied together at a second point, such as the third wire of the mains lead or metal rack rails, current circulates between them. Rane names transformer isolation of unbalanced connections as the quickest, quietest and most foolproof fix. [7] In audio this is done with signal transformers, and the same note says the factory-fitted grounding must be left intact for safety. [7]
- **It separates noise:** According to Schneider Electric, an isolation transformer can reduce certain disturbances passing from the supply to the loads, particularly when the secondary is set up as a separately derived system bonded to a new, “clean” earth reference. [2]

## What does an electrostatically shielded isolation transformer do?

An electrostatic shield (Faraday shield) is a thin conductive layer placed between the primary and secondary windings and connected to earth; its purpose is to reduce the common-mode noise passing between the windings. For its own products, Hammond Power Solutions gives typical common-mode noise attenuation of 60 dB from 100 Hz to 1 MHz with a single shield running from top to bottom of the windings, and 60–80 dB with double shields, adding that a third shield brings little benefit. [3] The same source notes that recent testing may indicate little to no benefit from shields in the common case where the secondary is grounded. [3]

Schneider Electric draws a similar line: if the secondary will not be grounded, a shield can provide a limited amount of extra protection; if it is referenced to ground, a shield is not necessary. When ordering, “isolation” does not imply a shield; the shield must be specified. [2] For the noise types themselves, see [common-mode vs differential-mode noise](https://www.ferritnuve.com/en/blog/common-mode-vs-differential-mode-noise).

## What does an isolation transformer not do?

An isolation transformer only breaks the current path that closes through earth; it does not remove the secondary's own voltage.

- **Touching both conductors:** A 230 V secondary still has 230 V between its two terminals. Someone touching both at once completes the circuit through their own body, and the transformer offers no protection against that.
- **A grounded secondary:** If the secondary is bonded to an earth reference, as in Schneider's description [2], the shock path through earth returns; in that arrangement the transformer's job is to separate the system and the noise, not to protect against single-point contact.
- **Zero leakage:** Insulated windings still have capacitance between them. Digi-Key notes that these capacitances allow leakage current between electrically insulated sections, and that medical applications generally require it to stay on the order of 30 µA or less. [4]

## What is the difference between an isolation transformer and an autotransformer?

An autotransformer shares parts of a single winding between input and output and provides no galvanic isolation. According to Schneider Electric, part of an autotransformer's current flows directly from the source to the load; a two-winding transformer whose primary and secondary are connected together in the field also becomes an autotransformer and loses its isolation. [1]

The variable autotransformer (variac) used to adjust voltage belongs to this class. Because its output stays conductively connected to the mains, it cannot replace an isolation transformer for safety on a service bench.

## Where are isolation transformers used?

- **Service and test benches:** To remove the single-point shock path to earth when working on circuits connected directly to the mains. [4]
- **Medical locations (IT systems):** According to Bender, a medical IT system is laid out in accordance with IEC 60364-7-710, and the isolating transformer it requires is described in IEC 61558-2-15; leakage currents during intracardiac procedures such as open-heart surgery must be extremely low. The aim of an IT system is not to shut down unexpectedly at the first insulation fault, which an insulation monitoring device reports instead. No overload protective device is permitted in the transformer's output circuit, so its load current and temperature are monitored. [5]
- **Inside medical equipment:** Besides leakage limits, Digi-Key notes that the hi-pot test between windings is usually done at several kilovolts. [4]
- **Measurement and audio systems:** To cut hum caused by ground loops. [7]
- **Inside an SMPS:** In mains-connected switch-mode power supplies, the ferrite transformer forms the isolation barrier between input and output; see [what is an SMPS](https://www.ferritnuve.com/en/blog/what-is-an-smps).

## What should you specify when choosing an isolation transformer?

When choosing an isolation transformer, state where the isolation is needed and at what test level, alongside power, voltages and frequency.

- **Power (VA):** The total apparent power of the connected loads; a watt figure alone is not enough.
- **Voltages and frequency:** Input and output voltages, number of phases, 50 or 60 Hz.
- **Insulation and test voltage:** Between which windings, at what voltage and for how long; for medical use, the leakage current limit.
- **Electrostatic shield:** Whether one is needed and where it is to be connected. [2][3]
- **Applicable standard:** IEC 61558-2-4 for isolating transformers for general applications [6], IEC 61558-2-6 for safety isolating transformers, IEC 61558-2-15 for medical locations [5], and IEC 60601-1 for the medical electrical equipment itself. Which one applies depends on where your product is used; say so explicitly in the enquiry.
- **Mechanical design:** Enclosed or open type, chassis or PCB mounting, connections and size limits.

For the general transformer enquiry checklist, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide).

## Custom isolation transformer production at Artek

Artek Elektronik has been active since 1987 and has produced to order since 2008. Isolation transformers are produced to your specification from 1 W to 10 kVA, alongside laminated-core 50/60 Hz power transformers and SMPS ferrite transformers; for higher power, send your request. Quotes are given within 2 days at the latest and there is no minimum quantity; series production starts after a paid sample has been approved. In your enquiry, include:

- Where it will be used: service bench, medical location, measurement set-up, audio system or inside equipment.
- Input and output voltages, number of phases, frequency and VA rating.
- The required insulation test voltage, the windings it applies to and its duration; any leakage current limit.
- Whether an electrostatic shield is needed and which terminal it connects to.
- The standard your project falls under and the test documents you expect; what can be provided is clarified at the quotation stage.
- Mounting, connection type, size limits and the sample and series quantities you expect.

See [isolation transformer production](https://www.ferritnuve.com/en/ozel-uretim/izolasyon-trafosu-imalati) and the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide) for details, and when you are ready, [send Artek your request](https://www.ferritnuve.com/en/contact).

## Frequently asked questions

### Is an isolating transformer the same as an isolation transformer?

Yes. Both terms describe a transformer with no conductive connection between its primary and secondary windings, which transfers energy only through magnetic flux. [1] Extra features such as an electrostatic shield are not implied by the name and have to be specified separately. [2]

### Can an isolation transformer step voltage up or down?

Yes. What defines an isolation transformer is that its windings are separate, not its turns ratio. [1] A 1:1 ratio is common on service benches, but a transformer that steps the voltage up or down with separate windings is galvanically isolated as well.

### Should the output of an isolation transformer be earthed?

It depends on the application. To separate noise, the secondary can be bonded to a new earth reference, in which case an electrostatic shield may not be needed. [2] In medical IT systems the secondary is left unearthed and the first insulation fault is reported by a monitoring device. [5] An earthed secondary removes the protection against single-point contact.

## Technical sources

- [1] [Schneider Electric: Do low-voltage dry-type transformers provide electrical isolation?](https://www.se.com/us/en/faqs/FA93313/).
- [2] [Schneider Electric: Can an isolation transformer be used to help reduce electrical noise passing through to the load?](https://www.se.com/us/en/faqs/FA123947/).
- [3] [Hammond Power Solutions: What are the types of shielded isolation transformers?](https://americas.hammondpowersolutions.com/resources/faq/transformer-design/shielded-isolation-transformers).
- [4] [Digi-Key: How to use AC isolation transformers in medical equipment to prevent shock](https://www.digikey.at/en/articles/how-to-use-ac-isolation-transformers-in-medical-equipment-to-prevent-shock).
- [5] [Bender: IT systems as reflected in the standards](https://www.bender.de/en/know-how/technology/it-system/it-systems-as-reflected-in-the-standards/).
- [6] [IEC: IEC 61558-2-4:2021 — particular requirements and tests for isolating transformers](https://webstore.iec.ch/en/publication/69007).
- [7] [Rane: Sound system interconnection (RaneNote 110)](https://www.ranecommercial.com/legacy/note110.html).
