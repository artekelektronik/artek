# What is a hysteresis loop? Core loss and copper loss explained

A hysteresis loop is the closed curve of flux density (B) against field strength (H) in a magnetic core; B follows one path as the field rises and another as it falls, and the enclosed area is the energy turned into heat in the core on every cycle. Core loss (iron loss) is the sum of this hysteresis loss, eddy-current loss and residual loss; copper loss is the I²R heat of the current in the winding resistance. Together they set the temperature rise of a transformer or inductor.

## What does a hysteresis loop (B-H loop) show?

According to TDK, measuring B against H in a magnetic material first gives the initial magnetisation curve; if H is reduced again after saturation, B follows a completely different path: the [hysteresis](https://www.ferritnuve.com/en/sozluk#hysteresis) loop. [1] Three points are read from it:

- **Saturation flux density (BS):** the maximum flux density attainable at a given temperature. [1]
- **Remanent flux density (BR, remanence):** the flux density left in the material when the field is reduced to zero. [1]
- **Coercive field strength (HC):** the opposing field needed to bring the flux density back to zero. [1]

See [core saturation and the air gap](https://www.ferritnuve.com/en/blog/core-saturation-and-air-gap) for saturation, and [what is a ferrite core](https://www.ferritnuve.com/en/blog/what-is-a-ferrite-core) for soft and hard ferrite.

## Why is the area inside the loop a loss?

According to Texas Instruments, the area of the hysteresis loop represents energy loss; power loss depends on how many times per second the loop is traversed, so hysteresis loss varies directly with frequency. [2] For most ferrites it varies with the flux density swing to a power of 2.5 to 3.0. [2]

## What is core loss made up of?

TDK writes [core loss](https://www.ferritnuve.com/en/sozluk#core-loss) as the sum of three components: hysteresis, eddy-current and residual loss. [1]

TI explains eddy-current loss this way: the core acts as a single-turn secondary linked to the windings; the volts per turn are induced around it, and the resulting current through the finite resistivity of the material produces an I²R loss. [2] In power ferrites this loss overtakes hysteresis loss at around 200–300 kHz. [2]

## How does core loss depend on frequency, flux density and temperature?

According to TDK, core loss is a function of temperature, frequency and flux density. [1]

- **Frequency:** loss rises with frequency to a power between 1 and 2 [1]; it follows that doubling the frequency gives 2 to 4 times the loss.
- **Flux density:** loss rises with flux density to a power between 2 and 3 [1]; it follows that doubling it gives 4 to 8 times.
- **Temperature:** in TDK's curve for its N87 material at 100 kHz, the loss falls from 25 °C, reaches a minimum at around 100 °C and then rises again. [3]

## Why is a datasheet loss figure given with three conditions?

TDK states that for power cores the total loss is given in the datasheet for a specific frequency, flux density and temperature. [1] The figure is power per unit volume, in mW/cm³ or kW/m³, which are numerically equal. [2] A core's loss is this figure multiplied by its volume; in TI's example, 110 mW/cm³ × 7.64 cm³ = 0.84 W. [4]

For N87, the typical loss at 100 °C is 57 kW/m³ at 25 kHz and 200 mT, 375 kW/m³ at 100 kHz and 200 mT, and 215 kW/m³ at 500 kHz and 50 mT. [3] Between the first two only the frequency changes, yet the loss is about 6.6 times larger; a loss figure without its conditions therefore cannot be compared. These values belong to N87 only.

The flux density in loss curves is the peak value under symmetrical sinusoidal excitation; in an SMPS the curves are entered with half the peak-to-peak swing. [2] For material choice, see [SMPS transformer core and bobbin selection](https://www.ferritnuve.com/en/blog/smps-transformer-core-and-bobbin-selection).

## What is copper loss and how is it calculated?

According to Vishay, copper loss is the power lost by current flowing through the winding: the square of the current multiplied by the wire resistance (I²R), turned into heat. [5] The resistance used is the winding's [DC resistance (DCR)](https://www.ferritnuve.com/en/sozluk#dc-resistance-dcr); TI calculates it from the resistivity of copper and the conductor's length and cross-section. [6]

In round numbers: in a 0.05 Ω winding, 2 A RMS gives 2² × 0.05 = 0.2 W and 4 A gives 0.8 W. This is arithmetic, not measured data: doubling the current quadruples the loss.

Resistance rises with temperature: TI gives the resistivity of copper as 1.724 × (1 + 0.0042 × (T − 20)) × 10⁻⁶ Ω·cm, which is 2.30 × 10⁻⁶ Ω·cm at 100 °C. [6] By this relation, the same winding at the same current loses about one third more at 100 °C than at 20 °C. At high frequency, skin and proximity effect add an AC share [1]; see [skin effect and litz wire](https://www.ferritnuve.com/en/blog/skin-effect-and-litz-wire).

## How are the two losses balanced when choosing the number of turns?

In TI's example, rounding the turns down increases volts per turn, flux swing and core loss; rounding up reduces core loss but increases winding loss. [4] At SMPS frequencies, total loss is at a broad minimum when core loss is approximately equal to, or a little less than, winding loss. [4]

## How does total loss set the temperature rise?

According to TI, temperature rise equals thermal resistance multiplied by power loss. [4] According to Vishay, that loss includes both copper and core losses. [5]

In TI's forward converter transformer example, the thermal resistance is 19 °C/W and the permitted rise 40 °C; the loss limit is 40/19 = 2.1 W, about half of it for the core and half for the windings. The result is 0.84 W of core loss plus 1.32 W of copper loss: 2.16 W in total, slightly over the limit. [4]

## When asking Artek for a core with loss conditions

Include in your request:

- Application, operating frequency and waveform.
- Target peak flux density or flux swing.
- Core type, exact size and material mark; the loss figure and conditions of any material you compare with.
- RMS current of the windings, permitted temperature rise and quantity.

The Artek catalog includes EE cores (for example EE 42 / 21 / 15 - CF139) and ETD cores (for example ETD 44 / 22 / 15 - CF139). The catalog does not state a loss curve or a loss figure; any expectation must be written in the request with its conditions. You can [browse the ferrite cores in the catalog](https://www.ferritnuve.com/en/products?categories=Ferrit) or [send Artek a request](https://www.ferritnuve.com/en/contact).

## Frequently asked questions

### What is the difference between core loss and copper loss?

Core loss, also called iron loss, is caused by the alternating magnetic field in the core. Copper loss is the I²R loss of the current flowing through the winding. [5]

### How does hysteresis loss change with frequency?

It rises in direct proportion. The loop area is the energy lost in one cycle; power loss depends on how many times per second the loop is traversed. [2]

### Does copper loss increase with temperature?

Yes. By TI's relation, the resistivity of copper at 100 °C is about one third higher than at 20 °C; at the same current the loss rises in the same proportion. [6]

## Technical sources

- [1] [TDK: Ferrites and accessories — general definitions](https://www.tdk-electronics.tdk.com/download/187036/dbcde584d155cc270f5d5dbf1efec233/pdf-generaldefinitions.pdf).
- [2] [Texas Instruments: Magnetic core characteristics (SLUP124)](https://www.ti.com/lit/ml/slup124/slup124.pdf).
- [3] [TDK: SIFERRIT N87 material data](https://www.tdk-electronics.tdk.com/download/528882/990c299b916e9f3eaf7c5d2bd6e3d0ea/pdf-n87.pdf).
- [4] [Texas Instruments: Power transformer design (SLUP126)](https://www.ti.com/lit/ml/slup126/slup126.pdf).
- [5] [Vishay: Inductor and magnetic product terminology (document 34053)](https://www.vishay.com/docs/34053/definit.pdf).
- [6] [Texas Instruments: Inductor and flyback transformer design (SLUP127)](https://www.ti.com/lit/ml/slup127/slup127.pdf).
