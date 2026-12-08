# ADR 0074: Test a Zero circuit with a gpiozero script, run over SSH

**Status:** Accepted · 2026-12-08

## Context

A Pico circuit's `script` is MicroPython, and its page has a section for Thonny: open it, paste the
script, press Run, and Stop to end it. A script that needs a library the Pico lacks names it in
`libraries`, and its page says to save each file on the Pico (ADR 0062).

A Zero 2 W runs Linux, usually Raspberry Pi OS, and usually without a screen, reached over SSH from
another computer. Raspberry Pi OS has Python 3, and `gpiozero`, the library Raspberry Pi teaches
with, is installed by default, in its desktop and its Lite images alike.

## Decision

**A Zero circuit's `script` is Python 3 using `gpiozero`**, the same field as a Pico circuit's, a
`Text`: `LED(17)`, `Button(27, pull_up=False)`, in each language's own names, as the Pico's scripts
are.

**Its page assumes a Zero already set up**: Raspberry Pi OS on its card, on the network, and reached
over SSH. It links Raspberry Pi's own guide to that, once, and teaches none of it.

**The page's section says three things**: save the script on the Zero as a file named after the
circuit, `zero_push_button.py`; run it with `python3 zero_push_button.py`; stop it with Ctrl+C. A
circuit's `test` ends on Ctrl+C, where a Pico circuit's says to press Stop in Thonny.

**A Zero circuit has no `libraries`.** ADR 0062's are files saved on a Pico, which is not how a Linux
system gets a library, and no Zero circuit needs one yet. The first that does brings a record, and
chooses between `pip` and `apt` there.

## Considered options

- **Python 3 and `gpiozero`, run from a terminal over SSH**: chosen. It needs nothing installed, reads
  plainly, and is how most people use a Zero, without a screen.
- **Thonny, on Raspberry Pi OS's desktop**: rejected. The section would read almost as the Pico's
  does, but it needs the desktop image, a screen or VNC, and a desktop running in 512 MB.
- **`RPi.GPIO` or `lgpio` directly**: rejected. Lower level and wordier, and `gpiozero` runs on them
  where it needs to.
- **Teaching the Zero's setup on every page**: rejected. Writing a card, the network and SSH are the
  same for every circuit, would make each page longer than its circuit, and would go stale on
  Raspberry Pi's schedule rather than ratsnest's.
- **`libraries` for a Zero, as a `pip` package name**: not yet. Nothing needs it, and a package
  manager's choice is a decision of its own.

## Consequences

- **A Zero page cannot stand alone for a reader new to a Zero**: setting it up is behind a link.
- **The parts that need a library are refused on a Zero** until that record (ADR 0075): the LCD and
  the DHT20 among them.
- **The `circuit` skill writes `gpiozero` for each part a Zero may hold**, `RGBLED`, `TonalBuzzer`,
  `LEDBarGraph` and the rest, which is guidance in the skill, not the format.
- **A script's file name comes from the circuit's file**, as a page's does (ADR 0023), so the page can
  say it without the circuit saying it.
