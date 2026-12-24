# Why does a transformer hum? Mains hum, SMPS buzzing and coil whine explained

Transformer noise is the sound of small vibrations that the magnetic field sets up in the core and windings. A 50 Hz mains transformer gives a steady hum at 100 Hz and its multiples (120 Hz on a 60 Hz supply), and some of it is normal. In SMPS transformers and inductors the switching frequency itself is inaudible; buzzing or coil whine usually appears at light load or when the load changes rapidly. Noise that comes with a burning smell, excessive heat or crackling should not be treated as normal.

## Where does 50/60 Hz mains hum come from?

The main source of mains hum is magnetostriction: the core steel changes its dimensions very slightly as it is magnetised. Core noise has components at multiples of 100 Hz in a 50 Hz transformer and 120 Hz in a 60 Hz one. [1] Because it comes from the voltage applied to energise the core, it is present even with no load. [2] Forces between the load current and the leakage flux also make the windings vibrate; this load noise, which ABB describes for power transformers, rises with load. [1]

The main things that push hum above its usual level are:

- **Overvoltage and saturation:** voltage above the rating may saturate the core and cause excessive core loss, overheating and abnormally high noise. [2] The mechanism is covered in the [core saturation and air gap guide](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap).
- **Loose parts:** clamping the laminations with uniform pressure is part of low-noise core design. [1] Enclosure panels that are not tight and shipping braces left in place are among the listed causes of high noise readings on site. [2]
- **DC offset:** Siemens Energy states that even a few hundred milliamperes of DC notably raises the noise of grid transformers, and that 500 mA may add 13 dB(A). [3] That figure is for large units and does not carry over directly to a small transformer.
- **Location:** hard surfaces such as concrete walls amplify the sound. [2]

