# ADR 0075: Let a Zero circuit hold every part but the analogue ones, the ones needing a library, and the ring

**Status:** Accepted · 2026-12-08

## Context

A Pico circuit may hold some twenty kinds of part, each brought with the circuit that needed it,
the wiring check taught that one use (ADR 0038). A supply circuit holds plain lights and buttons and
the parts its examples brought since, and is refused the rest, saying so (ADR 0032).

A Zero circuit (ADR 0071) is a new board for parts the engine already knows. On a Zero they fall in
three groups:

- **Parts that cannot work**: the Zero has no analogue input, so the slide potentiometer
  (ADR 0053), the light-dependent resistor (ADR 0064) and the phototransistor (ADR 0065), each read
  on an analogue pin, have nothing to be read on.
- **Parts that need what a Zero circuit does not have yet**: the LCD (ADR 0060) and the DHT20
  (ADR 0063) need a library (ADR 0074), and the light ring needs `rpi_ws281x` and root, outside
  `gpiozero`.
- **Every other part**: the RGB LED, the buzzer, the transistors, the diodes, the capacitors, the
  slide and DIP switches, the bar graph and the resistor array, and the PIR, which a Zero drives or
  reads on a GPIO as a Pico does.

Two circuits are planned on a Zero: the push button, and the PIR.

## Decision

**A Zero circuit may hold every part a Pico circuit may, except the slide potentiometer, the
light-dependent resistor, the phototransistor, the LCD, the DHT20 and the light ring**, and the
jumper, which only it holds (ADR 0073). Each part refused says why: no analogue input, a library a
Zero circuit cannot name yet, or the ring's own library.

**Every part's rule in the wiring check asks the board** for its 3V3, its 5V and its usable GPIO,
rather than naming the Pico's, so that one rule serves both boards. This is the refactor before the
Zero (M30).

**Each rule a Zero circuit can meet has a Zero test circuit**, beside the Pico's: a test circuit is
not an example, but it is what the check is held to.

## Considered options

- **Every part but those that cannot work or that need a library**: chosen by the owner. A Zero is
  useful for more than two circuits on the day it lands, and the rules are the Pico's own, asked of
  another board.
- **Only what the two planned circuits hold**, plain lights, buttons, resistors, wires, jumpers and
  the PIR, every other part widened in when a Zero circuit needs it: recommended, and rejected by the
  owner. It is ADR 0038's rule applied to a board, and every page a Zero could make would show a
  circuit someone had built; but each later Zero circuit would have to widen a list for a part whose
  rule already exists.
- **The ring, through `rpi_ws281x`**: rejected for now. It needs root and a library outside
  `gpiozero`, and is a record of its own when a circuit asks for it.

## Consequences

- **Pages can be made for Zero circuits no one has built**, unlike ADR 0038's promise for the Pico:
  a Zero circuit with a transistor has a page before any example has one. The test circuits are what
  stand behind it, and a mistake found on a real Zero is fixed in the rule, for both boards.
- **M30 is larger**: every rule that names `3V3(OUT)` or `VBUS` asks the board instead, with every
  page coming out the same.
- **M31 is larger**: a Zero test circuit for each rule, and the `circuit` skill's `gpiozero` for each
  part.
- **The parts refused stay refused until a record says otherwise**: an analogue part needs an
  analogue-to-digital converter on the board, which is a part of its own, and the LCD and the DHT20
  wait for a Zero circuit's libraries.
