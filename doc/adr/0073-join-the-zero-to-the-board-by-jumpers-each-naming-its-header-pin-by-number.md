# ADR 0073: Join the Zero to the board by jumpers, each naming its header pin by number

**Status:** Accepted · 2026-12-08

## Context

On a Pico, a pin is a hole: the Pico sits in the board, and a circuit reaches GP16 by a wire from
GP16's hole, `{ kind: "wire", from: "a21", to: "a23", role: "signal" }`, and its ground and 3V3 by
wires to the rails that it writes as steps of its own. Its lights and buttons name their pin by what
the script calls it, `pin: { kind: "gpio", gpio: 16 }`, and the wiring check joins the two.

The Zero lies beside the board (ADR 0072), so none of its pins is in a hole. Its header prints no
pin's name, only a square pad for pin 1, and a reader finds a pin by counting, or from a chart that
gives each pin its header number and its BCM GPIO number. Its power pins come more than once: 3V3 on
pins 1 and 17, 5V on pins 2 and 4, GND on pins 6, 9, 14, 20, 25, 30, 34 and 39.

## Decision

**A Zero circuit reaches the board by a new part, a jumper from a header pin to a hole**, placed in
its steps as any part is, power and ground included:

```ts
{ kind: "jumper", pin: 11, to: "j21" },
{ kind: "jumper", pin: 6, to: "bottom-19" },
```

**`pin` is the header's number, 1 to 40.** Each jumper names one physical pin, so the engine chooses
nothing. A light or a button names its GPIO as on a Pico, `{ kind: "gpio", gpio: 17 }`, read as the
BCM number the script uses, and the check joins the two through a table of the Zero's header: pin 11
is GPIO17. One that does not match is refused, naming the pin it should be.

**A jumper has no `role`: its colour is its pin's.** Red from 3V3 or 5V, black from GND, and a
signal's colour from a GPIO, as the PIR's jumpers are coloured by what they carry (ADR 0056).

**The drawing prints each used pin's name beside it**, `GPIO17`, `GND`, `3V3`, upright at every
quarter turn (ADR 0040), and no others; and a step's sentence says both names, "a jumper from pin 11,
GPIO17, to j21".

**What the wiring check knows of the Zero's header:**

- **The usable GPIO are BCM 2 to 27.** GPIO 0 and 1, pins 27 and 28, are for a HAT's EEPROM, and are
  refused as the Pico's GP23, 24, 25 and 29 are.
- **GPIO 2 and 3, pins 3 and 5, have 1.8 kΩ pull-ups to 3V3 on the board**, for I2C. A button pulled
  down on one of them would read pressed for good, so the check refuses a button there, saying why.
- **3V3 is the power a part presses against, and 5V is held to the rule VBUS has on a Pico**: only on
  a part that takes it, as the PIR does, and never joined to a GPIO.

**A jumper is a Zero's part**: a Pico circuit or a supply circuit has none, and is refused one.

## Considered options

- **A jumper naming the header pin by number, its colour from the pin**: chosen. It mirrors the Pico,
  where a step names where a wire goes and a light names what the script calls its pin, and it is
  never ambiguous.
- **A jumper naming the pin by its name, `"GPIO17"` or `"GND"`**: rejected. Easy to read for a GPIO,
  but GND is eight pins and 3V3 two, and the engine would have to pick one; and a GPIO would then be
  spelled two ways in one file.
- **A `role` on the jumper, as a wire has**: rejected. It could only disagree with the pin, and the
  check would refuse it when it did.
- **3V3 and GND placed by the engine on a pair of rails, as a supply's leads are**: rejected. It
  would save a step, but add a field and a step the engine writes, and make the Zero unlike the Pico
  in the one place they should match; and the reader would not learn where 3V3 comes from.
- **The wire, with a `from` that may be a pin**: rejected. A wire joins two holes and lies on the
  board; a jumper leaves the board, has a pin at one end and is bought as another thing.

## Consequences

- **A circuit's author reads two numbers for one pin**, 11 in a step and 17 on the light, as a Pico
  circuit reads `a21` and GP16. The check says which header pin a GPIO is on when they differ.
- **The surface gains `Jumper`**, a member of `Part`, with `kind`, `pin` and `to`.
- **The engine carries the Zero's header as a table**, forty rows of number, name and kind, which the
  check, the drawing and the page all read.
- **The parts list counts the jumpers**, as female-to-male jumpers, from the circuit's jumper parts
  (ADR 0076).
