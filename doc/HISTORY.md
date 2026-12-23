# History

What ratsnest has become, milestone by milestone, and the log of how it got there. Each milestone
below carries the paragraph that summed it up and the items it finished; the items it left open go
to [`ROADMAP.md`](ROADMAP.md), gathered by kind. Why each thing is the way it is lives in
[`adr/`](adr/).

When a piece of work lands, its checklist moves here under a heading of its own, its open items go
to the roadmap's Open points or Backlog, and the Log below gets an entry.

## Milestones

### M0: the design

M0 is done: twenty records, argued one question at a time by `/interview` on 2026-11-20, and no
code. ratsnest started as a stand-alone copy of scratchpi's wiring pages and became a builder: a
command-line tool, shipped as one executable per platform, that reads a circuit written as data in a
project of its own and makes a self-contained page in a chosen orientation, theme and language.
Several choices were tried before they were made, on this container with Node taken off the `PATH`:
Bun, Vitest on Bun and Deno for the runtime; Solid 2 on Bun, for later; Nunito's coverage and
metrics against five other fonts; and a compiled executable on five systems. What they found is in
each record, and the traps they turned up are in `CLAUDE.md`'s Notes.

- [x] What ratsnest starts from, and what it draws: ADR 0001, ADR 0002
- [x] What an asset is, and the inputs that make it: ADR 0003 to ADR 0005
- [x] What a circuit is, written as data with everything that computes outside it: ADR 0006,
      ADR 0007
- [x] The stack: no framework, Bun entirely: ADR 0008, ADR 0009
- [x] Languages, Cyrillic included, and the font: ADR 0010 to ADR 0012
- [x] Publishing as Artifacts, and from where: ADR 0013, ADR 0019
- [x] A builder, circuits in projects of their own, and their migrations: ADR 0014, ADR 0015
- [x] Shipping, versions, licences and continuous integration: ADR 0016 to ADR 0018, ADR 0020
- [x] The `circuit` skill, which keeps every circuit declarative and every page alike
- [x] `CLAUDE.md`'s Status, Design and Stack from the records, and the roadmap

### M1: the frame

M1 is done: everything the code will stand on, and no engine yet. Every dependency is pinned at
the Stack's versions, two patches that came out after the owner confirmed them taken as ADR 0009
asks, and the first tests hold the repository's own rules. The workflow passed on its first run, on
Linux, Windows and macOS, and its gate, `ci`, is the one check to require. Biome 2.6 turned out to
format Markdown as well, and at the owner's choice it formats every file, the records included.

- [x] `package.json` with every dependency pinned exactly at the versions in `CLAUDE.md`'s Stack
      (ADR 0009), `packageManager` naming Bun `1.4.5`, and `version` `0.0.0` (ADR 0017)
- [x] `tsconfig.json`, `biome.json`, and the scripts: `lint`, `format`, `typecheck`, `test`
- [x] A first test that runs, so `bun run test` has something to pass
- [x] `.github/workflows/`, the workflow for every pull request: lint, typecheck and test, on Bun
      alone, on Linux, Windows and macOS, which a public repository runs for free (ADR 0020)
- [x] `CHANGELOG.md`, with an empty _Unreleased_, and the pull request check that a change users get
      has its line there, unless labelled `no changelog` (ADR 0017, ADR 0020)
- [x] `LICENSE`: MIT, held by bulla (ADR 0018), added as soon as the repository was public, since a
      public repository with no licence reserves every right
- [x] `CLAUDE.md`'s Commands table, with how to run a single test
- [x] `CONTRIBUTING.md`, the walkthrough for working on ratsnest: what to install, each command with
      what it should print, how work is done here (`develop`, records, the roadmap, the changelog,
      the skills) and where to read next, every step run as it is written
- [x] The `/setup` skill, which follows `CONTRIBUTING.md` step by step, runs each, checks what it
      printed and explains what did not, and holds no steps of its own

### M2: the copy

M2 is done: scratchpi's drawing, wiring check and page generator are in `src/`, and a page is made
from a circuit and a layout handed in, in English or French, the same file every time. Nothing in
`src/` names a circuit: the tests build on seven test circuits, scratchpi's renamed by what they
hold. The drawing came over unchanged, and is the same, byte for byte, as on scratchpi's own pages.
What tied the page to the app went, and with it the French of scratchpi's layouts, which belongs to a
circuit now (M3).

- [x] scratchpi's breadboard model, drawing, wiring check and page generator in `src/`, the drawing
      in `src/drawing/` (ADR 0001, ADR 0018)
- [x] `ATTRIBUTION.md`, as the drawing arrives: its source, its licence, what was changed, and the
      folder it covers (ADR 0018)
- [x] Its tests ported to `bun:test` and passing, jsdom running the page's script (ADR 0009)
- [x] What tied it to scratchpi's app gone: the back link, the theme handed over, the language twin,
      the app's words and records (ADR 0004)
- [x] One page made from a circuit built in a test, in English, dark, at 0°, and looked at in
      Chromium beside scratchpi's

### M3: circuits as data

M3 is done: a circuit is one declarative file in format 1, every text keyed by language, read as
data with Babel and never run, and checked field by field, its format first and its wiring last.
`bun run ratsnest check` and `bun run ratsnest generate` run from source, and scratchpi's seven
circuits are the examples, in English and French. Two records came out of it: the format is one file
of types of its own, apart from the engine's model, which `init` will copy alone (ADR 0022), and a
page is written into `pages/`, named by its four inputs (ADR 0023).

- [x] The `Circuit` type, format 1: what a circuit is, where its parts go and its test script, every
      text keyed by language (ADR 0006, ADR 0010, ADR 0015)
- [x] A circuit file read as data, parsed and never run, with its fields checked and its format
      refused when it is not the current one (ADR 0007, ADR 0015, ADR 0016)
- [x] The declarative check, and the check that nothing in `src/` names a circuit (ADR 0007)
- [x] scratchpi's seven circuits ported to `examples/` as declarative files, each passing the wiring
      check (ADR 0014)
- [x] `bun run ratsnest check` and `bun run ratsnest generate`, from source (ADR 0014)

### M4: the font

M4 is done: every page carries Nunito, cut by Google's subsetter to ratsnest's characters, under a
family name of ratsnest's own, and the drawing measures every word it writes in the same files with
fontkit. The narrow no-break space is drawn as Nunito's thin space, and a character Nunito lacks is
refused in a circuit's words and fails a test in the engine's.

- [x] `fonts/`: Nunito's Latin and Cyrillic files from Google's subsetter, the address that made each,
      and the font's licence (ADR 0012)
- [x] Every drawn word measured with `fontkit`, replacing the count of characters (ADR 0011, ADR 0012)
- [x] The test that fails on a character a page writes and the files lack, and the narrow no-break
      space written as Nunito's thin space (ADR 0012)

### M5: four orientations

M5 is done: the drawing turns by any quarter turn, never mirrored, every word upright, the labels past
the board's far end (ADR 0024), and a standing board stands beside the steps. `ratsnest check` refuses
a word that crowds at any of the four, and the examples moved two pull-downs so that none does.

- [x] The drawing turned by 0°, 90°, 180° or 270°, never mirrored, every word upright (ADR 0003),
      its labels past the board's far end (ADR 0024)
- [x] The page arranged around a vertical drawing
- [x] The overlap checks run at all four orientations (ADR 0003, ADR 0007)

### M10: updating

M10 is done: `ratsnest update` moves a circuits project to a newer ratsnest, the latest release by
default. A compiled ratsnest fetches that version's executable, runs it beside itself to be sure of
its version, puts it in its own place, renamed first on Windows, and runs it to move the project on:
every circuit migrated, the type and the skill replaced, `ratsnest.json` set, and the checks run. Run
from its source, ratsnest moves the project to its own version alone. A project is never moved back.

- [x] `ratsnest update`: the newer executable fetched and put in place, renamed first on Windows,
      then the migrations, the skill and the type replaced, and the checks (ADR 0015, ADR 0016)
- [x] The migrations' runner and their test harness, proven on a migration made for the purpose
      (ADR 0015)
- [x] A printer for writing a circuit file back with its comments (ADR 0015)

### M9: releases

M9 is done: every release's version is computed from what changed on the public surface, checked
again when it is tagged, and published by the release workflow only once its executables have run
on Linux, Windows and macOS. A release reaches the protected `develop` by pull request, and its tag
is pushed after the merge. The first release published is 0.1.1: 0.1.0 was tagged, and its run
failed on Windows.

- [x] The public surface as data, and its snapshot in `api/` (ADR 0017)
- [x] `bun run release`: the version computed, the changelog moved, the snapshot written, the
      commit and the tag (ADR 0017), brought to `develop` by pull request (ADR 0030)
- [x] The workflow for every `v*` tag: the rule checked, five executables built, each run on its own
      system, and only then the GitHub Release (ADR 0020)
- [x] The first release, which says by its number that anything may still change (ADR 0021):
      0.1.0 tagged and never published, 0.1.1 published on 2026-11-22

### M7: the executable, and circuits projects

M7 is done: ratsnest builds into five executables, one per platform, each carrying Bun and Nunito,
and `install.sh` puts the right one on the `PATH`. `ratsnest init` makes a circuits project, and the
owner's first, `bulla/rnest-circuits`, made from a local build, holds two circuits whose pages are
published. The compiled examples, which ran on Linux alone in pull requests, run on all three
systems since 0.1.1.

- [x] `bun run build`: the five executables with `--conditions=browser`, and `NOTICES` (ADR 0016,
      ADR 0018)
- [x] The pull request workflow checking the examples with the compiled Linux executable (ADR 0020),
      every page compared byte for byte with the source's, and on Windows and macOS since 0.1.1
- [x] `ratsnest init`: `ratsnest.json`, the `Circuit` type in `.ratsnest/`, `tsconfig.json`,
      `circuits/`, the `circuit` skill, and a tracked `ARTIFACTS.md` (ADR 0014, ADR 0016, ADR 0019),
      and `pages/` ignored (ADR 0025)
