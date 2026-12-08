# ADR 0073: Write the Zero's page: its first step, its parts, and its shutdown

**Status:** Accepted · 2026-12-08

## Context

A Pico circuit's page has a first step the engine writes, "Put the Pico across the middle", which
says where each of the circuit's pins lands; the drawing's introduction, which says where the Pico's
USB points at the drawing's quarter turn (ADR 0003); the Pico and its cable in the parts list; a note
to unplug the USB cable while the wiring changes; and a last step, "Test it from Thonny". A supply
circuit's page has the supply's step last instead, and its own lines and note (ADR 0032).

The Zero lies beside the board (ADR 0069), is joined to it by jumpers that name its header pins
(ADR 0070), and is tested by a script run over SSH (ADR 0071). Pulling the power from a running
Linux system can corrupt its card, which a Pico never risks.

## Decision

**The first step is the engine's: "Lay the Zero below the breadboard."** It says that its header
faces the board, that pin 1 is the square pad by the microSD slot, and which end that is at the
drawing's quarter turn. Every jumper after it is found by counting from pin 1, so it comes first, as
the Pico's step does, not last, as the supply's does.

**The drawing's introduction says where the Zero is**, as it says where the Pico's USB points: "A
Raspberry Pi Zero 2 W below the breadboard.", turned with the drawing.

**The parts list has the Zero's lines in the Pico's place:**

- "Raspberry Pi Zero 2 W, with its header soldered on. A Zero 2 WH comes with it."
- "A microSD card with Raspberry Pi OS on it, set up for SSH", linking Raspberry Pi's guide.
- "A 5 V, 2.5 A micro-USB power supply, into the port marked PWR IN." The other micro-USB port does
  not power the board.
- Female-to-male jumpers, as many as the circuit's jumper parts.

**Its note says to shut it down**: "Shut the Zero down with `sudo shutdown now`, and unplug its power,
while you change the wiring.", in the place of the Pico's "Unplug the USB cable".

**Its last step is "Test it over SSH"**: plug the power in and wait for the Zero to start, connect over
SSH, save the script as the file the page names, run it with `python3`, then the circuit's `test`,
which ends on Ctrl+C.

Each is an engine sentence, in English, French and Russian, as the Pico's are.

## Considered options

- **The Zero's step first, written by the engine, and its own lines and notes**: chosen. The reader
  needs the Zero and pin 1 before the first jumper, and every sentence that names the Pico has one
  that names the Zero.
- **The Zero's step last, as the supply's is**: rejected. A supply is connected once everything else
  is in; a Zero's pins are where every jumper starts.
- **No step for the Zero, the drawing alone showing where it lies**: rejected. Pin 1 is what the reader
  counts from, and the drawing at a quarter turn does not say it in words.
- **"Unplug the power" alone, as for a Pico**: rejected. It is the advice that corrupts a card.
- **One line for the Zero, its card and its supply together**: rejected. They are three things to
  buy, and the supply's port is where a reader goes wrong.

## Consequences

- **A Zero page is a Pico page's length**, its setup behind a link (ADR 0071).
- **The engine's sentences grow by the Zero's**, in three languages; the Russian ones wait for the
  owner's reader of Russian, with M6's.
- **The page says pin numbers the drawing prints names for**: the step names both, and the drawing
  numbers no pin but pin 1's pad, which is drawn square.
