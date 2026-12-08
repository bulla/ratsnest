# ADR 0066: Let two NPN transistors hold one light or the other, as a latch, on a supply

**Status:** Accepted · 2026-12-07 · Amended by ADR-0070 (a latch that stops a flasher has its resistors from each collector to the other base at 22 kΩ at most)

## Context

The owner brought the next circuit from a video, "fun with transistors": an SR latch, two NPN
transistors that hold one light or the other, a set button lighting one and a reset button the
other, each light staying lit once its button is let go. The owner asked for a green light and its
set button on the left, a red light and its reset button on the right, and noted that the video's
resistors are all of one value.

The video wires each light under its transistor's emitter, and every resistor is 1 kΩ: each
transistor's collector is pulled up to + through one, and feeds the other's base through two more,
with a button putting + between those two. It works there because both its lights are blue. The
transistor that is on holds its collector about one light's drop above −, and the one that is off
needs about 0.6 V more than its own light's drop at its base to turn on. A green light drops up to a
volt more than a red one, so with the green one lit, the red transistor turns on too, and the latch
could only ever hold red.

On a supply, a transistor had one use, half of a flasher (ADR 0046), and every button had to switch
a light by being held (ADR 0033). Neither fits a latch, whose buttons only start what the
transistors then hold.

## Decision

**A transistor on a supply has a second use: half of a latch.** The wiring check holds a
transistor to a flasher's rules when a capacitor joins its base to another transistor's collector,
and to a latch's when a resistor does:

1. **An NPN**, its emitter on −, and a light on its collector from + through one resistor of 220 Ω to
   1 kΩ, as for a flasher (ADR 0046).
2. **Its base fed from another transistor's collector through one resistor of 10 kΩ to 100 kΩ.**
   While the other is off, its collector is pulled up through its light, and this resistor turns this
   one on; while the other is on, its collector is near −, and this one is off.
3. **Its base fed from + through one resistor of 10 kΩ to 100 kΩ and a button**, and from + by no way
   without one. Pressing the button turns this transistor on, which turns the other off, and the two
   hold so when it is let go. That button is the latch's set or reset button, and switches no light
   by being held, so the check that every button does leaves it out.

Each transistor's rule names the other only as "another transistor's collector", so two of them,
each held to it, are the latch, as two flasher halves are a flasher.

**The base resistors are ten times a light's at the least.** The light of the transistor that is off
carries the other's base current, so it glows unless that current is small next to its own: 10 kΩ
against a light's 1 kΩ lets it a tenth or less. The range is the flasher's, 10 kΩ to 100 kΩ, and the
page's note on a base resistor on a supply holds for both.

**The example is `examples/sr-latch.ts`**: three AA batteries, two 2N3904s, a green light on the
left transistor's collector and a red one on the right's, each through 1 kΩ, four 47 kΩ base
resistors, and SET on the left, RESET on the right. At 4.5 V, 47 kΩ lets 30 µA to 80 µA into a base,
which a 2N3904 turns into all of a light's 2.5 mA, and lets the dark light about the same, which it
barely shows.

## Considered options

- **The video's circuit, every resistor 1 kΩ, the lights under the emitters**: rejected. With a red
  light and a green one, it holds red only, as above. With two lights of one colour it works, but
  the check would have to know a light's drop to the tenth of a volt to tell which pairs latch.
- **The lights on the collectors with every resistor of one value**: rejected. A base resistor as
  small as a light's lets the dark light half the lit one's current, and a light's resistor as large
  as a base's leaves the lit one too dim. Two values, 1 kΩ and 47 kΩ, are the fewest that work.
- **A pull-up from each collector to + beside its light**, so that the dark light carries nothing:
  not now. It is two more resistors, and their current, for a glow the 47 kΩ resistors already make
  faint; the owner chose the six.
- **Buttons that take a base to −**, turning a transistor off rather than on: rejected. It needs no
  resistor for a button, but the set button then goes on the far transistor, the one that is not its
  light's, and its wire crosses the board. A button from + through a resistor sits beside its own
  light, as the owner asked.
- **The latch as one shape the check looks for whole**: rejected, as for the flasher (ADR 0046). Its
  problems would name the circuit rather than the part that is wrong.
- **A check that the two halves latch, by simulating them**: rejected. The rules above are the
  latch; a simulation would need every part's real curves, and say no more than they do.

## Consequences

- **A reader can build a memory of one bit** on three AA batteries with a starter kit's parts, and
  see it hold.
- **A button on a supply may now switch no light by being held**, when it sets a latch. Every other
  button is still held to switching a light.
- **The dark light may glimmer** in a dark room, from the other transistor's base current. The
  example's `test` says so.
- **Pressing both buttons at once lights both lights**, and which one stays lit when they are let go
  is chance. That is what an SR latch does with both its inputs set; the example's `test` says so.
- **A transistor on a supply with neither a capacitor nor a resistor from another collector to its
  base is refused**, with a problem naming both uses.