The construction of these parts is described in the [laminated mains transformer guide](https://www.ferritnuve.com/en/blog/laminated-mains-transformer).

## Why do SMPS transformers and inductors buzz or whine?

An [SMPS](https://www.ferritnuve.com/en/sozluk#smps-switched-mode-power-supply) running at a constant frequency above 20 kHz generally makes no audible noise. [5] Sound starts when that high-frequency current is interrupted or modulated at an audible rate:

- **Light load, burst mode:** some controllers send pulses in packets to cut standby consumption; if the packet frequency falls within the range of hearing, it can be heard. [5]
- **Changing load and PWM dimming:** a converter with a constant ultrasonic switching frequency can still be audible if its load is modulated with audio-frequency components. [4] PWM dimming that switches the LED current at an audible frequency is a load of this kind.

The attractive force between two core halves makes them move, and an EE or EI core with an [air gap](https://www.ferritnuve.com/en/sozluk#air-gap) only in the centre leg can flex under that force. The winding wires are pushed and pulled by the forces their current creates. Magnetostriction in common power ferrites is below 1 ppm. [4] Murata attributes coil whine in ferrite inductors to magnetostriction and to the magnetic force between the wires, with the vibration also passing into the circuit board. [6]

The transformer is not always the culprit: ceramic capacitors can also produce audible noise because they are piezoelectric. [5]

## How can you tell the source from frequency and load?

Without opening the equipment, the character of the sound and the moment it changes give a good first indication:

- **Low, steady hum:** 100 or 120 Hz and multiples point to a mains transformer; the sound continues with no load. [1][2]
- **Thin whine or buzz:** if it appears when the load drops, in standby or when lights are dimmed, burst mode or PWM is likely. [4][5]
- **Sound at one particular load only:** this suggests mechanical resonance. The structures used in flyback transformers below 10 W tend to resonate between 10 and 20 kHz, so a prototype should be listened to over its entire load range. [4]

The ear is most sensitive at 2–4 kHz, so sound of the same intensity seems louder in that band. [5]

## Which transformer noise is normal and which is dangerous?

A soft, steady hum that has always been the same is ordinary for an energised mains transformer. A faint buzz at light load is not, on its own, proof of a fault either. In the following cases, switch the equipment off if it is safe to do so and have it checked by a qualified person:

- A burning smell, smoke, discolouration or unusual heat.
- Crackling, popping or an irregular buzz that suggests arcing.
- A sudden rise in the noise or a change in its character.

ABB warns that sustained operation above rated voltage or current may cause overheating serious enough to result in fire damage, and instructs users not to remove covers while the transformer is energised. [2] If a utility transformer in the street sounds unusual, keep away and report it to the network operator.

## How can design and production reduce the noise?

- **Lower the flux density:** Power Integrations reports that cutting peak flux from 3000 to 2000 gauss (300 to 200 mT) can lower the noise by 10 to 15 dB when the core halves are not glued, and by about 5 dB when they are. A 10 dB change is perceived as roughly a factor of two in loudness. The price is more turns, a larger gap and more leakage inductance. [4]
- **Fix the parts in place:** the mating core faces and the centre-leg gap are filled completely with a rigid adhesive; soft materials such as silicone are not effective. Varnish can help but may raise the primary capacitance. Fully potted parts usually need no further measures. [4]
- **Plan the frequencies:** reducing the burst current peak, or moving the burst frequency out of the 2–4 kHz band, lowers the perceived loudness. [5]
- **In mains transformers:** uniform flux distribution, even clamping of the laminations and avoiding resonances reduce the noise; [1] vibration isolators reduce its transfer to the mounting surface. [2]

**Example (hypothetical values):** onsemi gives the flux swing during burst switching as ΔB = Lm × Ibp × 10^6 / (Np × Ae), with Ae in mm². [5] For Lm = 1 mH, Ibp = 0.5 A, Np = 60 and Ae = 52 mm², ΔB = 500 / 3120 ≈ 0.16 T. Raising the turns to 80 at the same Lm gives ΔB = 500 / 4160 ≈ 0.12 T, a quarter less. Keeping Lm constant requires a larger air gap.

## Custom transformers at Artek: how to state a noise limit

Artek Elektronik has been active since 1987 and has produced to order since 2008. SMPS and high-frequency ferrite transformers, laminated 50/60 Hz transformers and inductors are produced to the customer's specification from 1 W to 10 kVA. A quote is given within 2 days at the latest and there is no minimum quantity; series production starts after a paid sample is approved. If noise is critical, state the limit from the start so that our technical team can assess the enquiry:

- Permitted sound level in dB(A), with the measuring distance and background noise.
- The load points to be measured: no load, standby, light load, full load.
- Mains voltage and frequency, maximum input voltage and any DC component.
- For an SMPS: topology, switching frequency range, and burst or PWM dimming frequency.
- Mounting method, enclosure and ambient temperature.
- For a problem with an existing part, the conditions in which it is heard; sample and series quantities.

To prepare, see the [custom transformer RFQ guide](https://www.ferritnuve.com/en/blog/custom-transformer-rfq-guide), visit the [custom production page](https://www.ferritnuve.com/en/ozel-uretim) or [send Artek an enquiry](https://www.ferritnuve.com/en/contact) directly.

## Frequently asked questions

### Why does my LED transformer buzz?

A product sold as an LED transformer is usually a switching driver with a small ferrite transformer or inductor inside. When the light is dimmed or the load is very low, the current may start and stop at an audible frequency and make the parts vibrate. If the noise occurs only while dimming, ask the manufacturer whether the driver suits the dimming method; if there is a smell or excessive heat, stop using the product.

### Why does a transformer make noise with no load?

The core of a mains transformer is magnetised whenever voltage is applied to the primary, even if no current is drawn from the secondary. Core noise comes from that magnetisation, so the hum continues with no load.

### Is coil whine a sign of a fault?

Not on its own; it shows that a winding or core is vibrating at an audible frequency. If the sound is new, is getting louder, or comes with heat, a smell or unstable operation, the equipment should be checked by a qualified person.

## Technical sources

- [1] [ABB Review: ABB's ultralow-noise power transformers](https://library.e.abb.com/public/317106be8cc49fd9c1257ab8003a3b0d/28-32%20sr106_72dpi.pdf).
- [2] [ABB: LV dry type transformer, 15–150 kVA installation guide](https://library.e.abb.com/public/25d56ac4801e47f49f26a47666b8e94d/LV%20Dry%20Type%20Transformer%2015-150kVA%20Installation%20Guide%201TQC1930E0001%20IG%20REV.E%20SEP%202020.pdf).
- [3] [Siemens Energy: Transformer Direct Current Detector manual](https://assets.siemens-energy.com/dam/ac417ea4-2ff6-4640-b217-b27800f16d5c/Transformer_DCD_manual-pdf_Original%20file.pdf).
- [4] [Power Integrations: Guidelines to reduce audible noise in switching converters (AN-24)](https://www.power.com/sites/default/files/documents/an-24_guidelines_to_reduce_audible_noise_in_switching_converters.pdf).
- [5] [onsemi (Fairchild): Audible noise reduction techniques for FPS (AN-4148)](https://www.onsemi.com/pub/collateral/an-4148.pdf).
- [6] [Murata: Characteristics of compact, high-current metal alloy power inductors](https://article.murata.com/en-eu/article/characteristics-of-compact-metal-alloy-power-inductors).
