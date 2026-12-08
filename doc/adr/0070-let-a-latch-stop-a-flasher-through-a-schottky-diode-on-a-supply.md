# ADR 0070: Let a latch stop a flasher through a Schottky diode, on a supply

**Status:** Accepted · 2026-12-08

## Context

The owner's circuit after the flasher with a buzzer (ADR 0068) is that flasher joined to the SR
latch (ADR 0066) through a diode, the two side by side on a full-size breadboard (ADR 0069), as the
video "fun with transistors" builds them: the latch decides whether the flasher runs. ratsnest knew
a diode in one use, on a light's way (ADR 0049), and refused any other; and three models, the
1N4148, the 1N4001 and the 1N4007, each taking about 0.7 V. ADR 0049 left the Schottky diode for a
circuit that needed one.

A diode from a flasher's transistor's base, its anode, to a latch's collector, its band, does it.
While that latch half is on, its collector sits near −, and the diode holds the flasher's base below
what turns it on: the flasher stops. While that half is off, its collector sits a couple of volts
above anything the flasher's base reaches, the diode lets nothing through, and the flasher runs.

The circuit was simulated in ngspice before anything was written, with the 2N3904's published model
and the same model at a gain of 120 and of 70, below the least the datasheet allows at these
currents, and with the flasher of ADR 0068, its buzzer's base resistor 10 kΩ:

- **A 1N4148 never stops the flasher.** It takes 0.5 V to 0.7 V, the latch's collector 0.1 V more,
  and the flasher's base, held at 0.6 V to 0.8 V, still turns its transistor on.
- **A Schottky diode stops it, when the latch can hold its collector down.** Its 0.1 V to 0.4 V
  leaves the base well below 0.5 V. Three models were tried: the 1N5819's published one, a small
  signal Schottky's, and that one made worse, taking 0.4 V.
- **The latch's resistors from each collector to the other base decide whether it can.** The latch
  half that stops the flasher now carries the flasher's base current, 0.4 mA, as well as its
  light's, 2.5 mA, on a base current those resistors set. With ADR 0066's 47 kΩ, a transistor of
  gain 70 does not hold its collector low enough, and the flasher keeps running; with 100 kΩ, the
  most ADR 0066 allows, a transistor of gain 120 cannot even keep the half it was set to. With
  22 kΩ, every transistor and every Schottky tried stops the flasher, and starts it again when the
  latch is set the other way.
- **The 1N5819 leaks the most**, tens of microamperes, which flows from the latch's other half while
  the flasher runs. It did not move the latch, at either resistor.
- **Turned round, it stops nothing, and spoils the latch.** Its band on the flasher's base, it holds
  the latch's collector down near the base's 0.7 V whenever that half is off, so the latch cannot
  keep its other light: that light lights only while its button is held. Nothing is damaged.
- **Which of the flasher's transistors it holds off matters with a buzzer.** Held off, the buzzer's
  transistor is silent, and the other stays on, its light lit. Holding the other off instead leaves
  the buzzer's transistor on, and the buzzer sounding for as long as the latch holds.

## Decision

**The 1N5819 joins the diodes ratsnest knows** (ADR 0039, ADR 0049): a 1 A Schottky diode, in a
black case with a grey band as a 1N4001's, which kits hold beside the 1N4007. On a light's way it
does as the others do, and the check counts it as taking 0.7 V there, as it counts them, more than
it takes, so that the rule on a light's way stays one.

**A diode on a supply has a second use: from a flasher's base to a latch's collector, by which the
latch stops the flasher.** The wiring check holds it to these rules:

1. **Its anode on the base of one of a flasher's transistors** (ADR 0046), **and its band on the
   collector of one of a latch's** (ADR 0066). The other way round is refused as in backwards: its
   band goes towards the latch.
2. **It is a Schottky diode, the 1N5819.** Any other is refused, saying that it takes too much to
   hold the flasher's base off.
3. **The latch's two resistors, each from a collector to the other base, are 22 kΩ at most**, so
   that the half that stops the flasher can carry its base current too. The latch's buttons'
   resistors keep ADR 0066's range.
