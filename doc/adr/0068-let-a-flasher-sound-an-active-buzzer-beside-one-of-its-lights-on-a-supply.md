# ADR 0068: Let a flasher sound an active buzzer beside one of its lights, on a supply

**Status:** Accepted · 2026-12-08

## Context

The owner brought the circuit that follows the SR latch (ADR 0066) in the video "fun with
transistors": the latch, joined through a diode to a flasher of two transistors, whose two lights
flash at a rate a capacitor and its resistor set, and a buzzer on one side that beeps each time
that side's light flashes. The owner asked for the flasher alone first, and the two joined after,
on a full-size breadboard, as the video builds them. The owner saw one capacitor between the
flasher's two halves, and a resistor beside it, on the left, which the photo shows end on, and asked
for values that make it flash.

ratsnest knew one flasher on a supply, the owner's capacitor tester (ADR 0046): two NPN transistors,
each with a light on its collector and its base fed from + through a resistor, and a capacitor from
each one's collector to the other's base. It knew a buzzer only on a Pico, a passive one, which a
pin plays notes on, and refused one on a supply.

Before anything was written, the circuits in question were simulated, in ngspice, with the
2N3904's published model, LEDs fitted to their colours' drops, and an active buzzer drawing nothing
below 1.5 V and about 30 mA at 4.5 V:

- **The latch with one capacitor and one more resistor**, the circuit the owner described, never
  flashes, in any arrangement tried: with its lights under the emitters, as in the video, a capacitor
  and a resistor between the emitters, at every value from 10 Ω to 10 kΩ, the two settle with one
  on, or both half on. Two transistors joined crosswise at DC hold a state, and one capacitor cannot
  undo it.
- **A flasher of one capacitor between the emitters**, the emitter-coupled multivibrator, does flash,
  but stops as soon as one side has a buzzer to drive: the base current it gets through the other
  side's light is too small for 30 mA.
- **The two-capacitor flasher**, ADR 0046's, flashes, and drives the buzzer, but skips beats: while
  the buzzer's transistor is off, its collector rises only through its light and the buzzer, the
  buzzer carries the current that charges the capacitor beside it, and now and then the other side
  turns on before that capacitor has charged, giving two beeps for one.
- **The same, with a resistor of 470 Ω to 4.7 kΩ from + to the buzzer's collector**, flashes
  regularly, at every buzzer model and every transistor gain tried: the resistor pulls the collector
  up, the capacitor charges through it rather than through the buzzer, and the buzzer is silent
  while its transistor is off. That resistor is the one beside the capacitor in the photo.

## Decision

**A circuit with a supply may list `buzzers`, each an active buzzer, which names no pin**, as a
supply's lights and buttons do (ADR 0032). An active buzzer sounds its own note while it has
current, so it needs nothing to play it; a passive one, a Pico's, plays only the note a pin gives
it. The same part, `kind: "buzzer"`, is placed on either, and the parts list says which to buy:
passive on a Pico, active with a supply.

**A buzzer on a supply has one use: beside a flasher's light** (ADR 0046). The wiring check holds it
to these rules:

1. **Its + leg on +, and its other leg on a flasher's transistor's collector**, beside that
   transistor's light, so that it beeps while the light is lit. A transistor that is a latch's half
   (ADR 0066), or no transistor, is refused.
2. **That transistor's base resistor is 10 kΩ**, the least a flasher's may be: its collector now
   carries the buzzer's 30 mA as well as its light's few milliamperes, and 10 kΩ at 4.5 V lets in
   0.38 mA, which a 2N3904 turns into 40 mA. 47 kΩ, the example flasher's, lets in a fifth of that.
3. **One resistor of 1 kΩ to 4.7 kΩ from + to that collector**, which charges the capacitor that
   collector feeds while the buzzer is silent. It is the flasher's third resistor on that side, and
   the check accounts for it as the buzzer's.

**The example is `examples/flasher-with-a-buzzer.ts`**, on three AA batteries: two 2N3904s, a blue
light on each collector through 220 Ω, as in the video, the buzzer beside the left one with 1 kΩ
from + to the left collector, the left base fed through 10 kΩ and the right through 47 kΩ, 10 µF from
the left collector to the right base and 220 µF from the right collector to the left base. The left
light and the buzzer come on for about a third of a second, the right light for about two thirds,
in turn. The buzzer stands at the board's left end, as in the video, and a long jumper takes its
other leg to the left collector, as the video's long yellow wire does; the left light's resistor and
the pull-up meet it at that leg.

## Considered options

- **The flasher with one capacitor, as the owner saw it**: rejected, as above: no arrangement of one
  capacitor and one more resistor on the latch flashes. The photo shows one capacitor clearly, a
  green one with white legs, and the resistor beside it end on; a second capacitor may well be under
  the wires. The page says the flasher has two, each holding one side off.
- **The emitter-coupled flasher, one capacitor between the emitters**: rejected. It flashes with two
  lights, but cannot drive a buzzer at 4.5 V, as above, and its rate is set by its emitter resistors,
  which also set its lights' current, so that a slow beat needs a capacitor of thousands of
  microfarads.
- **No pull-up resistor, the buzzer alone beside the light**: rejected. It skips beats in the
  simulation, as above, and the resistor the owner saw beside the capacitor is likely this one.
- **A passive buzzer on a supply**: rejected. Steady current through it makes one click, not a note,
  and nothing on a supply plays it one.
- **A buzzer anywhere on a supply, as a light is**, between + and − through a button or a transistor:
  not now. Each use is learnt with the circuit that needs it (ADR 0038), and this circuit needs the
  flasher's.
- **A buzzer on both sides**: not now. The video has one, and the check is written per transistor, so
  allowing it later is one rule's sentence.
- **A base resistor range of its own for a buzzer's transistor, down to 4.7 kΩ**: not now. 10 kΩ is
  enough, and keeping it the flasher's least keeps the page's one note on base resistors true.

## Consequences

- **A reader can build the video's flasher with its buzzer** on three AA batteries, with a starter
  kit's parts: a kit's buzzer marked with a sticker on top is an active one.
- **The owner's flasher has two capacitors, not the one the owner saw**, and its record says why. The
  owner may yet find the video's second one; if the video shows one, the simulation says it does not
  flash steadily, and this record stands.
- **The buzzer is drawn as a Pico's is**: an active buzzer looks like a passive one from the side, and
  only the parts list tells them apart. A reader who takes a passive one hears clicks, not beeps.
- **The flasher's beat on the page is approximate**: 0.69 times a base resistor and its capacitor
  assumes the collector swings the whole supply, which a blue light's 3 V keeps it from doing, so the
  example's right light stays lit for about 0.7 s, not 1.5 s. The check's bounds, 0.1 s to 5 s, are
  wide enough for both.
- **A buzzer on a supply that is not beside a flasher's light is refused**, with a problem naming its
  one use.