- [x] An executable older or newer than its project's `ratsnest.json` saying so (ADR 0016)
- [x] `install.sh` (ADR 0016), and `rnest` beside it (ADR 0029)
- [x] The owner's first circuits project, made by `init` from a local build: `bulla/rnest-circuits`,
      then `ernest-circuits`, on 2026-11-21
- [x] The README's _Get started_, for people using ratsnest: install it, `ratsnest init`, `/circuit`

### M8: publishing

M8 is done: the `circuit` skill publishes a circuits project's pages as Artifacts, one per set of
four inputs, keeps their links in `ARTIFACTS.md`, and looks for a page by its
`<meta name="ratsnest">` where the file has no row. `bulla/rnest-circuits` published three pages
this way. The owner signed off the second item; no fresh-session trial of it is recorded.

- [x] The `circuit` skill's publishing steps, end to end, from a circuits project: `ARTIFACTS.md`, the
      search by `<meta name="ratsnest">`, and the Artifact tool (ADR 0013, ADR 0019): three pages of
      `bulla/rnest-circuits` published and recorded on 2026-11-21
- [x] A page published, then found again from a fresh cloud session without `ARTIFACTS.md`, signed
      off by the owner on 2026-11-22

### M12: circuits without a Pico

M12 is done: a circuit can do without a Pico, powered by a supply on one pair of rails in its place,
at 3, 3.7, 4.5 or 5 V, with plain lights and buttons that name no pin, held by the wiring check to
its + and − rails, and drawn with a small cell beside the board. On the way the format rose to 2:
every circuit says what its breadboard is set up with, has one `test`, and may carry its own credit
(ADR 0035 to ADR 0037), and `rnest update` moves a format 1 circuit on. 0.2.0 releases it.

- [x] The design, by interview: a supply on one pair of rails in the Pico's place (ADR 0032), the
      wiring check it is held to (ADR 0033), and `Circuit` as one type with two shapes (ADR 0034)
- [x] The format: a supply's `setup`, lights and buttons without `pin`, and `test`, in `Circuit`'s
      second shape, read and checked field by field, and a Pico's part refused in a supply circuit;
      the `credit` any circuit may have (ADR 0035), in both shapes; and the `setup` every circuit
      says it starts from, a Pico or a supply (ADR 0037), in format 2 (ADR 0036)
- [x] The wiring check's rules for a supply circuit (ADR 0033), the short sought with every button
      held, and the lights that need about 3 V refused at 3 V
- [x] The cell drawn beside the board's near end, its leads in column 1 of its rails, outlined for
      both themes, and its colours in `tokens.css`
- [x] The page's words in English, French and Russian: the last step, the four supplies in the parts
      list, the rails' legend, the notes, the drawing's introduction and the footer. The footer is
      the circuit's credit since ADR 0035, and the `circuit` skill's default for a supply circuit
      does not begin with the Pico
- [x] The `circuit` skill asks: a Pico or a supply, and then which voltage and which rails
- [x] `examples/battery-button.ts`, in English and French, and a supply circuit among the tests'
      fixtures, with a variant for every rule it is refused by
- [x] 0.2.0, made by `bun run release` and brought to `develop` by pull request (ADR 0030)

### M13: the electrolytic capacitor

M13 is done: the first new part, with the circuit that teaches it (ADR 0038). On a supply, a button
charges an electrolytic capacitor across a light and its resistor, and once it is let go the light
fades out. The wiring check holds the capacitor to that one use (ADR 0043), and the drawing stands it
on its legs, a navy can with its value printed on it and a stripe down its − side.

- [x] The design, by interview: new parts each with the circuit that needs it (ADR 0038), real
      models from a closed list (ADR 0039), print on the body (ADR 0040), and no name of their own
      (ADR 0041); and this part's details, worked out alone at the owner's asking (ADR 0043)
- [x] The format: `{ kind: "electrolytic", microfarads, plus, minus }`, read and checked field by
      field, and allowed in a circuit with a supply
- [x] The wiring check's rule: the right way round, its − leg on −, its + leg between a button and a
      light's resistor, and the two slow enough to see the light fade, 0.2 s at least; and on a Pico,
      refused, with no use there yet
- [x] The drawing: a navy can, a pale stripe with minus signs, an aluminium top, a kinked + leg and
      its value printed upright at every quarter turn, its colours in `tokens.css` and its prints held
      to 4.5:1; a value tag keeps off it
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's line,
      rated 16 V or more, and the note that it goes in one way round
- [x] A capacitance written in a circuit's own words refused, as a resistance is (ADR 0011)
- [x] `examples/fading-light.ts`, in English and French, and a test circuit with a variant for every
      rule it is refused by

### M14: the NPN transistor

M14 is done: a pin switches a light through a 2N3904, the second new part with the circuit that
teaches it (ADR 0038, ADR 0044). The pin feeds only the transistor's base through a resistor, and the
light's current comes from 3V3. The drawing stands a black TO-92 on its legs, `NPN` and its model
on its flat face and each leg's letter above it.

- [x] The design, worked out alone at the owner's asking (ADR 0044)
- [x] The models ratsnest knows, in `src/transistors.ts`, the 2N3904 first (ADR 0039)
- [x] The format: `{ kind: "transistor", model, emitter, base, collector }`, read and checked field
      by field, and refused in a circuit with a supply
- [x] The wiring check's rule: its legs in its model's order, its flat face towards row j; the
      light the right way round; the emitter on ground; the base on the light's pin through one
      resistor of 1 kΩ to 10 kΩ; the light between 3V3(OUT) and the collector through one of its
      own; and every transistor switching a light
- [x] The drawing: a black TO-92 case with its formed legs, its type, model and legs printed upright
      at every quarter turn, its colours in `tokens.css`, its print held to 4.5:1; a value tag keeps
      off it
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's line,
      the legs' order and the BC547 that differs, the base resistor's range, and the long leg's note
- [x] `examples/transistor-switch.ts`, in English and French, and a test circuit with a variant for
      every rule it is refused by

### M15: the PNP transistor

M15 is done: a pin switches a light on the high side through a 2N3906, lit while the pin is low, the
third new part with the circuit that teaches it (ADR 0038, ADR 0045). The NPN's rule became one rule
read by the model's type, and the drawing, printed `PNP`, is the NPN's.

- [x] The design, worked out alone at the owner's asking (ADR 0045)
- [x] The 2N3906 among the models ratsnest knows, and each model's look-alike whose legs differ
- [x] The wiring check's rule, the NPN's read by type: the emitter on 3V3(OUT), and the light
      between the collector and ground
- [x] The page's note on a light's long leg, for a light either kind of transistor switches, and the
      note on a transistor's legs naming its own look-alike, the BC547 or the BC557
- [x] `examples/high-side-switch.ts`, in English and French, and a test circuit with a variant for
      every rule it is refused by

### M16: the capacitor tester and flasher

M16 is done: the owner's circuit, two 2N3904s crosswise on two AA batteries, flashing a red light and
a yellow one in turn, with the capacitor in one of its two places the one to test (ADR 0046). It
needed no new part, but a transistor's first use on a supply and a capacitor's second, and a light's
leader that rises over the parts in its way (ADR 0047).

- [x] The design, worked out alone at the owner's asking (ADR 0046, ADR 0047)
- [x] A transistor allowed in a circuit with a supply, and its rule there: half of a flasher, its
      emitter on −, its light on its collector, its base fed from + through 10 kΩ to 100 kΩ, and a
      capacitor from the other's collector to its base, the two holding it off for 0.1 s to 5 s
- [x] A capacitor on a supply either between a collector and a base, or keeping a light lit
- [x] A light's leader lifted over the transistors' cases and the capacitors' cans in its way
- [x] The flasher's base resistor's range in the page's note
- [x] `examples/capacitor-tester.ts`, in English and French, and a test circuit with a variant for
      every rule it is refused by

### M17: the diode

M17 is done: two buttons on three AA batteries each light a light of their own and a yellow one they
share, and two 1N4148s keep each button from lighting the other's light (ADR 0049). The wiring check
learnt a light's way as a chain of diodes, one resistor and the light, from a strip + reaches through
diodes to one − reaches. Laying the example out needed a light's leader lifted over the lights and
buttons in its way, each to a lane of its own (ADR 0050).

- [x] The design, worked out alone at the owner's asking (ADR 0049, ADR 0050)
- [x] The models ratsnest knows, in `src/diodes.ts`: the 1N4148, in glass, and the 1N4001 and
      1N4007, in black (ADR 0039)
- [x] The format: `{ kind: "diode", model, anode, cathode }`, read and checked field by field, and
      allowed in a circuit with a supply
- [x] The wiring check's rule: no diode from + straight to −; every diode on a light's way, its band
      towards −, else in backwards or on no light's way; 0.5 V at least left for a light's resistor
      once its light and its diodes have taken theirs; and on a Pico, refused
- [x] The drawing: lying, orange glass with a black band or black with a grey one, the band at the
      cathode, its model on a tag placed as a resistor's value is, its colours in `tokens.css` and
      each band held to 3:1 on its case
- [x] A light's leader lifted over the lights and buttons in its way, each to a lane of its own, and
      no page made before changed
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's line,
      and the notes on which way round a diode goes and on the models that do
- [x] `examples/two-buttons-three-lights.ts`, in English and French, and a test circuit with a
      variant for every rule it is refused by

### M18: the ceramic capacitor

M18 is done: on a Pico, GP16 charges a 100 nF ceramic capacitor through 4.7 kΩ while GP17 reads it,
and the script prints how long it takes to charge (ADR 0051). The disc prints its value, `100` over
`nF`, as the can does, and the page gives the code the real one prints, `104`, and how it reads.

- [x] The design, worked out alone at the owner's asking (ADR 0051), the disc's print chosen by the
      owner on its pull request: its value, not its code
