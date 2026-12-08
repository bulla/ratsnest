# ADR 0077: Draw the Zero from Raspberry Pi's published measurements

**Status:** Accepted · 2026-12-08

## Context

The drawing in `src/drawing/` is an adaptation of the Raspberry Pi Pico 2 W pinout, © Raspberry Pi
Ltd, under CC BY-SA 4.0, so the whole folder is CC BY-SA, by folder, and everything else in
ratsnest MIT (ADR 0018). The Pico is drawn from the millimetres of its datasheet's mechanical
specification, in the look its pinout figure gave it.

The Zero 2 W (ADR 0071) has a mechanical drawing on Raspberry Pi's product-information site, a PDF
that gives its outline, its mounting holes, its header's place and its ports' in millimetres. No
licence is stated for it, and the only claim of CC BY-SA found for Raspberry Pi's mechanical
drawings was on a third party's site, about older boards.

## Decision

**ratsnest draws the Zero itself, from the measurements in Raspberry Pi's mechanical drawing**: its
outline and corners, its mounting holes, its header's two rows and pin 1's square pad, its microSD
slot and its three ports, in the drawing's existing style and in tokens (ADR 0004). Nothing is traced
or copied from the PDF.

**The Zero's drawing is in `src/drawing/`, and is CC BY-SA 4.0 with the rest of the folder.** It
shares the breadboard's and the jumpers' code, which is the adaptation.

**A Zero circuit's credit says what it is drawn from**: the `circuit` skill's default keeps the
breadboard's attribution, which is still the adapted drawing, and says that the Zero is drawn from
Raspberry Pi's published dimensions. It does not say that Raspberry Pi licensed that drawing.
`ATTRIBUTION.md` says the same, when the drawing lands.

## Considered options

- **Drawn by ratsnest from the measurements, in `src/drawing/`**: chosen. A dimension is a fact,
  taken as the Pico's are; the folder's rule stays one rule; and the Zero looks like the Pico beside
  it.
- **The PDF's artwork, traced or embedded**: rejected. Its licence is unknown, and it would not look
  like the rest of the drawing.
- **The Zero's drawing in an MIT folder of its own**: rejected. It would need the breadboard's helpers,
  which are CC BY-SA, copied out of `src/drawing/`, which is the move ADR 0018 warns about.

## Consequences

- **A page with a Zero is CC BY-SA in its drawing**, as every page is, and says so in its footer.
- **The Zero's measurements are written in the code with where they come from**, as the Pico's are
  in `geometry.ts`, so that a reader can check them against the PDF.
- **If Raspberry Pi states a licence for the mechanical drawing**, nothing here changes: nothing was
  taken from it but its numbers.
