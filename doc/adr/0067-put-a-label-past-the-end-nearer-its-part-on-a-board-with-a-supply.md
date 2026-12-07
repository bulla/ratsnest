# ADR 0067: Put a label past the end nearer its part, on a board with a supply

**Status:** Accepted · 2026-12-07

## Context

Every label on the first board goes past its far end (ADR 0024), because the near end is the Pico's:
its USB cable is drawn there, and the Pico itself takes columns 2 to 21. ADR 0027 let a part on the
second board take the end nearer to it, and turned down the same for the first board, since a part
at column 1 would put its label where the cable is.

A circuit with a supply has no Pico (ADR 0032). Its parts can be anywhere along the first board, and
the SR latch (ADR 0066) has them at both ends: SET and its green light on the left, RESET and its red
light on the right. The owner asked for each side's labels on its own side, SET's and the green
light's past the left-hand end, RESET's and the red light's past the right-hand one. With every label
past the far end, the green light's leader ran the length of the board, over both transistors and the
red light, to a label beside RESET's.

What is beside the near end instead of a cable is the supply's cell, its leads running into column 1
of its rails (ADR 0032).

## Decision

**On a board with a supply, a part's label goes past whichever end is nearer to it**, by its middle
column, as a second board's part's does (ADR 0027): 1 to 15, the near end; 16 to 30, the far end.
Beside a Pico, every part on the first board keeps the far end.

**A label past the near end keeps off the supply**, its cell and its leads: the labels that would
come before it, in their order along the end, are packed back from it as far as they need, and the
rest start past it, so that no label lies on the cell and no leader crosses its leads.

This amends ADR 0024, whose far end now holds for the first board beside a Pico, and ADR 0027, whose
"nearer end on either board" is now chosen where there is no Pico.

## Considered options

- **The nearer end, on a board with a supply**: chosen. The reason ADR 0027 kept the first board's
  parts at the far end is the Pico's cable, and a supply has none; its cell is smaller, and labels
  keep off it.
- **A label's end written in the circuit**, as the owner's request was about one circuit: rejected.
  A circuit says nothing about how it looks (ADR 0006), and the rule gives the latch what was asked
  for by itself.
- **The nearer end only for a circuit whose parts are at both ends**: rejected. It is the same rule
  with an exception that a reader would have to work out, and a board with every part at one end
  gets the same labels either way.
- **Labels past the near end allowed over the cell**, the picture's words on the silver: rejected. At
  270° SET's label lay on the cell's voltage.
- **Labels past the near end always past the supply**, never before it: rejected. Their leaders then
  cross its red and black leads, as BTN1's and the red light's did on the battery and button.

## Consequences

- **The SR latch's labels are on their own sides**, at every turn.
- **Every circuit with a supply whose parts are on the left-hand half changes its picture**:
  ratsnest's battery and button, fading light, capacitor tester, one light or the other and two
  buttons, three lights, and their pages in every project that has them, once it updates.
- **A label past the near end can stand further from its part than it would**, packed back from the
  supply, and the picture grows on that side to hold it.
- **The `circuit` skill's advice on leaders** names the end a part's label is past, rather than the
  far end.