- [x] The format: `{ kind: "ceramic", nanofarads, from, to }`, read and checked field by field, its
      value one its code can print, and refused in a circuit with a supply
- [x] The wiring check's rule: one leg on ground; the other on the pin that reads it and on one
      resistor of 1 kΩ to 8.2 kΩ from a second pin, nothing else; 0.1 ms at least; and on a supply,
      refused
- [x] A step's words free to name a pin the layout wires a part to, and the test step picking the
      capacitor out
- [x] The drawing: a mustard disc printed with its value, the number over its unit, upright at every
      quarter turn, its colours in `tokens.css` and its value held to 4.5:1; a value tag keeps off it,
      and a light's leader rises over it
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's line,
      and the notes on the code and on the resistor's range
- [x] `examples/capacitor-timer.ts`, in English and French, and a test circuit with a variant for
      every rule it is refused by

### M19: the slide switch

M19 is done: on three AA batteries, an SPDT slide switch's middle leg on +, and a red light on its
left leg's way and a green one on its right's, so that it lights one or the other and stays so when
let go (ADR 0052). The wiring check of a circuit with a supply now judges each light at every way
the switches can be set.

- [x] The design, worked out alone at the owner's asking (ADR 0052): no model, since every SPDT slide
      switch has its legs in the same order, and the slide drawn towards its left leg
- [x] The format: `{ kind: "slideSwitch", left, middle, right }`, read and checked field by field, in a
      circuit with a supply
- [x] The wiring check's rule: its legs side by side; no short at either way it is slid; each outer
      leg lighting a light of its own; every light, diode, button and capacitor judged at every way
      the switches can be set; and on a Pico, refused
- [x] The drawing: a metal shell on a black base, standing on its three legs, its slide on top
      towards its left leg, its colours in `tokens.css` and the slide held to 3:1 on the shell; a
      value tag keeps off it, and a light's leader rises over it
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's line and
      the note, and the test step picking the switch out
- [x] `examples/one-light-or-the-other.ts`, in English and French, and a test circuit with a variant
      for every rule it is refused by

### M20: the slide potentiometer

M20 is done: from a tutorial the owner chose, a 10 kΩ slide potentiometer lies across both
breadboards, its wiper and the end beside it straight in the strips of GP28 and 3V3(OUT), and the
script colours two RGB LEDs from its reading (ADR 0053).

- [x] The design, worked out alone at the owner's asking (ADR 0053): no analogue pin kind, the
      wiper's pin read from the wiring; the legs as the tutorial's drawing places them
- [x] The format: `{ kind: "slidePotentiometer", ohms, wiper, end, otherEnd }`, read and checked field
      by field,
      and refused in a circuit with a supply
- [x] The wiring check's rule: its shape across both boards; nothing under its body; its wiper on
      neither 3V3(OUT) nor ground; its ends on 3V3(OUT) and ground; its wiper straight on GP26, GP27 or
      GP28 alone; 1 kΩ to 100 kΩ; and on a supply, refused
- [x] The drawing: a dark metal body lying between its legs, its slot and the cap on its knob, its
      value printed upright on it, its colours in `tokens.css`, the cap held to 3:1 and the value to
      4.5:1; a value tag keeps off it
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's line and
      the note on its wiper, and the test step picking it out
- [x] `examples/colours-on-a-slider.ts`, in English and French, and a test circuit with a variant for
      every rule it is refused by

### M21: the DIP switch

M21 is done: from a tutorial the owner chose, a five-way DIP switch on a second breadboard, each
switch from ground to a pin of its own, GP22 to GP18, which the script pulls up inside the Pico and
reads, printing which switches are on (ADR 0054). The tutorial's switches go to 3V3 and its pins
rest on the Pico's own pull-downs, which erratum E9 makes unreliable on the Pico 2 W.

- [x] The design, worked out alone at the owner's asking (ADR 0054): the switches to ground and the
      Pico's own pull-ups, placed by a column as a button is
- [x] The format: `{ kind: "dipSwitch", switches, column, board }`, 2 to 8 switches, read and checked
      field by field, and refused in a circuit with a supply
- [x] The wiring check's rule, switch by switch: no leg on 3V3(OUT), saying why; one leg on ground;
      the other straight on a GPIO of its own, with nothing else on it; the check for shorts never
      closing one; and on a supply, refused
- [x] The drawing: a blue body seen from above, a white slide drawn off in each switch's window, ON and
      the numbers upright at every quarter turn, its colours in `tokens.css`, the slides held to 3:1
      and the print to 4.5:1
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's line and
      the note on how its switches are read, and the test step picking it out
- [x] `examples/five-switches.ts`, in English and French, and a test circuit with a variant for every
      rule it is refused by

### M22: the LED bar graph and the resistor array

M22 is done: from a tutorial the owner chose, a five-segment LED bar graph on a second breadboard,
each segment lit by a pin of its own, GP21 to GP17, and taken to ground through one resistor of a
bussed resistor array, whose common leg goes to ground (ADR 0058, ADR 0059). The tutorial's pins,
GP13 to GP9, are on the Pico's row beside the first breadboard's bottom half, where two free rows
take two wires past the Pico, not five.

- [x] The design, worked out alone at the owner's asking (ADR 0058, ADR 0059): the bar graph placed
      by a column as a DIP switch is, its anodes in row f, and the array by its common leg
- [x] The format: `{ kind: "barGraph", segments, colour, column, board }`, 2 to 10 segments, and
      `{ kind: "resistorArray", ohms, resistors, common }`, 2 to 10 resistors of a value its code can
      print, read and checked field by field, and refused in a circuit with a supply
- [x] The wiring check's rule, segment by segment: the anode straight on a GPIO of its own, with
      nothing else on it; the cathode to ground through one resistor of a light's range, a plain one or
      one of an array's whose common leg is on ground; a segment in backwards refused saying so; every
      resistor of an array on a segment; and on a supply, both refused
- [x] The drawing: the bar graph from above, a dark body with its corner cut beside segment 1's
      cathode, for a real one's flat corner, and a window over each segment, lit in its colour only in the test step; the array
      standing, a yellow body, `A331` across it and a dot over its common leg, upright at every
      quarter turn; their colours in `tokens.css`, the array's print held to 4.5:1
- [x] The page's words in English, French and Russian: the steps' sentences, the parts list's lines,
      the notes on which way round a segment goes and on the array's code, and the test step picking
      the bar graph out
- [x] `examples/level-meter.ts`, in English and French, and a test circuit with a variant for every
      rule it is refused by

### M23: the character LCD, and a circuit's libraries

M23 is done: from a tutorial the owner chose, a 16 by 2 character LCD beside the board, written to
over I2C through the backpack on its back, on the tutorial's own pins, GP14 and GP15, with VBUS for
its 5 V (ADR 0060). It lies along the board, its jumpers round its left-hand end (ADR 0061), and its
script's library, which the Pico does not carry, is named in the circuit and linked from the page
(ADR 0062).

- [x] The design, worked out alone (ADR 0060 to ADR 0062): placed as the motion sensor is, by its
      jumpers' holes and its name; the drawing along the board, which amends ADR 0056; and
      `libraries`, a field of its own rather than a note's words
- [x] The format: `{ kind: "lcd", name, power, ground, data, clock }` and `libraries`, read and
      checked field by field, every address `https://` and every file a MicroPython module, both
      refused in a circuit with a supply
- [x] The wiring check's rule: VCC on VBUS, GND on ground, SDA and SCL each straight on a GPIO of its
      own, an I2C bus's SDA and the same bus's SCL, and never a pin the ADC shares, which cannot take
      the backpack's 5 V
- [x] The drawing: the LCD at its size, its blue screen lit in the test step, its sixteen by two
      cells, its backpack's header past its left-hand end with its pins named upright at 1 mm, and its
      jumpers in lanes, the nearest the board to the nearest hole; a new token for the SDA jumper's blue
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's lines,
      the note on its address and its contrast, the test step picking it out, and the line above the
      script that links the library and each of its files
- [x] `examples/counting-screen.ts`, in English and French, and a test circuit with a variant for
      every rule it is refused by

### M24: the DHT20 temperature and humidity sensor

M24 is done: from a tutorial the owner chose, a DHT20 standing in the board by its four legs, read
over I2C on the tutorial's own pins, GP14 and GP15, with 3V3 for its power, and its script's library
linked from the page (ADR 0063).

- [x] The design, worked out alone (ADR 0063): a model from a closed list, as a transistor is, its legs
      VDD, SDA, GND and SCL left to right with its grille towards row j
- [x] The format: `{ kind: "temperatureSensor", model, power, data, ground, clock }`, read and
      checked field by field, refused in a circuit with a supply
- [x] The wiring check's rule: VDD on 3V3(OUT), GND on ground, its legs side by side in its model's
      order, and SDA and SCL held as the LCD's are, the rule now shared, but for the ADC's pins, which
      it may use
- [x] The drawing: the DHT20 at its size, its face, the grille, its model and its legs' names, laid
      out upright as a whole at every quarter turn; its three colours in `tokens.css`, its print held
      to 4.5:1
- [x] The page's words in English, French and Russian: the step's sentence, the parts list's line,
      the note on its legs' order and its address, and the test step picking it out
- [x] `examples/thermometer.ts`, in English and French, through the library as it is now, and a test
      circuit with a variant for every rule it is refused by

### M25: the light-dependent resistor and the phototransistor

M25 is done: from a worksheet the owner chose, the two light sensors its kit may hold, each read by
the Pico as a voltage on GP27, the worksheet's own pin number, through a resistor to ground
(ADR 0064, ADR 0065).

- [x] The design, worked out alone (ADR 0064, ADR 0065): no model and no value for either, the
      sensor on top of a divider read on an analogue pin, in place of the worksheet's capacitor
- [x] The format: `{ kind: "lightDependentResistor", from, to }` and
      `{ kind: "phototransistor", collector, emitter }`, read and checked field by field, refused in a
      circuit with a supply
