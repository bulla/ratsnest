# ADR 0063: Let the Pico read a DHT20 temperature and humidity sensor over I2C, powered from 3V3

**Status:** Accepted · 2026-11-28

## Context

The owner asked for a temperature sensor, after a tutorial they chose, as the character LCD came
(ADR 0060). Its sensor is a DHT20, sold too as an AHT20 in the same case, which is the chip inside
it: a small black case with a grille on its front, which reads the temperature and the air's
humidity, and four legs in one row, 2.54 mm apart, which go straight into the breadboard. Read with
its grille towards you and its legs down, they are VDD, SDA, GND and SCL, left to right. It talks
I2C, at address `0x38`, and runs on 2.2 V to 5.5 V.

The tutorial stands it in the board by its legs, its grille towards the reader, and joins it by four
jumpers: VDD to 3V3(OUT), SDA to GP14, GND to the ground pin beside it and SCL to GP15, which are
I2C1's, as the LCD's tutorial has them. It adds no resistor: MicroPython turns on the Pico's own
pull-ups on the pins it gives I2C, which hold SDA and SCL up for one short bus. Its script reads the
sensor through a library of one file saved on the Pico (ADR 0062), `dht20.py`, whose author has
changed it since the tutorial copied it: it now takes no address, and measures with `measure()`.

ADR 0039 takes a part from a closed list of models where its pinout is the model's, as it is here:
another sensor in a case like it, the DHT11 or the DHT22, has three working legs in another order,
and talks a protocol of its own on one of them.

## Decision

**The part is `{ kind: "temperatureSensor", model, power, data, ground, clock }`**, and `model` is
one that `src/temperature-sensors.ts` holds, with its legs' order and its address. The list starts
with the DHT20. It is placed in its step as a transistor is (ADR 0041), its legs named by role, and
its pins are read from the wiring and declared nowhere. It is a Pico's part: a circuit with a supply
has none.

**Its legs are side by side in one row, in its model's order from left to right**, so that its grille
is towards row j, as a transistor's flat face is (ADR 0044). Turned round, it is refused: its back is
blank, and the order of its legs is the one thing a reader must not get wrong.

**The wiring check learns its one use** (ADR 0038), being read over I2C:

1. **VDD on 3V3(OUT)**, the 3.3 V the Pico's own pins work at.
2. **GND on ground.**
3. **SDA and SCL each straight on one GPIO of its own**, with nothing else on it, **SDA on an SDA pin
   and SCL on the same bus's SCL**, as the LCD's are, and in the same words. The pins the ADC shares
   are allowed: nothing pulls them above 3.3 V.

**It is drawn standing, seen from the front**, its grille towards the viewer: a black case 12.5 mm
wide and 15 mm tall, as its sellers give it, standing 1.5 mm above the board on its four legs, which
come straight down to their holes. Its face has the grille, four columns of five slots, and beneath
it, white, its model, `DHT20`, and over each leg its name, `VDD`, `SDA`, `GND` and `SCL`, the same in
every language (ADR 0040). **The face is laid out upright as a whole at every quarter turn**: the
legs' names along the edge its legs leave by, each in line with its leg, then the model and the
grille away from them, the grille's slots turned with the case, and at 90° and 270°, where the case
lies across, the model under the grille. It stands over the six rows above
its legs, and over the channel when they are in row f, as the tutorial's are; a value tag keeps off
it, and a light's leader rises over it (ADR 0050). Its two colours are tokens, the same in both
themes, the print held to 4.5:1.

**The page says it**: the step's sentence, "A DHT20 temperature and humidity sensor, its grille
towards row j: its VDD leg in f24, its SDA leg in f25, its GND leg in f26 and its SCL leg in f27."; the parts list's line, "DHT20 temperature and humidity sensor,
also sold as an AHT20, its four legs 2.54 mm apart."; and a note, that its legs are VDD, SDA, GND and
SCL, left to right, with its grille towards you, that it answers at `0x38`, and that its legs are
thin, so it goes in gently and straight.

The example is `examples/thermometer.ts`: the sensor's legs in row f beside the Pico's end, on GP14
and GP15, the tutorial's own pins, and a script that prints the temperature and the humidity in
Thonny's shell every two seconds, through the library the tutorial uses, as it is now.

## Considered options

- **A model from a closed list, its legs read from it**: chosen. The DHT20's legs are its own, and
  a sensor that looks like it has others.
- **A part with no model, its legs named by role in any order**: rejected. The reader buys a model,
  and its legs' order follows from it, not from the circuit.
- **On jumpers beside the board, as the motion sensor is**: rejected. Its legs fit the board's
  holes, and the tutorial stands it in them.
- **VDD on VBUS, which it would take**: rejected. Its SDA and SCL are pulled up to the Pico's 3.3 V
  either way, and 3V3 is what the tutorial uses, so a second supply adds nothing.
- **Each word upright about its own point, as every other part's words are**: rejected. At 90° the
  strip under the grille stands on its side, and the model and the legs' names, each turned upright
  where it was, fell over the grille and past the case's edge.
- **Drawn smaller, as the transistor's case is (ADR 0044)**: rejected. The grille is what tells it
  apart, and it is as wide as five holes; a short case would be a box with a word on it. It hides the
  holes behind it, as a 10 mm RGB LED's lens does, so a circuit keeps them empty.
- **The tutorial's copy of the library, which takes the address and reads `.measurements`**:
  rejected. The circuit links the library where its author keeps it (ADR 0062), so its script is
  written for the file the reader fetches.
- **Its pull-ups as two resistors on the board**: rejected until a circuit needs them. The Pico's
  own hold one sensor's short bus up, as the tutorial shows, and two resistors would be two more
  parts to place and check for nothing.

## Consequences

- **A circuit can read the temperature and the humidity**, and its page names the part to buy.
- **Its script needs a library**, named in the circuit and linked from its page (ADR 0062). If its
  author changes it again, the example's script may stop working, which nothing checks.
- **A DHT20 and an LCD on one bus**, a thermometer on a screen, are still refused: each of their SDA
  and SCL has nothing else on it (ADR 0060). That waits on the roadmap's Later item.
- **Its case hides six rows of holes** in five columns: a circuit keeps them empty, since a reader
  cannot see a wire's end there.
- **The engine's Russian grows** by its sentence, its parts list's line and its note.
