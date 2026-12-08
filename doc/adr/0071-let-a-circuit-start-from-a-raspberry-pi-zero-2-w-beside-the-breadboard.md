# ADR 0071: Let a circuit start from a Raspberry Pi Zero 2 W beside the breadboard

**Status:** Accepted · 2026-12-08 · Amends ADR-0002 (a Zero 2 W is a second board), ADR-0034 (`Circuit` has a third shape) and ADR-0037 (`"zero"` is a third `kind` of setup)

## Context

ADR 0002 draws a Pico 2 W and nothing else, and says another board waits for a record of its own,
written when a circuit needs it. ADR 0037 says what a circuit's breadboard starts with, in its
`setup`, `"pico"` or `"supply"`, and that a new start is a new `kind`. The roadmap's Later has had
"other boards" since M0.

The owner has a Raspberry Pi Zero 2 W and wants to build circuits on it: first the push button,
ratsnest's first Pico circuit, then the PIR motion sensor (ADR 0055) on a Zero. The Zero 2 W is a
65 mm by 30 mm computer that runs Linux, with a 40-pin header along one long edge. Its header is two
rows of pins, so it cannot straddle the channel as the Pico does, and there is no plain "Zero 2":
the Zero 2 W is the only board of its name.

## Decision

**A circuit may start from a Raspberry Pi Zero 2 W: `setup: { kind: "zero" }`.** It lies beside the
breadboard (ADR 0072), not in it, and every connection from it to the board is a jumper the circuit
places (ADR 0073). Its script is Python 3, run on the Zero (ADR 0074).

**`Circuit` becomes `PicoCircuit | SupplyCircuit | ZeroCircuit`**, and `Setup` becomes
`PicoSetup | SupplySetup | ZeroSetup`. `ZeroCircuit` extends `CircuitBase`, as the other two do
(ADR 0036): its `setup` is a `ZeroSetup`, and it has the Pico circuit's lights, buttons and buzzers,
each naming its pin as a `GpioPin`, read on a Zero as a BCM GPIO number, and a `script`. It has no
`libraries` (ADR 0074). Which parts it may hold is ADR 0075.

**A circuit on a Zero stands on one half-size breadboard**, as a Pico's does (ADR 0069 keeps the
full-size board for a circuit with a supply), with a second above it where it needs one.

**`ZeroSetup` holds its `kind` and nothing else.** The engine places the Zero, and nothing about where
it lies or how it is powered is the circuit's to choose. A field beside the `kind`, a `model` for the
original Zero W whose header is the same, is a record of its own when a circuit asks for it.

**The Zero is a setup, not a part.** It has no name of its own, as the Pico has none: ADR 0057's
names are for parts outside the board, and the page calls the Zero by what it is.

**The format stays at 2.** No circuit file breaks, and two unions only gain a member, which the
release computes as an addition, raising the last number while versions are 0.y.z
(ADR 0017, ADR 0021).

This amends ADR 0002, whose Pico 2 W was the only board: a Zero 2 W is a second one, and the
breadboard is still the half-size one. It amends ADR 0034, whose `Circuit` had two shapes, and
ADR 0037, whose `kind` was `"pico"` or `"supply"`. Everything else in them stands.

## Considered options

- **A third `kind`, `"zero"`, with nothing beside it**: chosen. It is what ADR 0037 said the next
  start would be, the word a reader uses for the board, and as short as `"pico"`, which also names one
  model in a family.
- **`"pi-zero-2-w"` or `"zero2w"`**: rejected. Exact, but they would be the only setup to spell out a
  model, and would make `"pico"` look as though it ought to be `"pico-2-w"`.
- **The Zero as a part, placed in a step, as the PIR is**: rejected. The Zero runs the script that
  tests every other part; what a circuit may hold, its script and its page all follow from it, which
  is what a setup is.
- **A T-cobbler across the channel, the Zero on a ribbon cable**: rejected. It would look like the
  Pico's setup and keep holes for its pins, but it is another thing to buy, takes about twenty of the
  board's thirty columns, and is not how the owner builds on a Zero.
- **A board described by data, its outline and pins, as ADR 0002 rejected for now**: still rejected.
  Two boards are not yet a pattern, and the refactor before the Zero (M30) is to find what the two
  share before anything is made general.

## Consequences

- **A circuit can be built on a Zero 2 W**, and its page says how, from the Zero beside the board to a
  script run over SSH (ADR 0076).
- **The engine has to know two boards.** The pin list, the power the wiring check knows, where the
  board lies and what the page says all assume a Pico today. M30 pulls them into one description of
  a board, and proves it by every example's page coming out byte for byte the same, before M31 adds
  the Zero.
- **The surface gains `ZeroSetup` and `ZeroCircuit`**, and every member a third shape brings. Nothing
  is removed, so the release is not a breaking one.
- **A light's `pin` means two things**: GP15 on a Pico, GPIO15 on a Zero, the same `GpioPin` read by
  the board. The field checks hold each to its board's own list (ADR 0073).
- **The `circuit` skill asks a third way**, when a request does not say: a Pico, a supply or a Zero.
- **The examples are `zero-push-button.ts` and the motion light on a Zero**, the second only once the
  first is built.