- [x] The wiring check's rule, shared by both: one leg on 3V3(OUT), the collector for a
      phototransistor, which is refused in backwards; the other straight on one analogue pin; one
      resistor of 1 kΩ to 100 kΩ from it to ground; and nothing else on that pin
- [x] The drawings: the light-dependent resistor's pale disc and its track, the phototransistor's
      clear, flat-topped case, its chip and its leads inside, its rim flat on the emitter's side; their
      four colours in `tokens.css`
- [x] The page's words in English, French and Russian: the steps' sentences, the parts list's lines,
      a note on each sensor and one on its resistor, and the test step picking them out
- [x] `examples/light-sensor.ts` and `examples/phototransistor-sensor.ts`, in English and French, and
      a test circuit for each, with a variant for every rule they are refused by

### M26: the SR latch

M26 is done: the owner's first circuit from a video, "fun with transistors", two 2N3904s crosswise
on three AA batteries, SET lighting a green light and RESET a red one, each staying lit once its
button is let go (ADR 0066). It needed no new part, but a transistor's second use on a supply, and a
button that switches no light by being held.

- [x] The design, by two questions to the owner: 4.5 V, and the lights on the collectors with two
      values of resistor, rather than the video's six of one, which do not latch a green light and a
      red one alike (ADR 0066)
- [x] A transistor on a supply held to a latch's rules when a resistor joins its base to another
      collector, and to a flasher's when a capacitor does: its emitter on −, its light on its
      collector, its base fed from the other collector through 10 kΩ to 100 kΩ, and from + through a
      button and 10 kΩ to 100 kΩ
- [x] A latch's set and reset buttons left out of the check that every button switches a light
- [x] `examples/sr-latch.ts`, in English and French, its layout found by a search over the places
      the parts could go, scored by `ratsnest check`, and a test circuit with a variant for every
      rule it is refused by
- [x] The `circuit` skill's knowledge of the latch
- [x] At the owner's asking, each side's labels on its own side: on a board with a supply, a part's
      label past the end nearer to it, packed back from the supply's cell and leads (ADR 0067)

### M27: the flasher with a buzzer

M27 is done: the second circuit from the owner's video, a flasher of two 2N3904s whose two blue
lights flash in turn on three AA batteries, with an active buzzer beside the left one that beeps each
time it lights (ADR 0068). It brought a buzzer on a supply, an active one, and its one use there.

- [x] The design, by simulation before any code: the one-capacitor circuit the owner saw does not
      flash, the emitter-coupled flasher cannot drive a buzzer, and the two-capacitor flasher skips
      beats with a buzzer unless a resistor from + to the buzzer's collector charges its capacitor
      (ADR 0068)
- [x] `buzzers` in a circuit with a supply, each naming no pin, and the parts list asking for an
      active one there and a passive one on a Pico
- [x] A buzzer on a supply held to its one use: its + leg on +, its other leg on a flasher's
      transistor's collector, that transistor's base resistor 10 kΩ at most, and one resistor of
      1 kΩ to 4.7 kΩ from + to that collector, accounted for as the buzzer's
- [x] A light whose long leg is on + taken as the transistor's whose collector its short leg reaches,
      before one its long leg reaches through a pull-up
- [x] A buzzer's body kept clear by value tags, and risen over by a light's leader, as a capacitor's
      can is
- [x] `examples/flasher-with-a-buzzer.ts`, in English and French, and a test circuit with a variant
      for every rule it is refused by
- [x] The `circuit` skill's knowledge of the buzzer on a supply

### M28: the full-size breadboard

M28 is done: a circuit with a supply may stand on a full-size breadboard, 63 columns, each of its
rails split halfway into two strips that a wire joins (ADR 0069). It brought no circuit of its own:
the owner's next, the latch and the flasher side by side, needs it, and comes with the diode that
joins them.

- [x] The decision, before any code: a full-size board for a supply's circuit alone, its rails
      modelled as split, since a layout correct on a split board is correct on one that is not
      (ADR 0069), amending ADR 0002
- [x] `breadboard: "full"` in a supply's `setup`, refused in a Pico's, and the field checks holding
      every hole to the board the circuit says, a hole past column 30 on a half-size board saying
      what would take it
- [x] The wiring check's rails in two strips each on a full-size board, and a rail's right half that
      a part uses but no wire joins to the supply said alone, as a short is
- [x] The drawing: the board's width, its holes, its column numbers, its rails' lines broken
      halfway, and its labels' ends, told which board it draws, as the crowding check is
- [x] The parts list's line and the drawing's title for a full-size board, in English, French and
      Russian
- [x] A test circuit on the right half of a full-size board, and a variant for every rule it is
      refused by
- [x] The `circuit` skill's knowledge of the full-size board

### M29: the Schottky diode, by which a latch stops a flasher

M29 is done: a diode on a supply has a second use, from a flasher's transistor's base to a latch's
collector, by which the latch stops the flasher, and the 1N5819 Schottky diode joins the models
ratsnest knows for it (ADR 0070). Its example is the owner's circuit from the video, the SR latch
and the flasher with a buzzer side by side on a full-size breadboard, RESET stopping the flasher and
SET starting it again.

- [x] The decision, before any code: the 1N5819 alone, its band towards the latch, on the buzzer's
      transistor, and the latch's crosswise resistors 22 kΩ at most, from a simulation of every
      choice (ADR 0070), amending ADR 0049 and ADR 0066
- [x] The 1N5819 in the format's `DiodeModel`, and in the field checks, as a Schottky diode
- [x] The wiring check's second use, and a variant refused by each of its rules: in backwards, not a
      Schottky diode, a latch's resistor over 22 kΩ, and holding off the transistor without the
      buzzer; a diode in neither use says both
- [x] The parts list's line for a Schottky diode, and the note that says why the latch needs one,
      in English, French and Russian, in place of the notes for a diode on a light's way
- [x] `examples/latch-and-flasher.ts`, laid out clear of every tag at every turn, and a test circuit
      on the same layout
- [x] The `circuit` skill's knowledge of the 1N5819 and of the latch that stops a flasher

### M30: the board model, every page the same

M30 is done: the checks and the page ask a board for its header, its 3.3 V and its 5 V, the GPIO a
part can go on and the ones it reads a voltage on, and a GPIO's name, rather than naming the Pico's,
so that the Zero 2 W (M31) is a second board for the same rules (ADR 0071, ADR 0075). Nothing a reader
sees changed: every example's page and drawing, in every language it has, at every quarter turn and
in both themes, 832 files, came out byte for byte the same.

- [x] `src/boards.ts`: a `Board`, the Pico 2 W's as `PICO`, read from the drawing's header table, and
      the board a circuit starts from, none with a supply
- [x] The wiring check: the nets join the board's header, and every rule asks the board for its
      power, its 5 V, its analogue inputs and its GPIO's names, rather than naming `3V3(OUT)`, `VBUS`
      or `GP15`
- [x] The field checks: a light's, a button's or a buzzer's pin held to the board's usable GPIO
- [x] The page: a pin's name and the analogue pins from the board
- [x] A test that the wiring and field checks name no board's power, 5 V or GPIO themselves
- [x] Every example's page and drawing, at every input, hashed before and after: the same

### M31: the Raspberry Pi Zero 2 W

M31 is done: a circuit may start from a Raspberry Pi Zero 2 W, `setup: { kind: "zero" }`, laid past
the breadboard's bottom edge and joined to it by jumpers, each from a header pin by its number, and
its page ends by running a `gpiozero` script over SSH (ADR 0071 to ADR 0077). Two examples show it,
the push button and the motion light, and 0.2.3 released it, on M30's board model.

- [x] `ZeroSetup`, `ZeroCircuit` and the `jumper` part in the format, and their field checks: the
      header pin's number, the BCM GPIO a light or a button names, and the parts a Zero refuses
      (ADR 0071, ADR 0073, ADR 0075)
- [x] The Zero's header as a table, and the wiring check's Zero: its jumpers joined to its lights and
      buttons, GPIO 0 and 1 refused, no button on GPIO 2 or 3, and 5V only where VBUS may go
      (ADR 0073)
- [x] The Zero drawn from Raspberry Pi's published measurements, past the bottom edge, its used pins
      named, its jumpers coloured by their pin, and `ATTRIBUTION.md` saying so (ADR 0072, ADR 0077)
- [x] The Zero's page in English, French and Russian: its first step, the drawing's introduction,
      its parts list's lines, the shutdown note and "Test it over SSH" (ADR 0074, ADR 0076)
- [x] A Zero test circuit for each rule a Zero circuit can meet (ADR 0075)
- [x] The `circuit` skill: a third setup to ask for, the Zero's default credit, and `gpiozero` for
      each part (ADR 0074, ADR 0077)
- [x] `examples/zero-push-button.ts`, then the motion light on a Zero, its sensor past the top edge
      (ADR 0071, ADR 0072)
- [x] Release 0.2.3, then both circuits in `rnest-circuits`, its pull request #19

## Log

- 2026-11-20: Repo created, empty. `CLAUDE.md`, the roadmap, this file, the records' practice and
  the `interview` skill carried over from scratchpi, with nothing yet for them to describe.
- 2026-11-20: Renamed from ratnest to ratsnest on GitHub, because it reads better and is the more
  accurate name.
- 2026-11-20: M0. The design, by interview, in twenty records. It began as a copy of scratchpi's
  circuit pages, the visuals above all (ADR 0001), and turned on one rule the owner asked for: a
  circuit file only declares, and the engine alone computes, which is what keeps every page alike
  (ADR 0007). Two questions reshaped it halfway. Asked whether circuits had to live in ratsnest's
  repository, the answer made ratsnest a builder with projects of its own and migrations in the
  manner of Angular's (ADR 0014, ADR 0015); asked whether Bun could make a standalone tool, a trial
  compile made it the way ratsnest ships (ADR 0016). Strict SemVer, computed from a snapshot of the
  public surface, came out of wanting to publish safely (ADR 0017). The owner merged each batch of
  records as it was decided, from pull request 3 on.