4. **With a buzzer beside one of the flasher's lights, it holds that buzzer's transistor off**, so
   that the latch silences the buzzer rather than sound it.

A diode that is on no light's way, and not from a flasher's base to a latch's collector, is refused
as before, now naming both uses.

**The page says it**: the step's sentence is a diode's, as ADR 0049 has it; the parts list's line,
"1N5819 Schottky diode, in a black case."; and a note that the 1N5819 is a Schottky diode, taking
about 0.2 V where the others take 0.7 V, which the latch needs to hold the flasher off. The note
that a diode in backwards keeps its light dark is for a diode on a light's way, and a page with none
says instead which way round the diode from the flasher to the latch goes.

The example is `examples/latch-and-flasher.ts`, "SR latch and flasher": three AA batteries, on a
full-size breadboard, the latch of ADR 0066 on the left half, its crosswise resistors 22 kΩ, and the
flasher with a buzzer of ADR 0068 on the right half, the 1N5819 from the buzzer's transistor's base
to the collector under the latch's red light. RESET stops the flasher and silences the buzzer, and
SET starts it again. Every route for the diode through the bottom rows near the buzzer crowded a
value tag, so RESET stands inside the latch, beside its transistor, the buzzer one column further
left than in ADR 0068's example, the diode lies in row h from the red light's column, and a long
jumper arches under the board from its anode's column to the flasher's base, as Four buttons' does
(scratchpi's ADR 0166).

## Considered options

- **A 1N4148, the diode a kit always has**: rejected. It does not stop the flasher, at any gain
  simulated: what it takes, with the latch's collector, is what turns the flasher's transistor on.
- **Any Schottky diode, by its kind rather than its model**: rejected. ADR 0039 makes a part bought
  by its model one of a closed list, so that the drawing and the parts list say what to buy. The
  1N5819 is the Schottky diode kits hold; a small signal one, such as the BAT43, is one entry more
  when a reader holds one.
- **The 1N5819 counted at its own 0.3 V on a light's way**: not now. No circuit puts one there, and
  a light's way would then count each diode by its model rather than by how many there are, which is
  a rule of its own to write and test. Counted at 0.7 V, it can only refuse a supply that would have
  done.
- **ADR 0066's latch, its resistors 47 kΩ, as it is**: rejected. It stops the flasher with the
  transistors most readers hold, but not with one at the gain the datasheet allows, and the page
  must work with any 2N3904.
- **Smaller resistors still, 10 kΩ**: allowed, not chosen for the example. They stop the flasher as
  surely, and the dark light glows more brightly from the other half's base current. 22 kΩ is the
  largest that worked at every gain.
- **A resistor in series with the diode, or a transistor, to do the stopping**: rejected. The
  owner's video joins the two circuits through one diode, and one diode does it.
- **The diode on the latch's other collector**, so that SET stops the flasher: either works. The red
  light's half stopping it reads as "stop", and SET, beside the green light, as "go".

## Consequences

- **The owner's circuit can be built as the video has it**, and the page says why its diode must be
  a Schottky: a reader who has only a 1N4148 learns that it will not do before building it.
- **A latch that stops a flasher has resistors of 22 kΩ at most**, where a latch alone takes up to
  100 kΩ: the rule depends on what the latch is joined to, and a reader moving ADR 0066's example
  into this circuit unchanged is refused for its 47 kΩ.
- **The dark light of the latch glows a little more** than in ADR 0066's example, from the base
  current a 22 kΩ resistor lets through it.
- **The check now knows a diode in two uses**, and refuses one in neither naming both, a longer
  sentence for the reader who meant the first.
- **The 1N5819 on a light's way is counted as taking 0.7 V**, more than it takes, and the problem
  that says a diode leaves too little of the supply says 0.7 V of it too.
- **The example is not the two examples side by side**: RESET and the buzzer moved, and a long
  jumper arches under the board, where a reader looking for ADR 0066's and ADR 0068's layouts would
  expect each unchanged.
- **The page reads the gate from the wiring**, to choose its notes: a diode from a transistor's base
  to another's collector is the latch's, and every other one on a light's way.
