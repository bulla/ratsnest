# ADR 0072: Lay the Zero past the breadboard's bottom edge, its header towards it

**Status:** Accepted · 2026-12-08

## Context

A circuit may start from a Raspberry Pi Zero 2 W (ADR 0071), which cannot sit in the breadboard. The
parts already drawn beside the board, the PIR (ADR 0056) and the LCD (ADR 0061), each lie past the
edge of the half their holes are on, `sideOf` their power hole, and past the bottom edge when a
second board is snapped onto the first one's top edge. A Zero's jumpers can go anywhere on the
board, so no hole says which edge is its own.

The breadboard is about 82 mm long and 53 mm high, and the Zero 65 mm by 30 mm. Its 40-pin header
runs along one long edge, pin 1 at the end by the microSD slot, and its mini-HDMI and its two
micro-USB ports are on the other long edge.

## Decision

**The Zero always lies past the breadboard's bottom edge**, at its own size, components up, its
header towards the board and its ports away from it, its middle under the board's. Seen at 0°, pin 1
is at its left-hand end. The engine places it, and `ZeroSetup` names no edge.

**A part on jumpers on a Zero lies past the top edge**, as ADR 0056 already puts a PIR whose holes
are in the top half of a single board. One whose holes would put it past the bottom edge meets the
Zero there, and the crowding check refuses it, saying why, as it refuses two such parts that meet.

## Considered options

- **Past the bottom edge, always**: chosen. A second board never takes that edge, the Zero's cables
  leave away from the board and from everything else drawn, and nothing has to be chosen or checked.
- **A `side` in the setup, `"top"` or `"bottom"`**: rejected. It would be chosen by hand in every
  circuit, the check would have to refuse an edge that clashes with a second board or a part on
  jumpers, and no circuit asks for the top.
- **The edge opposite the circuit's part on jumpers, chosen by the engine**: rejected. A rule that
  moves the board by what else is in the circuit makes the drawing harder to predict, for a case one
  record already answers.
- **Past the board's near end, where the Pico's USB and a supply are**: rejected. Along that end the
  Zero is 12 mm longer than the board is high, and lying the other way its header would face away
  from most of the board, its jumpers running the board's length.
- **The Zero's header away from the board, its ports towards it**: rejected. Every jumper would cross
  the Zero to reach the board, and its cables would run into it.

## Consequences

- **A Zero circuit with two breadboards can have no part on jumpers**, since ADR 0056 puts those past
  the bottom edge when there is a second board. The crowding check refuses it until a circuit needs
  it, and that circuit brings a record.
- **The drawing is taller by the Zero**, about 30 mm and a gap, below the board, at every quarter
  turn: a Zero circuit's picture is nearer square than a Pico's.
- **The labels past the board's far end are not in its way**: the Zero is shorter than the board,
  and centred, so it ends well short of them.
- **Where the Zero is follows the drawing's turn**, and the page says it, as it says where the Pico's
  USB points (ADR 0003, ADR 0076).