- 2026-11-20: The repository made public by the owner, before any code, and licensed MIT to bulla
  at once, since a public repository with no licence reserves every right. Versions stay at 0.y.z
  until ratsnest is done, rather than until the repository is public (ADR 0021). The owner's friend,
  who reads Russian, is to read the engine's Russian table in M6, and signing the macOS executables
  is deferred. The onboarding, `CONTRIBUTING.md` and a `/setup` skill that follows it, is planned
  into M1, with the README's _Get started_ in M7.
- 2026-11-20: M1. The frame. Every dependency pinned exactly; `@types/bun` 1.4.5 and `@babel/parser`
  8.1.3 came out after the versions were confirmed, and were taken. Biome 2.6 formats Markdown, which
  scratchpi's 2.5 did not. It was first kept to the code, to leave the records as they were written;
  the owner chose instead to let it format everything, the records included, which it did in a
  commit of its own. The workflow passed first time on all three systems, its test of the running Bun
  showing that `setup-bun` reads the version from `package.json`. Every step of `CONTRIBUTING.md` was
  run as written, in a fresh clone, and printed what the file says.
- 2026-11-20: M2. The copy. The drawing, the breadboard model and the wiring check came over as they
  were, their comments citing scratchpi's records by name, since ratsnest's numbers mean other
  things. Their tests were moved onto seven test circuits, scratchpi's renamed, so that no test in
  `src/` names one that ships. The page lost the back link, the theme read from its address, its twin
  in the other language and the aside about scratchpi's code view, and its two warnings about
  addressable LEDs now name the pin the circuit puts their data on, where they had named scratchpi's.
  The palette is plain custom properties, pruned to what a page draws; pruned by what the test
  circuits drew, it lost the colour of a control pin's chip, which none of them wires, and the token
  tests now read the drawing's own lists instead. Made from the test circuit copied from Red/Green
  LEDs, the page matched scratchpi's live one but for what was taken out, and its drawing, and the
  RGB LED's on two breadboards, were the same byte for byte. scratchpi's own generator does not run
  under Bun alone, so the comparison was with its live pages.
- 2026-11-20: M3. Circuits as data, worked on autonomously at the owner's request, each milestone a
  pull request stacked on the one before. Where the format's type lives was the one question left
  open, and became ADR 0022: written anew, by ratsnest, apart from the engine's model, which kept
  its shape under a new name, `ShownCircuit`. Where a page is written became ADR 0023. The reader
  takes its node types from the parser's own signature, so `@babel/types`, the parser's dependency,
  did not become ratsnest's. The command's tests found that it read files from the process's own
  folder rather than the one it ran for, which running it by hand from the repository's root could
  not show. The examples kept scratchpi's steps and scripts, French included, but not its
  descriptions, which spoke of its app and its games, addressed a child as _tu_, and gave values
  such as 5 V in words a circuit should leave to the engine.
- 2026-11-21: M3's pull request failed on Windows, and so had M2's: a file URL's `pathname` is
  `/D:/…` there, which nothing can open, and the command joined paths with backslashes where its
  tests expected forward slashes. The test walks paths now, and the command says every path with
  forward slashes, which Windows reads too. Biome, linting a generated page, found `aria-labelledby`
  on the script's `<pre>`, whose role may not be named, which scratchpi's page had always had.
- 2026-11-21: M4. The font. Google's subsetter gave the cuts ADR 0012 measured, within a kilobyte,
  and both are Nunito 3.602 with the weight axis whole. Measured rather than counted, the chips and
  the resistor tags are a little narrower and every tag kept its place, so no test of where they go
  moved; the margin widens only for a label wider than it, which none is yet. fontkit has no types,
  and five declared members cost less than a dependency. A check now refuses a circuit's words
  holding a character Nunito lacks, which the `circuit` skill already promised.
- 2026-11-21: M5, its first two items. Where the labels go once the board is turned became ADR 0024:
  past the board's far end, so that every leader is the 0° one turned. The board turns as one group
  and every word is turned back, which kept 0° byte for byte as it was. A pin chip, upright on a
  standing board, reaches further in and no longer meets its neighbour, so every chip fits in the
  first row. A value tag, upright, is deep across the rows: beside the Pico, Four buttons' and RGB
  LED's pull-downs have nowhere clear within three holes and fall back where they overlap, which a
  search of five holes only moved off the board. That is what M5's overlap check is for, and the
  layouts move then, as ADR 0007 says.
- 2026-11-21: M5's overlap check. Run over the examples at all four orientations, it found fourteen
  value tags with nowhere clear on a standing board, all of them pull-downs, and none at 0° or 180°.
  Searching further only moved the problem, since nothing on the plastic was clear within five holes.
  Two lines, the number over its unit, took a tag from 6.8 mm deep to 4.4 and cleared eight; no shape
  could clear the other six, two resistors in three examples, so those moved, as ADR 0007 says:
  straight from the pin to the − rail. The examples are no longer scratchpi's layouts exactly, and the
  test circuits copied from them moved with them.
- 2026-11-21: M6, the theme and the page's tag. A page takes its four inputs as one object now, and
  the light theme needed only the attribute: the token layer had carried both scales since the copy,
  and the board was already the same in both, which a test now holds byte for byte. ADR 0013 left the
  tag's format open; it is `circuit=…;orientation=…;theme=…;language=…`, the circuit by its file's
  name, as `pages/` names it. The same record says a page is titled by its circuit's name alone, which
  the copy's `· ratsnest` was not, and that changed with it.
- 2026-11-21: M6, Russian and ADR 0011's rules. The engine's Russian is written for a reader, names
  never inflected, the parts list as a bill of materials; it waits for the owner's friend to read it.
  The rules found two kinds of value in the examples' own words, `5 V` and `880 Hz`, which now say VBUS
  and a high A. Values on the drawing had been English on every page, `4.7 kΩ` on a French one; they
  follow the page's language now, and that made rule 10 bite at once: the test circuit in three
  languages, drawn in Russian, has no room for two pull-downs' values at any orientation. A flat
  board's tag may now take two lines after one, which keeps English and French as they were, but
  does not clear Russian there; the test holds that result rather than the circuit being tuned until
  it passes.
- 2026-11-21: M7, all but the owner's own project. Bun cross-compiled all five executables here, about
  100 MB each, and the Linux one made the examples' pages byte for byte as the source does, all 112 of
  them, which the pull request workflow now checks every time. `NOTICES` is written from the licence of
  everything an executable carries, Bun's fetched at its pinned version. `init` copies the format's
  own file, which imports nothing, as ADR 0022 meant it to be, and tsc in a new project resolved
  `ratsnest` to it and refused a wrong colour. Whether `init` ignores `pages/` became ADR 0025. With no
  release until M9, `install.sh` also takes a local build, which is how the owner's first project is
  to be made.
- 2026-11-21: M9, all but the first release. The public surface is a flat record of named sets, read
  from the format's own file and from the table the command itself reads, so that a part, a language or
  an option added is a gain and one removed a change, and a required field added to a type a file
  already declares counts as major. In a scratch clone, `bun run release` made `0.1.0` and then `0.1.1`,
  each tag meeting the workflow's check against the previous, and refused an empty _Unreleased_ and a
  branch other than `develop`. That last rule meets ADR 0020's protected `develop`, which takes changes
  only by pull request: an open point for the owner, before the first release.
- 2026-11-21: M10, the printer and the migrations' runner. Format 1 is the only format, so the runner
  ships empty, and its harness proves it on migrations made for the purpose, over every example: a
  field renamed, its comment following it, the header kept, and a migration that cannot decide leaving
  the file as it was. Every example prints back as the same data with the same comments, and printing
  it again changes nothing. `ratsnest update` itself, which fetches the newer executable from a
  release, is M10's last item, and the first release is what it will fetch.
- 2026-11-21: M10, `ratsnest update`, after M6 to M10's pull requests were merged. It is two steps in
  two processes: the running ratsnest puts the version asked for in its own place and runs it as
  `update --version <it>`, and the version asked moves the project, so the migrations that run are
  always the new version's. Staging the new executable beside the old one and running its `--version`
  before it takes the old one's place found the one way this went wrong by hand: a file that is not a
  program made `Bun.spawnSync` throw, which the first version did not catch. Two compiled executables,
  0.0.0 and a 0.0.1 built for the purpose, moved a project from one to the other here; the first
  fetch from GitHub has to wait for two releases, and until then `update` says ratsnest has none.
- 2026-11-21: Between milestones, from the owner's first circuits project, `bulla/rnest-circuits`,
  then `ernest-circuits`, made by `init` from a local build: three buttons in a line, with an RGB
  LED on a second board. Its buttons' leaders shared one line, so each button blocked on the channel
  now has a lane of its own, on alternating sides (ADR 0026), and a part on the second board's near
  half has its label past that end (ADR 0027, amending ADR 0024). A line of buttons on the second
  board needed a button that could sit there, `board: 2` (ADR 0028).
- 2026-11-22: Between milestones. `install.sh` puts `rnest` beside `ratsnest`, a link to it, and the
  docs type the shorter name (ADR 0029). An update run through the link was found to replace the
  file, not the link, since Bun gives the real file as `process.execPath`; the compiled check holds
  that.
- 2026-11-22: M9, the first release. `bun run release` commits and tags on `develop`, which is
  protected, so a release now comes in by pull request, merged with a merge commit, and its tag is
  pushed after the merge (ADR 0030). The first run made a commit that failed lint, since Biome would
  reformat the snapshot the script writes, and `api/` was left out of Biome before it ran again. A
  session working for the owner cannot push tags, so the owner pushed them, from a Codespace. A
  `master` branch was tried for releases and taken out again the same day. `v0.1.0`'s run failed on
  Windows: the new executable, started by the old one, removed the old one's file while it still
  ran. The pull request check had run the compiled examples on Linux alone, so it now runs them on
  all three systems, and showed the fix working on Windows before any new tag. The release script
  then made 0.1.1, a patch, with 0.1.0's entries carried into it and 0.1.0 marked yanked, and its run
  passed on every system and published five executables.
