# ADR 0069: Let a circuit with a supply stand on a full-size breadboard, its rails split halfway

**Status:** Accepted · 2026-12-08

## Context

ADR 0002 gave ratsnest one breadboard, the half-size kind: 30 columns, rows a to j with the channel
between e and f, and four rails that each run its whole length. It rejected a full-size board for
one reason: many split their rails halfway along, and the wiring check models a rail as one strip,
so a layout correct on one full-size board would be wrong on another.

The owner's circuit after the flasher with a buzzer (ADR 0068) is the SR latch (ADR 0066) joined to
that flasher through a diode, and the video builds the two on one full-size breadboard. The owner
asked for that layout: the latch on the left half, the flasher on the right, as the video has them.
The latch alone uses 29 columns of a half-size board and the flasher 28, so the two do not fit on
one, and a second half-size board, which a Pico's circuit can have above the first
(scratchpi's ADR 0226), would stack them rather than set them side by side.

A full-size breadboard, an 830-point one such as the MB-102 sold in starter kits, has 63 columns
and four rails of 50 holes each, in groups of five. Some join each rail from end to end; others
break it in the middle, and print each rail's red or blue line in two halves to say so.

## Decision

**A circuit with a supply may stand on a full-size breadboard**, by `breadboard: "full"` in its
`setup`, beside `volts` and `rails`:

```ts
setup: { kind: "supply", volts: 4.5, rails: "bottom", breadboard: "full" },
```

Without it, or with `breadboard: "half"`, the board is half-size, as before. A circuit with a Pico
stays on a half-size board.

**The full-size board has 63 columns**, its holes named as the half-size board's are, `a45` or
`bottom+43`, and a hole past column 30 is refused on a half-size board. **Its rails have holes in
groups of five every six columns from column 1**, as the half-size board's, so to column 59: the
half-size board's 25 holes on each rail, then 25 more from column 31.

**Each of its rails is two strips, split between columns 29 and 31**, and the wiring check models
them so: what joins the right half of a rail to the left is a wire, which the circuit places. A
layout the check takes works on a board that splits its rails and on one that does not, since on
the second the wire joins what is joined already. The supply's leads stay in column 1, so the right
halves of the rails it is on carry nothing until a wire joins them, and a part on a half that
nothing joins to the supply is refused with a problem that says so. The drawing breaks each rail's
red or blue line in the middle, as a board that splits them prints it.

**There is no second board on a full-size one.** Its parts list asks for one full-size breadboard,
830 points, and its page says that the wires across the middle of the rails join their halves.

## Considered options

- **A full-size board whose rails run from end to end, as the half-size board's do**: rejected, for
  ADR 0002's reason. A reader whose board splits its rails would build a circuit with half of it
  unpowered, and nothing on the page would say why.
- **Asking the circuit which kind of rails its board has**: rejected. A reader buys whichever board
  the shop has; the circuit cannot know. Modelling the split asks one wire per rail of every circuit
  that crosses the middle, and works on both.
- **The two circuits on two half-size boards**, the second snapped above the first: rejected. It is
  not the layout the owner asked for, the second board is a Pico's arrangement, and the latch and the
  flasher would sit one above the other, their diode joining them across the boards' edges.
- **A full-size board for a Pico's circuit too**: not now. No circuit asks for it (ADR 0038), and the
  Pico's place, its labels and its pins' tags were all laid out for 30 columns.
- **64 columns, as some full-size boards have**: rejected. 63 is the 830-point board's, the one sold
  in kits; a circuit laid out on 63 columns fits on 64.
- **The rails' holes to column 63, or centred on the board**: rejected. Continuing the half-size
  board's groups keeps column 1 for the supply's leads, and every hole of a half-size layout where it
  was.

## Consequences

- **The latch and the flasher can be built side by side, as in the video**, on the board the owner's
  kit has.
- **Every circuit on a full-size board that uses both halves of a rail needs a wire across its
  middle**, which a reader with a board that does not split its rails will find needless. The page
  says why it is there.
- **A full-size drawing is twice as wide as a half-size one**: on a page, at 0° and 180°, it is drawn
  smaller, and at 90° and 270° it is twice as tall.
- **The drawing's width, its column numbers and its labels' ends now depend on the board**, as its
  Pico already did (ADR 0032): the drawing is told which board it draws, and so is the crowding check.
- **ADR 0002 is amended**: a circuit with a supply has a full-size board to choose, and a Pico's
  circuit still has the half-size one alone.
