# ADR 0065: Let the Pico read the light through a phototransistor, its collector on 3V3

**Status:** Accepted · 2026-11-29

## Context

The second of the owner's two light sensors (ADR 0064) is a phototransistor, in the same worksheet's
circuit in the LDR's place. It looks like a light: a clear 5 mm case, flat on top, on two legs, a
dark chip inside it. It has no base leg: light falling on the chip lets current flow from its longer
leg, the collector, to its shorter one, the emitter, more the brighter it is, and almost none in the
dark. The emitter's side of the rim is flat, as a light's cathode's is. Wired the wrong way round it
lets nothing through, whatever the light. Like the LDR, it is sold by no model a kit names.

## Decision

**The part is `{ kind: "phototransistor", collector, emitter }`**, placed in its step as a resistor
is, its legs in one row, one hole apart, named by role (ADR 0041). It has no model (ADR 0039), for
the LDR's reasons: a kit names none, and the circuit works with any.

**It is read as the LDR is** (ADR 0064), the collector where the LDR's one leg is, and the wiring
check holds every phototransistor on a Pico to that use:

1. **Its collector on 3V3(OUT).** Its emitter there instead is refused as the part in backwards,
   saying which leg is which.
2. **Its emitter straight on one analogue GPIO**, GP26, GP27 or GP28, with nothing else on it but:
3. **One resistor from that pin to ground, of 1 kΩ to 100 kΩ.** 10 kΩ turns the fraction of a
   milliampere it lets through in a lit room into a voltage near the middle of the pin's range.

On a supply it is refused, as a part that needs a Pico.

**It is drawn standing, seen from the front**, as a light is: a clear case, its sides straight and
its top flat, 5 mm wide, over a rim 5.8 mm wide that is flat on the emitter's side, standing 1.2 mm
above the board, so that it stands over the two rows above its legs. Inside it, seen through it, the
collector's leg widens into the shelf the dark chip sits on, and the emitter's thin post is joined to
the chip by a wire. The case is drawn opaque, so that the holes behind it do not show through. The collector, the longer leg, has a kink, as a light's anode has. Nothing is printed on it, so
it turns with the board. A value tag keeps off it, and a light's leader rises over it (ADR 0050). Its
two colours are tokens, the same in both themes.

**The page says it**: the step's sentence, "A phototransistor: its longer leg, the collector, in e24,
and its shorter leg, the emitter, in e25."; the parts list's line, "Phototransistor in a clear 5 mm
case, flat on top, a dark chip inside."; the LDR's note on its resistor; and a note, that its longer leg is the collector, which goes towards 3V3(OUT), that its
emitter's side of the rim is flat, and that the more light falls on it, the more current it lets
through, which its resistor turns into a voltage an analogue pin reads, and that put in the wrong way
round it reads dark in any light, and takes no harm.

The example is `examples/phototransistor-sensor.ts`: the LDR's example with the phototransistor in
its place, the same pins and the same script.

## Considered options

- **Its collector on 3V3(OUT), its emitter on the pin and the resistor**: chosen. It is the
  worksheet's way round, and the LDR's place, so the two examples differ by one part.
- **Its emitter on ground and its collector on the pin, the resistor up to 3V3(OUT)**: rejected for
  the one use. It works, but the reading falls as the light rises, and the two sensors would be
  wired two ways for one circuit.
- **A model from a closed list**: rejected, as the LDR's was (ADR 0064).
- **Drawn as a light, its lens domed, in a colour of its own**: rejected. Its flat top and the chip
  that shows through its clear case are what tell it from a light, which a domed lens would hide; and
  a clear light is drawn pale already.
- **`PT` printed on it**: rejected. Nothing is printed on the real one, and ADR 0040 prints what is
  on a part's body, not a name for it.
- **Drawn as tall as a light, 8 mm above its legs**: rejected. Its flat-topped case is shorter than
  a domed lens, and at a light's height it would hide a third row, which the example reaches its legs
  from.

## Consequences

- **A circuit can read the light through either sensor its kit has**, with one wiring and one
  script.
- **Its reading saturates sooner than the LDR's**: in a bright room it can let through enough to
  hold the pin near 3.3 V. A smaller resistor takes the top back, and the page's note says what the
  resistor does.
- **It is drawn shorter than life**, its case 4.5 mm above its rim where a real one is near 6 mm,
  so that the row above it stays in view.
- **A reader can mistake it for a light**, as people do: the page's sentence calls it a
  phototransistor, and its parts list's line says how to tell it.
- **The engine's Russian grows** by its sentence, its parts list's line and its note.