- 2026-11-22: The owner's circuits project renamed from `ernest-circuits` to `rnest-circuits`. Its
  `rnest update`, run from a local 0.0.0 build, was the first update fetched from a GitHub release:
  0.1.1 put in place, the `rnest` link kept, and the project moved on with both circuits passing.
- 2026-11-22: `develop` protected by the owner, with `ci` the check it requires, and the
  `no changelog` label made, which closes ADR 0020's two open points. `CONTRIBUTING.md` gains
  _From a fork_, for contributors without write access: fork, clone, `upstream`, a branch from its
  `develop`, and what to expect of the first pull request.
- 2026-11-22: M7, signed off by the owner: `bulla/rnest-circuits`, made by `init` from a local build,
  counts as the first circuits project. M8's first item too: the `circuit` skill published three of
  its pages and recorded them in `ARTIFACTS.md`. What is left of M8 is finding a page again from a
  fresh cloud session without that file.
- 2026-11-22: M8, signed off by the owner, with no fresh-session trial of its second item recorded.
  Only M6 is left before M11, waiting on the Russian table's reading.
- 2026-11-22: Between milestones. The parts list's lines for an RGB LED and a ring, in every
  language, no longer suggest where to buy one, as scratchpi's had: a page names what a part is, never
  a shop. The line in the roadmap's Backlog that asked for this came out with it.
- 2026-11-22: Between milestones, ADR 0031 by interview, then built: `generate --format svg` makes
  the drawing alone, to embed in other pages by `<img>`. The drawing's styles moved out of
  `page.css` into `drawing.css`, which the page and the SVG both carry, and the page's call to the
  drawing became one the SVG makes too, so a test finds the page's own drawing inside the SVG. The
  drawing is nested in an `<svg>` of its own, which carries Nunito, the tokens and those styles in
  CDATA, its theme's surface as its background, and the credit, wrapped by measured width. Push
  button's file is 145 KB, more than the record's estimate of 120 KB, since its tokens and styles
  come with it. Through `<img>` in Chromium it drew in Nunito, Cyrillic included, on light and dark
  hosts, and the compiled check makes every example's SVG beside its page.
- 2026-11-22: Between milestones, ADR 0035 at the owner's asking, on the same pull request as the SVG:
  a circuit may carry its credit, in its own words and languages, which the page writes as its footer
  and the SVG along its edge, and without which it has neither. The owner chose one credit for both,
  and no check of what it says. It was built first as a required field, which made format 2 and
  ratsnest's first migration, with the examples in format 1 kept for its test; the owner then made it
  optional, since a tutorial of several drawings would credit them once, and all of that came out
  again before it landed, the format still 1. The skill holds the default alone, and the tests read
  it from the skill. Meanwhile `develop` gained ADR 0032 to ADR 0034 for supply circuits, so the
  record became 0035, and says how a supply circuit's credit fits them. When M12 itself landed, its
  engine-written footer for a supply circuit became the `circuit` skill's second default credit, and
  its example and test circuit carry it.
- 2026-11-23: Between milestones, ADR 0036 at the owner's asking, on the same pull request: having
  changed a good deal of the format, the owner wanted it to say each thing once. What every circuit
  has is one `CircuitBase`, which both shapes extend, and a Pico circuit's `scriptDoes` is its `test`,
  as a supply circuit's is. The format rose to 2, with ratsnest's first migration, which also gives
  a circuit with no credit ratsnest's, so that an update keeps the footer its pages had. The examples
  in format 1, as `develop` had them, are kept for its test, which finds each migrated to the
  example as it is now, and the compiled check migrates one through a real update. The public surface
  now records what an interface extends, since a shape that stopped sharing the base would otherwise
  lose its members unseen.
- 2026-11-23: Between milestones, ADR 0037 at the owner's asking: every circuit says what its
  breadboard is set up with, in a required `setup` after its format, `{ kind: "pico" }` or
  `{ kind: "supply", volts, rails }`, the supply's own field folded into it, since other boards will
  follow. The owner first chose `type` for the word that names the start, where parts and pins say
  `kind`, and then, shown the two side by side, `type` for all of them. Asked why the format said
  `kind`, which scratchpi's drawing had brought in and no record had chosen, the owner went back to
  `kind` for all of them: `type` is no reserved word, but in a TypeScript file it already names the
  language's types. The rename of every part and pin was stopped before it was tested, and only
  the setup's word changed. Format 2 was in no release, so it stays 2 and its migration from format 1
  writes the setup, moving a supply and its comments into it. `rnest check` reads the setup right
  after the format, and checks nothing more in a file without one. The engine's own model still has a
  supply or none.
- 2026-11-23: M12, with 0.2.0. `bun run release` computed it from the surface: format 2, and
  `Circuit`'s new shapes, break it, which before 1.0.0 raises the middle number (ADR 0017,
  ADR 0021). Its commit reaches `develop` by pull request, merged with a merge commit, and its tag is
  pushed after the merge (ADR 0030).
- 2026-11-23: Between milestones. 0.2.0's release run warned that `actions/upload-artifact@v4` and
  `actions/download-artifact@v4` target Node.js 20, which GitHub has deprecated and now runs on
  Node.js 24. ratsnest runs no Node, but a JavaScript action runs on the runner's own. They are now
  `@v7` and `@v8`, the latest majors, which target Node.js 24 and still take the `name` and `path`
  the workflow gives them. The release workflow runs only on a tag, so the next release is the first
  to run them.
- 2026-11-23: Between milestones, ADR 0042 at the owner's asking: `generate --format png` and
  `--format webp` make the drawing as a picture, for places that take no SVG. Bun 1.4.5 encodes both
  itself, as `Bun.Image`, but reads no SVG, so two ways of drawing it were tried on Push button.
  resvg, in WebAssembly, drew every colour black, since it reads no CSS variable, and every word at
  Nunito's lightest weight; Bun's own `WebView` drew what the page draws. The owner chose the
  `WebView`, at 12 px to the millimetre, and a lossless WebP, which for Push button at that size was
  59 % of the PNG's size. Two first trials went wrong in ways the code now guards: the SVG put
  inside an HTML page lost its theme, and a `data:` address with no character set lost its `Ω`.
  Chrome's viewport also came out shorter than asked until it was resized after loading. A picture
  takes about a second, and the compiled check draws the first example's on all three systems, the
  same bytes as the source draws with the same browser.
- 2026-11-23: Between milestones. Merging `develop` brought its ADR 0038 to ADR 0041, on new parts,
  so the picture record, never merged, became ADR 0042. On the merge, macOS's test job first got no
  runner for 16 minutes and was cancelled, then, re-run, timed out in the CLI test that draws a PNG
  then a WebP, which had passed on the commit before, with only comments changed since. The test
  said nothing of where WebKit stopped, and `generate` would have waited for ever too, so every
  browser step now has 15 seconds and fails naming itself.
- 2026-11-23: New parts, by interview: capacitors, transistors and diodes, each with the circuit
  that teaches it (ADR 0038). Asked whether a new part could go anywhere, held to generic rules, the
  owner kept the wiring check's promise instead, so each part comes with one use. The order changed
  twice: the owner first set aside the capacitor's fading light for something more ambitious, the
  two-transistor flasher that tests a capacitor, from a schematic of their own, and then brought the
  fading light back as the easier start, with the flasher after both transistors. TO-92 pinouts that
  differ between models made parts a closed list of real ones (ADR 0039). The interview's own
  ADR 0041 first had the flasher's words name a capacitor by its value, which ADR 0011 forbids; it
  points at the step that places it instead. The owner then asked for the work to go on alone, in
  pull requests stacked one on the next.
- 2026-11-23: M13, the electrolytic capacitor, worked out alone (ADR 0043). The can was first drawn
  tall, as real ones are, and stood over the button and over the hole its − leg's wire needed, so it
  became short, standing over three rows. Laying the example out showed why the drawing's every
  standing part rises over the rows above it: the − leg's wire comes from the row below, and the
  button sits to the left. Three colourings were mocked up, and navy kept clear of the black wires
  and of the − rail's blue. Fritzing's drawing was not set beside it, since this session could not
  fetch Fritzing's parts. Writing the example's description with its value in it showed that the
  check on values in a circuit's words knew no unit of capacitance; it knows µF, nF and pF now, and
  мкФ, нФ and пФ.
- 2026-11-23: M14, the NPN transistor, worked out alone (ADR 0044). Laying its example out took the
  longest: a standing part hides the rows above its legs, so each of its three legs can be reached
  only from the row below, or from the row above its case. In the bottom half every arrangement
  crossed a wire or a tag, or put a value tag on GP15's chip; the top half, between the top rails,
  has a row above the case and the rails above that, and needed no wire across the channel. A short
  resistor's tag landed on the printed column number 30, which the crowding check measures only by
  its middle point, so the transistor moved a column left and its light's resistor grew a hole. The
  light runs from 3V3: VBUS's 5 V, which shows best what a transistor is for, would have changed the
  - rail's legend and the wire colours' rule, and waits for a circuit that needs it.
- 2026-11-23: M15, the PNP transistor, worked out alone (ADR 0045), on the NPN's case, words and
  example layout. The NPN's rule was written for the low side, and became one rule read by the
  model's type rather than a second copy. The PNP's emitter is held to 3V3(OUT) alone, since on VBUS
  a 3.3 V pin never turns it off. Its example's notes first wrote `3.3 V` and `5 V`, which the check
  on values refused, as it should.
- 2026-11-23: M16, the capacitor tester and flasher, worked out alone (ADR 0046, ADR 0047). Its page
  could not be fetched, so its values were worked out for two AA batteries. Its layout came quickly
  once every part stood in row f, over the channel and the empty top half, with all the wiring in
  the rows below: a left base resistor's tag had nowhere to go between its emitter's wire and the
  printed column number 10, and the left half moved two columns right. The left light's leader ran
  behind all four standing parts, and now rises over them. The test that asks for every tag on its
  own assumed a Pico on the supply's layout, as CLAUDE.md warns, and asks a supply's layout through
  the crowding check now.
