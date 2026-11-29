# ADR 0064: Let the Pico read the light through a light-dependent resistor, on an analogue pin

**Status:** Accepted · 2026-11-29

## Context

The owner asked for two light sensors, after a worksheet they chose: a light-dependent resistor
(LDR) and a phototransistor, either of which its kit may hold. This record is the first and the way
the Pico reads both; ADR 0065 is the second.

An LDR is a small disc on two legs, a red-brown track snaking across its pale face, whose
resistance falls as light falls on it: a megohm or so in the dark, some kilohms in a lit room, a few
hundred ohms in sunlight. It has no polarity, and nothing is printed on it. It is sold by no model a
kit names, and one tells little from another: the worksheet's only reads how the light changes.

The worksheet is written for a Raspberry Pi, which cannot read a voltage. So it puts the sensor
between 3.3 V and a 1 µF electrolytic capacitor, whose other leg is on ground, and times on GPIO27
how long the capacitor takes to charge: a pin set low empties it, then set as an input waits until
it reads high, counting. A Pico can read a voltage on three pins, GP26, GP27 and GP28 (ADR 0053),
GP27 among them.

## Decision

**The part is `{ kind: "lightDependentResistor", from, to }`**, placed in its step as a resistor is,
either way round, its legs in one row, one hole apart, with no name of its own (ADR 0041). It has no
model and no value (ADR 0039): its resistance is the reading, and the circuit works with any.

**The Pico reads the light as a voltage**, on an analogue pin, rather than timing a capacitor. The
sensor and a resistor make a divider from 3V3(OUT) to ground, and the pin reads its middle: the
brighter the light, the higher. The wiring check holds every LDR on a Pico to that one use
(ADR 0038):

1. **One leg on 3V3(OUT)**, either.
2. **The other straight on one GPIO, an analogue one**, GP26, GP27 or GP28, as a slide
   potentiometer's wiper is (ADR 0053).
3. **One resistor from that pin to ground, of 1 kΩ to 100 kΩ**: 3.3 mA at most, whatever the light,
   and low enough for the analogue input to read steadily. 10 kΩ, about an LDR's resistance in a lit
   room, puts the reading near the middle there.
4. **Nothing else on that pin**: only the sensor's leg, its resistor and the pin itself.

A resistor that holds a sensor's pin to ground is accounted for, as a pull-down is. On a supply an
LDR is refused, as a part that needs a Pico.

**It is drawn standing, seen from the front**, as a ceramic capacitor is (ADR 0051): a pale disc
5 mm across, its size, standing 1.2 mm above the board on its two legs, so that it stands over the
two rows above them, and across its face the red-brown track, five runs from side to side. Nothing
is printed on it, so it turns with the board, as a light does. A value tag keeps off it, and a
light's leader rises over it (ADR 0050). Its two colours are tokens, the same in both themes.

**The page says it**: the step's sentence, "A light-dependent resistor, either way round: one leg
in e24 and the other in e25."; the parts list's line, "Light-dependent resistor (LDR), also called a
photoresistor."; a note, that it goes in either way round, that its resistance falls as the light
rises, and that with its resistor it makes a voltage an analogue pin reads; and one that any resistor
from 1 kΩ to 100 kΩ works, a bigger one reading more in dim light and reaching the top sooner in
bright light. The test step picks it out, since the reader covers it and lights it.

The example is `examples/light-sensor.ts`: the LDR in the top half past the Pico's end, on GP27, the
worksheet's own pin number, through 10 kΩ to ground, and a script that prints the light, from 0 to
100, every second.

## Considered options

- **A divider on an analogue pin**: chosen. It is what a Pico has the pin for, it reads the light
  in one line of MicroPython, and nothing in it stores a charge.
- **The worksheet's capacitor, timed on one pin**: rejected. A pin set low across a charged
  capacitor empties it with nothing to hold the current back, which ADR 0051 turned down already;
  in sunlight the sensor feeds that pin from 3.3 V through a few hundred ohms while it is low; and
  the RP2350's input leaks while it is between low and high (erratum E9), which bends the timing
  wherever the light is dim. It also needs a capacitor the circuit would otherwise not have.
- **The capacitor timed on two pins, as the ceramic capacitor is (ADR 0051)**: rejected. The pin
  that empties it, through its resistor, fights the sensor, which keeps feeding the capacitor from
  3.3 V, and in bright light holds it near the top.
- **A model from a closed list, the GL5528 most kits hold**: rejected. A kit names none, the circuit
  works with any, and a reader would look in vain for a model on a part that prints nothing.
- **Its value printed on it, its resistance in some light**: rejected. Nothing is printed on the
  real one, and its resistance is what the circuit measures, not what it is bought by.
- **The sensor on the low side, from the pin to ground, and the resistor to 3V3(OUT)**: rejected for
  the one use. The reading would fall as the light rises, and one way round is one fewer to check;
  the phototransistor, which works only one way round, is on the high side too (ADR 0065).
- **The ground the pin reads against taken from AGND**, the Pico's analogue ground: rejected. It is
  joined to ground on the board, and an example that uses it would teach a pin no other circuit
  needs.

## Consequences

- **A circuit can read the light**, and its script prints how bright it is, rising with it.
- **The example is not the worksheet's circuit**: it has a resistor where the worksheet has a
  capacitor, and its script reads a voltage rather than counting. The page says what its circuit
  does, and nothing of the worksheet.
- **Its reading is not a measure of light**: it differs from one LDR to another, and with the
  resistor. The test says to watch it rise and fall, not what it should read.
- **The disc covers the two rows above its legs on the drawing**, so a layout reaches its legs from
  the rows above it in the top half, as the example does from rows a and b.
- **The engine's Russian grows** by its sentence, its parts list's line and its note.