- 2026-11-24: Between milestones, ADR 0048, on the electrolytic capacitor's pull request, whose
  macOS test job failed twice on "load the drawing", as Linux's had on `develop` just after the
  pictures were merged. No machine at hand made a view miss its `load`, in more than a hundred
  pictures, and no log could be read without signing in, so the jobs' times told it: each failure
  cost one 15 s wait, and the pictures after it were drawn by the same browser. A stuck picture is
  now begun again on a fresh view, three times in all, which a view made to hang by hand showed
  drawing at the second. ADR 0048 took the number after the stack's last, since 0044 to 0047 were
  decided first and are already on the pull requests above this one.
- 2026-11-24: More new parts, at the owner's asking: a slide switch, a slide potentiometer and a DIP
  switch leave the roadmap's Later for the Backlog, after the ceramic capacitor, each with the
  circuit that teaches it. The slider's circuit is the owner's choice, from a tutorial, read from an
  extract of its page the owner saved: a 45 mm slider across both breadboards, its wiper on GP28,
  beside two RGB LEDs. Asked which circuit should teach a potentiometer, the owner named the same
  one, so a rotary potentiometer stays in Later, with a toggle switch. The slide switch goes first,
  as the easiest start, and the DIP switch last, since its four inputs need four pull-downs or a
  rule for the Pico's own pull-ups.
- 2026-11-24: Between milestones: the SVG tests that draw and parse every test circuit at every
  orientation have 30 seconds, not Bun's 5. One timed out on continuous integration's Mac, at
  5.7 s, on the pull request that planned the new switches, which changed only the roadmap, and
  passed when run again. Each takes a second and a half on a fast machine, and every part since M13
  has added test circuits to them.
- 2026-11-24: M17, the diode, worked out alone (ADR 0049, ADR 0050). Its rule came first, and the
  wiring check's one shape of a light's way, a resistor from + to the light, became a chain that + and
  − reach through diodes; every circuit before it checks as it did. Laying the example out took the
  longest. Its five labels all run to the board's far end, and a light's lane is fixed by its row, so a
  light in row f or g and a button across the channel cannot both run clear past each other. A search
  of the layouts the check passes found none with every leader clear, short of lights in the top half
  wired across the channel. So a light's leader now rises over lights and buttons too, as ADR 0047
  had it rise over transistors and capacitors, each lifted leader to a lane of its own. Every
  example's drawing, at every quarter turn, in both themes and every language, was set beside the
  same from `develop`, and none changed but for the tokens it carries. A second search then found a
  layout with every tag clear at every turn, and kept off a light's lens, which the tag placer does
  not know of. The diode was drawn once, in the two cases its models have, rather than mocked up in
  several colourings, and Fritzing's was not set beside it, since this session could not fetch
  Fritzing's parts.
- 2026-11-24: M18, the ceramic capacitor, worked out alone (ADR 0051), stacked on M17. The disc's
  print was the roadmap's open question. The code won at first, `104`, since it is what a reader finds
  in their box; on the pull request the owner chose the value, `100 nF`, as a resistor's and a can's
  are written, and the page kept the code beside it. Erratum E9 set the charging
  resistor's top at 8.2 kΩ, as it set a pull-down's, though tutorials take 10 kΩ. The example's words
  named GP16 and GP17, and the check refused them, since it knew only the pins a component is on; it
  now knows those the layout wires a part to as well. Its test step picked out nothing, the circuit
  having no component to watch, and picks out the capacitor now. A resistor's value tag first fell on
  GP16's chip, and the resistor grew a hole. No example's drawing changed.
- 2026-11-24: M19, the slide switch, worked out alone (ADR 0052), stacked on M18. The supply check
  judged every light with every button held, the most any can join, and the first thought was to
  have a slide switch join its middle leg to both outer legs the same way. That is a state no switch
  is ever in: it would refuse a resistor shared on the middle leg, which works, and miss a short that
  only one way makes. So the check now runs at every way the switches can be set, and each light is
  judged at the first that wires it, which leaves every circuit without a switch checked as it was.
  The test circuit's first layout put its lights' wires into rail columns 12 and 28, which a rail does
  not have, its holes being in groups of five. No example's drawing changed.
- 2026-11-24: M20, the slide potentiometer, worked out alone (ADR 0053), stacked on M19. The extract
  of the tutorial's page gave the wiring, and its drawing, measured hole by hole, the legs: two at
  one end, two columns apart, and one 17 rows along, across the two boards' edges. No slider was
  measured, so the owner checks the real one on the pull request. The roadmap had asked how a
  circuit names an analogue pin, and the answer was that it need not: the ceramic capacitor had
  taught the check to find a part's pins by its wiring. Laying it out, the slider's two legs at one
  end went straight into the strips of 3V3(OUT) and GP28, two columns apart on the Pico's own row,
  and its other end landed on the second breadboard, a jumper from ground away. The tutorial went
  into the example's description, since the examples' credit is the skill's, which a test holds, and
  came out again at the owner's asking: ratsnest names no shop or product, and the example credits
  no tutorial, though ADR 0053, left as it was, says it does. The Russian note first had a dash
  Nunito's files lack, and the page test said so. Its kind was `slider` until the owner read it on
  the pull request: beside `slideSwitch` it could mean either part, so it became
  `slidePotentiometer`, and the example's French, which had called the whole part its `curseur`, the
  word its page uses for the wiper, calls it the potentiometer.
- 2026-11-24: M21, the DIP switch, worked out alone (ADR 0054), stacked on M20, the last of the
  parts planned in #52. Five pull-downs, as a button has, were the roadmap's first thought, but five
  resistors a pitch apart leave no room for five value tags, so each switch went to ground and the
  script pulls its pin up instead, which E9 does not touch. The tutorial's own wiring, to 3V3, is
  refused with that reason. The first layout put the DIP switch on the first breadboard past the
  Pico, and no five wires from it reached the Pico's pins without running along each other; on the
  second breadboard, the Pico's top row is right below it. Its first drawing printed ON beside
  switch 1, which turned a quarter ran into the switch's window, and ON now sits over the gap
  between switches 1 and 2. The example credited the tutorial in its description until the owner
  asked for it to come out: ratsnest names no shop or product, and the description says instead why
  the switches go to ground, though ADR 0054, left as it was, says the tutorial is credited.
- 2026-11-26: A PIR motion sensor, which the owner asked for after a tutorial they chose, with an
  example that lights an LED for two seconds whenever it sees movement. Two records: the sensor is
  read on a pin of its own and takes its 5 V from VBUS (ADR 0055), and a part on jumpers lies beside
  the board, past the edge its holes are on (ADR 0056). It was first built named, in a `sensors` list
  as a button is in `buttons`, amending ADR 0041, on a branch made before the nine parts of M13 to M21
  reached `develop`. Merging them showed that the three parts the script reads before it, the ceramic
  capacitor, the slide potentiometer and the DIP switch, are all placed as a resistor is, their pins
  read from the wiring, and their records had taken the numbers this one used; so the branch took
  `develop` whole and the sensor was built again their way, the named draft kept among ADR 0055's
  rejected options. It is bought as what it is rather than by a model, since its jumpers go on by
  the names its board prints, whatever order its pins are in. Its pins' names did not fit beside a
  2.54 mm header at a size a phone can read, so the header is drawn wider than life, as ADR 0040
  allows. The example first took GP28 and the ground beside it, which the Pico prints AGND, and moved
  to GP22 and pin 28's GND so that its page names a plain GND.
- 2026-11-26: The motion sensor, settled by the owner on its pull request. Everything that goes
  outside the breadboard, as an extra component or board, has a name: relay boards, LED matrices,
  solar panels and LCD screens after the sensor. Asked where a circuit writes it, the owner chose the
  part itself over a `modules` list or a list for each kind (ADR 0057, which amends ADR 0041); the
  sensor gained its label past the board's end again, its pin still read from the wiring. The owner
  also turned down its header drawn wider than life: nothing outside the board is stretched to fit
  its print. Its pins are 2.54 mm apart again, their names at 1 mm, as small as the Pico's own
  smallest print, on a strip that makes the drawn board about 2 mm taller than the real one, which
  the owner chose over leaving the names off.
- 2026-11-28: M22, the LED bar graph and the resistor array, worked out alone (ADR 0058, ADR 0059),
  after a tutorial the owner chose, which this session could not read: its site was out of the
  network's reach, so its parts and pins came from what other pages said of it, five segments on
  GP13 to GP9 and a resistor array to ground. Those pins are on the Pico's bottom row, and the first
  breadboard has two free rows below the Pico, so the bar graph went to the second breadboard, as
  the DIP switch had, its five wires straight down to GP21 to GP17. The array's code, `A331`, first
  ran past its body's edges at a quarter turn; it is printed smaller on a body a little taller, and a
  test holds it inside. The example was first called Bar graph, which the engine's own words use,
  and the test that the engine names no example caught it; it is called Level meter, for what its
  script does.
- 2026-11-28: The tutorial read at last, once the owner opened the session to the internet. Its
  pins, its 330 Ω array and its wiring were as the other pages had said; two things were not. A
  bar graph's flat corner, with the writing on that side, marks its cathodes, where the drawing had
  cut the corner on the anodes' side and the note had said the anodes' row is seldom marked: both
  were turned round. And the tutorial's array is black, printed `A331J`, which the drawing's yellow
  array, printed `A331`, stands for; the owner liked the drawing as it was, so it stays yellow, and
  the parts list says a J may follow the code.
- 2026-11-28: M23, the character LCD and a circuit's libraries, worked out alone (ADR 0060 to
  ADR 0062), after a tutorial the owner chose, read whole this time. Its screen's backpack pulls SDA
  and SCL up to 5 V, which the RP2350's pins take but for the three the ADC shares, so the check
  refuses those; and a script given a pair from two buses fails with no word of the wiring, so the
  check holds both to one bus. Drawn with its pins towards the board, as the motion sensor is, it
  would have stood 80 mm past the board, its screen on its side, so it lies along it, as the
  tutorial draws it, and its jumpers come round its left-hand end, the lanes in their holes' order
  so that none crosses over the board; they cross by its end instead, as on the bench. The owner
  asked for the library to be linked as the tutorial links it, which a circuit's words cannot do,
  so it became a field of its own, the first that sends a reader off the page.
- 2026-11-28: M24, the DHT20 temperature and humidity sensor, worked out alone (ADR 0063), after a
  tutorial the owner chose. Its library's author changed it after the tutorial copied it: it takes no
  address now, and measures with `measure()`, so the example's script follows the file the page
  links, not the tutorial's copy. MicroPython's own source was read to be sure the Pico's pull-ups
  are on for I2C, which is why the circuit has no resistor. Its words, set upright each about its own
  point as every other part's are, fell over its grille at 90°, so its face is laid out as a whole for
  each quarter turn, the legs' names along the side its legs leave by. The tutorial keeps the LED ring
  from the day before and lights it by the temperature; the example leaves the ring out, as the
  screen's left out what its tutorial kept.
- 2026-11-29: M25, the light-dependent resistor and the phototransistor, worked out alone (ADR 0064,
  ADR 0065), after a worksheet the owner chose. The worksheet is written for a Raspberry Pi, which
  cannot read a voltage, so it times a 1 µF capacitor charging through the sensor on one pin. A Pico
  can read a voltage, on GP27 among others, so the examples read the sensor there through a 10 kΩ
  resistor, and the capacitor goes: emptying it on a pin was turned down by ADR 0051, and the
  RP2350's erratum E9 bends the timing in dim light. A backwards phototransistor first also reported
  its own resistor as no one's; a resistor from either of a sensor's legs to ground is now the
  sensor's. Its case was drawn see-through at first, and the holes behind it read as part of it, so
  it is opaque, its leads inside drawn faint.
- 2026-12-07: M26, the SR latch, from a video the owner brought, with a photograph of its board. The
  video's latch puts each light under its transistor's emitter and every resistor at 1 kΩ, and works
  with its two blue lights; with the red and green ones the owner asked for, the green light's larger
  drop turns the red transistor on too, so it could only hold red. The owner chose the lights on the
  collectors, 1 kΩ, and four 47 kΩ base resistors. The wiring check tells a latch's half from a
  flasher's by what joins its base to the other collector. The first layout crowded a value tag at
  0° and two at 90°; a search over a thousand layouts, each checked, found two dozen clear at every
  turn, all with the transistors in columns 7 and 21.
  The owner then asked for SET's and the green light's labels on one side and RESET's and the red
  light's on the other. A circuit cannot say where its labels go, so the engine does it for every
  circuit with a supply: a label goes past the end nearer its part, as a second board's already did,
  since the reason the first board kept the far end was the Pico's cable (ADR 0067). The first try
  put SET's label on the cell at 270°; kept off it, its leader crossed the cell's leads, as BTN1's did
  on the battery and button; packed back before the cell, none does. The test that keeps labels off
  the cell first read only each label's anchor, and passed without the fix; it measures their words
  now.
- 2026-12-08: M27. The owner brought the next circuit from the same video, the latch joined through a
  diode to a flasher with a buzzer, on a full-size breadboard, and asked for the flasher alone first,
  then the two together, in separate pull requests. The owner saw one capacitor between the flasher's
  halves and a resistor beside it, and asked for values that make it flash. Simulated in ngspice
  before anything was written, no arrangement of one capacitor and one resistor on the latch
  flashed, and the emitter-coupled flasher, which has one capacitor, stopped once it had a buzzer to
  drive; the two-capacitor flasher of M16 drove it, but skipped a beat now and then, until a 1 kΩ
  resistor from + to the buzzer's collector charged the capacitor beside it, which is likely the
  resistor in the photo (ADR 0068). The simulation also needed fine steps: coarse ones made beats skip
  that a fine run did not. The first wiring check took the right light for the left transistor's,
  backwards, because its long leg on + reached the left collector through that resistor; a light now
  belongs to the collector its short leg reaches. The first layout's 10 kΩ tag had nowhere to go
  beside the buzzer's arching jumper, and a later one hid a tag under the buzzer at 90°, which the
  crowding check had not seen, since a buzzer had stood alone on its only page; its body now keeps
  tags off and lifts a light's leader, and the layout found has the buzzer at the board's left end,
  its jumper lying flat, and the capacitors swapped so that no tag crowds at any turn.
- 2026-12-08: M28. The latch and the flasher side by side, as the owner's video builds them, do not
  fit on a half-size board, and ADR 0002 had refused a full-size one because many split their rails
  halfway. Modelling the split rather than choosing a kind of board made the question go away: a
  wire across the middle is needless on a board whose rails run through, and harmless (ADR 0069).
  The drawing had read the half-size board's width as a constant in a dozen places, the labels'
  margin and ends among them, and now asks the board it is drawing, set for the length of a drawing
  as the Pico already was. The first wiring check on a rail's unjoined half said a dozen other things
  as well, every part on it being off + or −; it now says that one thing, as a short does. The first
  field check said the same of every hole past column 30 on a half-size board, and now says that a
  supply's circuit may stand on a full-size one, which a Pico's cannot.
- 2026-12-08: M29. Simulated first, a 1N4148 never stopped the flasher, and a Schottky diode did only
  once the latch's crosswise resistors were 22 kΩ rather than ADR 0066's 47 kΩ: at a gain of 70 the
  half that stopped the flasher could not hold its collector down on the flasher's base current as
  well as its light's (ADR 0070). The simulation needed tight tolerances, or the latch flipped by
  itself. Turned round in the simulation, the diode also kept the latch from holding its other light,
  which the page's note now says. The two examples side by side on the full-size board, shifted by
  thirty columns, crowded: a resistor in column 35 found its value tag exactly at the printed number's
  margin, where the same resistor in column 5 had fitted, and every route for the diode near the
  buzzer covered some tag. A search over every diode and jumper through a free column, keeping those
  that lie over no hole in use and cross nothing, found none on the bottom rows until RESET moved
  inside the latch, beside its transistor, and the buzzer one column left; then a diode in row h and
  a long jumper arching under the board to the flasher's base cleared every turn.
- 2026-12-08: The Raspberry Pi Zero 2 W, by interview, in seven records (ADR 0071 to ADR 0077): a
  third setup, `kind: "zero"`, lying past the board's bottom edge, joined to it by jumpers that name
  its header pins by number and take their colour from them, tested by a `gpiozero` script run over
  SSH. The owner chose the push button as its first circuit and the motion sensor as its second, and,
  against the recommendation to allow only what those two hold, every part but the analogue ones,
  the ones needing a library and the ring, so that a Zero is useful from the day it lands; a Zero
  test circuit for each rule is what stands behind that. The work is two milestones, the board model
  with every page the same (M30), then the Zero (M31).
- 2026-12-08: M30, the board model. The wiring check named the Pico's `3V3(OUT)` and `VBUS` in some
  thirty places and wrote every GPIO as `GP` and a number; they now ask a `Board`, the Pico's the one
  there is. The proof was a hash of every example's page and drawing at all four inputs, taken before
  the first change and compared after the last: 832 files, all the same. The drawing still draws the
  Pico from its own header table, since where a board lies and how it looks are the drawing's.
- 2026-12-08: M31, the Zero built. Its header lined up with the breadboard by luck worth keeping:
  centred under a half-size board, pin pair 1 and 2 stands exactly under column 6 and each pair after
  under the next column, so a jumper into its own column runs straight up, and the examples use that.
  Three things the Pico had hidden came out. A jumper has one leg, and the wiring check's shape rule
  read two from every part it did not know; it now has its own case. The check on values in a circuit's
  words refused `5V`, which on a Zero is a pin's name, as `3V3` is; it is let through on a Zero alone.
  And a motion sensor's 5 V, brought across the channel by a red wire, made the legend say the + rail
  had 3V3: on a Zero the legend now asks whether power reaches a rail. Every one of the 832 earlier
  pages and drawings came out the same, and the two examples' 64 are new. The release and the owner's
  circuits are what is left.
- 2026-12-08: 0.2.3 released, the Zero's additions computed as a patch. The changelog check had
  failed M31's pull request first: merging `develop`, which had just released 0.2.2, carried the
  Zero's line under 0.2.2 with the rest of _Unreleased_, and it was moved back. Pushing the tag was
  refused, as 0.2.2's had been, so both tags wait for the owner, under Open points, and
  `rnest-circuits` took its two Zero circuits with an executable built from the release commit.
- 2026-12-09: the owner pushed `v0.2.2`, then `v0.2.3`, and both releases were made. The 0.2.3
  executable GitHub built for Linux is byte for byte the one built from the release commit here, which
  made `rnest-circuits`' pages.
- 2026-12-23: Bun 1.5.0, from 1.4.5, at the owner's asking. No code changed. On Linux, every test
  passed, the compiled examples were the source's own, a 1.4.5 executable updated itself to a 1.5.0
  one, and `rnest-circuits`' 116 tracked pages came out the same, byte for byte. A PNG's bytes differ
  and its pixels do not, since 1.5 replaced the C libraries `Bun.Image` encoded with. It also took
  libuv out of Bun on Windows, where `ratsnest update` renames itself while it runs, which only
  continuous integration could try.
- 2026-12-23: the executables trimmed (ADR 0078). Bun 1.5.0 alone took Linux's from 110 MB to 162 MB,
  and `--trim`, new and experimental, brings it to 90 MB. The compiled check updates `--from` a file,
  so a trimmed executable made to say it was 0.2.2 was also let update itself from GitHub, and it put
  the published 0.2.3 in place.
