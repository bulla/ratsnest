# Changelog

Every release of ratsnest, newest first, in the form of
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html) as ADR 0017 and ADR 0021 apply it: each is
computed from what changed, and only `bun run release` moves _Unreleased_ under one.

A pull request that changes what users get adds its line under _Unreleased_, in the section it
belongs to: Added, Changed, Deprecated, Removed, Fixed or Security.

## [Unreleased]

### Changed

- The executables are built on Bun 1.5.0, from 1.4.5. Every page and SVG is the same file as before,
  and a PNG or a WebP the same picture, though its bytes can differ.
- The executables are smaller, 73 to 95 MB where they were 90 to 117 MB: what ratsnest never uses of
  Bun is left out of them.

## [0.2.3] - 2026-12-08

### Added

- A circuit may now start from a Raspberry Pi Zero 2 W, by `setup: { kind: "zero" }`. The engine
  lays the Zero past the breadboard's bottom edge, drawn from Raspberry Pi's published dimensions,
  its header towards the board, and a new part, `{ kind: "jumper", pin, to }`, brings each header
  pin it uses to a hole, coloured by what the pin carries, its name printed beside it. Lights,
  buttons and buzzers name their GPIO by the number `gpiozero` takes, 2 to 27, and `rnest check`
  joins each to the jumper on its pin, refuses GPIO 0 and 1, a button on GPIO 2 or 3, which the Zero
  pulls up, and the analogue parts, the LCD, the temperature sensor and the ring, and holds 5V to the
  rules VBUS has on a Pico. Its page lays the Zero first, lists it with its card, its power supply and
  its jumpers, says to shut it down before rewiring, and ends by running its Python script over SSH.
  The `circuit` skill knows it, and `examples/zero-push-button.ts` and `examples/zero-motion-light.ts`
  are the first two, the motion sensor past the top edge.

## [0.2.2] - 2026-12-08

### Added

- Two NPN transistors on a supply may now latch one light or the other, an SR latch: each one's
  emitter on −, its light on its collector from + through 220 Ω to 1 kΩ, its base fed from the other
  collector through 10 kΩ to 100 kΩ, and from + through a button and 10 kΩ to 100 kΩ. `rnest check`
  tells a latch's half from a flasher's by the part from the other collector to its base, a resistor
  or a capacitor, and holds each to its own rules; a latch's set and reset buttons need not switch a
  light by being held. The `circuit` skill knows the latch, and `examples/sr-latch.ts` is one, on
  three AA batteries, SET lighting a green LED and RESET a red one.
- A circuit with a supply may now list `buzzers`, each an active buzzer, which names no pin. Its one
  use is beside a flasher's light: its + leg on +, its other leg on that light's transistor's
  collector, that transistor's base resistor 10 kΩ, and one resistor of 1 kΩ to 4.7 kΩ from + to the
  same collector, which keeps the beat regular. `rnest check` holds a buzzer on a supply to these
  rules, and the parts list asks for an active buzzer with a supply and a passive one on a Pico. The
  `circuit` skill knows it, and `examples/flasher-with-a-buzzer.ts` is one: two blue LEDs flashing in
  turn on three AA batteries, the buzzer beeping with the left one.
- A circuit with a supply may now stand on a full-size breadboard, by `breadboard: "full"` in its
  `setup`: 63 columns, its rails' holes in groups of five to column 59, and each rail split halfway,
  between columns 29 and 31, as many such boards are. `rnest check` takes holes past column 30 on a
  full-size board alone, and says so of one on a half-size board, and refuses a part on a rail's
  right half that no wire joins to its left half, where the supply's lead is. Its drawing is twice
  as wide, its rails' lines broken halfway and its columns numbered to 60, and its parts list asks
  for one full-size breadboard, 830 points, saying what the wires across the rails' middle are for.
  The `circuit` skill knows it. A circuit with a Pico stays on a half-size board.
- A diode on a supply may now go from a flasher's transistor's base to a latch's collector, its band
  towards the latch, by which the latch stops the flasher. The 1N5819 Schottky diode joins the
  diodes ratsnest knows for it, since a 1N4148 takes too much to hold the flasher's base off; on a
  light's way it does as the others do. `rnest check` refuses there any other model, a diode in
  backwards, a latch whose resistors from each collector to the other base are over 22 kΩ, and, with
  a buzzer beside the flasher's light, a diode that holds off the other transistor and leaves the
  buzzer sounding. The page lists it as a Schottky diode and says why the latch needs one. The
  `circuit` skill knows it, and `examples/latch-and-flasher.ts` is one: the SR latch and the flasher
  with a buzzer side by side on a full-size breadboard, RESET stopping the flasher and SET starting
  it again.

### Changed

- On a board with a supply, a part's label goes past whichever end of the board is nearer to it, by
  its middle column, as a second board's part's does, rather than always past the far end. The labels
  past the near end keep off the supply's cell and leads. Every drawing of a circuit with a supply
  whose parts are on the board's left-hand half changes.
- A resistor's value tag keeps off a buzzer's body, and a light's leader rises over a buzzer in its
  way, as over a transistor or a capacitor, rather than run behind it.
- A diode on no light's way is refused naming both the uses a diode has, the second being from a
  flasher's base to a latch's collector.

## [0.2.1] - 2026-12-06

### Added

- `rnest generate --format png` and `--format webp` write a circuit's drawing as a picture, for
  places that take no SVG, into `pages/<circuit>.<orientation>.<theme>.<language>.png` or `.webp`:
  the SVG of `--format svg`, its credit and background with it, drawn at 12 px to the millimetre,
  twice the SVG's size, and a WebP lossless. A browser draws it: macOS's own, and on Linux and
  Windows a Chrome, Chromium, Edge or Brave, which must be installed, or named by `BUN_CHROME_PATH`.
  A picture the browser does not finish a step of in 15 seconds is begun again, on a fresh page,
  three times in all. With no browser, or one stuck all three times, `generate` says so and makes
  nothing. The `circuit` skill makes one when asked, and never publishes it.
- An electrolytic capacitor, `{ kind: "electrolytic", microfarads, plus, minus }`, in a circuit with a
  supply: it keeps a light lit once its button is let go, and the light fades out. `rnest check`
  holds it the right way round, its − leg on −, its + leg between a button and a light's resistor,
  and slow enough to see the fade, its microfarads times that resistor's ohms 0.2 s at least. The
  page draws it standing, a navy can with its value printed on it and a stripe down its − side,
  says where its legs go, lists it rated 16 V or more, and notes that it goes in one way round.
  On a Pico it is refused, with no use there yet.
- A transistor, `{ kind: "transistor", model: "2N3904", emitter, base, collector }`, in a circuit on
  a Pico: a pin switches a light through it. `rnest check` holds its legs in its model's order, left
  to right, its flat face towards row j; its emitter on ground; its base on the light's pin through
  one resistor of 1 kΩ to 10 kΩ; and the light between 3V3(OUT) and its collector through one
  resistor of 220 Ω to 1 kΩ. The page draws it as a black TO-92 case with `NPN` and `2N3904` printed
  on its flat face and its legs' letters above them, lists it, and notes its legs' order and that
  another model, such as a BC547, may differ. On a supply it is refused, with no use there yet.
- The 2N3906, a PNP transistor, `model: "2N3906"`: a pin switches a light through it on the high
  side, the light lit while the pin is low. `rnest check` holds its emitter on 3V3(OUT), and never
  VBUS, its base on the light's pin through one resistor of 1 kΩ to 10 kΩ, and the light between its
  collector and ground through one of its own. It is drawn as the 2N3904 is, printed `PNP`. Each
  transistor's note on its legs names a look-alike whose legs differ, the BC547 or the BC557.
- Two NPN transistors in a circuit with a supply flash two lights in turn: a flasher, and a tester
  for the capacitor in one of its two places. `rnest check` holds each transistor's emitter on −,
  its light from + to its collector, its base from + through one resistor of 10 kΩ to 100 kΩ, and
  one capacitor from the other's collector to its base, + towards the collector, the two holding it
  off for 0.1 s to 5 s at a time.
- A light's callout leader rises over the transistors and capacitors in its way to its label, from
  the top of its lens, rather than running behind them.
- `rnest check` refuses a capacitance, such as `470 µF`, written in a circuit's own words, as it
  refuses a resistance: the engine writes every value.
- A diode, `{ kind: "diode", model: "1N4148", anode, cathode }`, the 1N4148, 1N4001 or 1N4007, in a
  circuit with a supply: it keeps a light's current one way, so that two buttons can share a light
  without lighting each other's. `rnest check` holds it on a light's way, its band towards −, refuses
  one in backwards, one on no light's way and one from + straight to −, and refuses a light whose
  diodes, at about 0.7 V each, leave too little of the supply for its resistor. The page draws it
  lying, orange glass with a black band or black with a grey one, its model on a tag beside it, says
  where its anode and cathode go, lists it, and notes which way round it goes. On a Pico it is
  refused, with no use there yet.
- A light's callout leader rises over the lights and buttons in its way too, each lifted leader to a
  lane of its own, the light further from its label higher. No page made before changes.
- A ceramic capacitor, `{ kind: "ceramic", nanofarads, from, to }`, in a circuit on a Pico: one pin
  charges it through a resistor while another reads it, and the script times it. `rnest check` holds
  one leg on ground, the other on the pin that reads it and on one resistor of 1 kΩ to 8.2 kΩ from a
  second pin, and the two slow enough to time, 0.1 ms at least; its value must be one its code can
  print. The page draws it as a mustard disc printed with its value, `100` over `nF`, says where its
  legs go and the code the real one is marked with, `104` for 100 nF, lists it, and notes how the
  code reads and what its resistor can be. On a supply it is refused.
- A step's words may name a pin the layout wires a part to, not only one a light, a button or a
  buzzer is on.
- An SPDT slide switch, `{ kind: "slideSwitch", left, middle, right }`, in a circuit with a supply: it
  lights one light or the other, whichever way it is slid, and stays so when let go. `rnest check`
  holds its three legs side by side, judges each light at whichever way the switch lights it,
  refuses an outer leg that lights no light of its own and a short at either way, and takes a
  resistor shared on its middle leg. The page draws it standing, a metal shell with its black slide
  on top, says where its middle and outer legs go, lists it with its legs 2.54 mm apart, and notes
  that it stays as it is slid. On a Pico it is refused, with no use there yet.
- A slide potentiometer, `{ kind: "slidePotentiometer", ohms, wiper, end, otherEnd }`, in a circuit
  on a Pico,
  lying across both breadboards: the Pico reads its wiper on an analogue pin. `rnest check` holds its
  wiper two holes from the end beside it and its other end 17 rows along, on the other breadboard;
  nothing in the holes under its body; one end on 3V3(OUT) and the other on ground; its wiper straight
  on GP26, GP27 or GP28 and on nothing else, refusing it on 3V3(OUT) or ground, swapped with an end;
  and its value from 1 kΩ to 100 kΩ. The page draws it lying, a dark metal body with its slot, the cap
  on its knob and its value printed on it, says where its wiper and each end go, lists it, and notes
  which leg is the wiper. On a supply it is refused.
- A DIP switch, `{ kind: "dipSwitch", switches, column, board }`, 2 to 8 switches across the channel,
  in a circuit on a Pico: each switch goes from ground to a pin of its own, which the script pulls up
  inside the Pico, since the Pico 2 W's pull-downs cannot be relied on. `rnest check` holds each
  switch with one leg on ground and the other straight on a GPIO of its own, with nothing else on it,
  and refuses a leg on 3V3(OUT) saying why. The page draws it from above, a blue body with a white
  slide in each switch's window, ON along its top edge and the switches' numbers along its bottom,
  says which way round it goes and where its first and last switches' legs are, lists it, and notes
  how its switches are read. On a supply it is refused.
- A PIR motion sensor, `{ kind: "pir", name, power, output, ground }`, in a circuit on a Pico: its
  name, in each of the circuit's languages, which every part outside the breadboard has, and the
  holes its three female-to-male jumpers go in, from its VCC, OUT and GND pins. `rnest check` holds
  VCC on VBUS, GND on ground and OUT straight on one GPIO with nothing else on it, its jumpers all on
  one side of the channel, and below it when a second breadboard is used. The page draws it lying
  beside the board, past the edge its holes are on, dome up, its pins 2.54 mm apart and named, its
  jumpers red, yellow and black, and its label past the board's end; says where each jumper goes;
  lists it by its name, with its three jumpers; and notes that they go on by the names printed on
  it. `examples/motion-light.ts` lights an LED for two seconds whenever
  it sees movement.
- An LED bar graph, `{ kind: "barGraph", segments, colour, column, board }`, 2 to 10 segments of a
  light's colour across the channel, their anodes in row f, and a bussed resistor array,
  `{ kind: "resistorArray", ohms, resistors, common }`, standing in one row, its common leg in
  `common` and its resistors' legs to its right, in a circuit on a Pico. `rnest check` holds each
  segment as a light, its anode straight on a GPIO of its own and its cathode to ground through one
  resistor of 220 Ω to 1 kΩ, a plain one or one of an array's whose common leg is on ground, and
  holds every resistor of an array to a segment, with a value its code can print. The page draws the
  bar graph from above, a dark body with a window over each segment lit in its colour in the test
  step, and the array standing, a yellow body with its code, `A331`, and a dot over its common leg;
  says where their legs go, lists them, and notes which way round a segment goes and how the code
  says the value. On a supply both are refused. `examples/level-meter.ts` lights a five-segment bar
  graph like a level meter.
- A character LCD with an I2C backpack, `{ kind: "lcd", name, power, ground, data, clock }`, in a
  circuit on a Pico: its name, and the holes its four female-to-male jumpers go in, from its VCC,
  GND, SDA and SCL pins. `rnest check` holds VCC on VBUS, GND on ground, and SDA and SCL each straight
  on a GPIO of their own, an I2C bus's SDA and the same bus's SCL, never GP26 to GP28, which cannot
  take the 5 V its backpack pulls them up to. The page draws it lying along the board, past the edge
  its holes are on, screen up, its backpack's pins named past its left-hand end and its jumpers
  black, red, blue and yellow coming round that end in lanes of their own; its screen lights in the
  test step. It says where each jumper goes, lists it with its four jumpers, and notes its address
  and its contrast dial. `examples/counting-screen.ts` greets and counts on it, on GP14 and GP15.
- `libraries`, in a circuit on a Pico: the libraries its script needs that the Pico does not carry,
  each its name, its page and the address of each of its files, every one `https://`, each file a
  `.py` or `.mpy`. The page says above the script to save each file on the Pico under its own name,
  and links the library and each file.
- A DHT20 temperature and humidity sensor, `{ kind: "temperatureSensor", model, power, data,
  ground, clock }`, in a circuit on a Pico: its model, `DHT20`, and the holes its four legs go in,
  side by side in one row, VDD, SDA, GND and SCL, left to right, its grille towards row j.
  `rnest check` holds VDD on 3V3(OUT), GND on ground, and SDA and SCL each straight on a GPIO of
  their own, an I2C bus's SDA and the same bus's SCL. The page draws it standing at its size, its
  grille, its model and its legs' names laid out upright at every quarter turn, says where its legs
  go, lists it, and notes its legs' order and its address. `examples/thermometer.ts` prints the
  temperature and the humidity from it, on GP14 and GP15, through the library it links.
- Two light sensors, in a circuit on a Pico: a light-dependent resistor,
  `{ kind: "lightDependentResistor", from, to }`, either way round, and a phototransistor,
  `{ kind: "phototransistor", collector, emitter }`, each with its legs in one row, one hole apart.
  `rnest check` holds one leg on 3V3(OUT), a phototransistor's collector, and the other straight on
  an analogue pin, GP26, GP27 or GP28, with one resistor of 1 kΩ to 100 kΩ from that pin to ground
  and nothing else on it, and refuses a phototransistor in backwards. The page draws each standing,
  the resistor's pale disc with its track and the phototransistor's clear case with its chip, says
  where their legs go, lists them, and notes how each makes a voltage the pin reads.
  `examples/light-sensor.ts` and `examples/phototransistor-sensor.ts` print the light on GP27.

## [0.2.0] - 2026-11-23

### Added

- `rnest generate --format svg` writes a circuit's drawing alone, as an SVG file to embed in other
  pages with `<img>` or a Markdown image, from the same four inputs as its page, into
  `pages/<circuit>.<orientation>.<theme>.<language>.svg`. It carries Nunito, its colours and its
  styles, paints its own background in its theme, writes its circuit's credit, if it has one, along
  its bottom edge, and is 6 px to the millimetre. `--format html`, the default, makes the page as before. The
  `circuit` skill makes one when asked, and never publishes it.
- A circuit can do without a Pico, powered by a supply on the top or the bottom rails:
  `setup: { kind: "supply", volts, rails }`, at 3 or 4.5 V from AA batteries, 3.7 V from a protected
  Li-Po cell or 5 V from a USB charger. It holds plain LEDs and buttons, which name no pin, and a `test` in place
  of the script. Its page draws the supply as a small cell beside the board, its leads in column 1,
  ends by connecting it, lists what gives its voltage, and has no Thonny section.
- `rnest check` holds a circuit with a supply to its + and − rails: every LED through one resistor
  of 220 Ω to 1 kΩ, every button on an LED's way, no short with every button held, and no LED that
  needs about 3 V on the 3 V supply.
- The `circuit` skill asks whether a new circuit is on a Pico or powered by a supply, and which
  voltage and rails.

### Changed

- A circuit file may have a `credit`, a text in each of its languages, after its description,
  saying where the drawing and the font come from and under which licences. A page writes it as its
  footer, in place of the engine's own credit, as plain text, and the drawing alone along its bottom
  edge; without one, a page has no footer and a drawing no credit line. It is the circuit's to
  reword, translate or take out, and nothing checks what it says. The `circuit` skill writes
  ratsnest's credit, in English, French or Russian, into every circuit it makes, on a Pico or with a
  supply.
- A circuit file is written in format 2. What every circuit has is one `CircuitBase`: its format,
  setup, name, description, credit, steps and `test`, what the reader does in the last step and what
  a working circuit then does. A circuit on a Pico calls that `test` too, where it said `scriptDoes`,
  and keeps its `script`. The `Circuit` type is `PicoCircuit | SupplyCircuit`, both extending it,
  still ending `satisfies Circuit`.
- Every circuit says what its breadboard is set up with, in a required `setup` after its format:
  `{ kind: "pico" }` for a Pico 2 W across the middle, or `{ kind: "supply", volts, rails }`.
  `rnest check` refuses a circuit without one, or with a `kind` it does not know, before it checks
  anything else in it.
- `rnest update` moves a format 1 circuit on to format 2: it writes its `setup`, renames `scriptDoes`
  to `test`, with its comments, and gives a circuit with no `credit` ratsnest's, for its kind and in
  each of its languages, so that its pages keep their footer. It puts the new type in `.ratsnest/`.

### Removed

- The parts list no longer suggests where to buy an RGB LED or a ring of them, in any language.

## [0.1.1] - 2026-11-22

### Added

- `rnest`, a shorter name for `ratsnest`: `install.sh` puts it beside the executable, as a link to
  it, so `rnest check` is `ratsnest check`, and `rnest update` updates the one executable both run.
  The install leaves a file already called `rnest` alone. The README and the `circuit` skill use
  `rnest` in their examples.
- `ratsnest update`, which moves a circuits project to a newer ratsnest, the latest release by
  default or the one `--version` names: it puts that version's executable in place of the running
  one, run first to be sure it is that version and runs on the system, then migrates every circuit to
  its format, replaces the `Circuit` type and the `circuit` skill, sets `ratsnest.json` and checks
  every circuit. `--from` takes an executable already fetched. A project is never moved back.
- A circuit file can be taken from one format to the next with its comments kept, written back in one
  style, which `ratsnest update` will run when the format first changes.
- Every release's version is computed from what changed on ratsnest's public surface since the last
  release, the circuit format, the commands and `ratsnest.json`, and checked again when it is tagged,
  before its executables are built and released on GitHub.
- ratsnest as one executable per platform, Linux, macOS and Windows, with a `NOTICES` file for what
  it carries, and `install.sh` to put it on the `PATH`.
- `ratsnest init`, which makes a circuits project: `ratsnest.json`, the `Circuit` type for editors in
  `.ratsnest/`, a `tsconfig.json`, `circuits/`, the `circuit` skill and `ARTIFACTS.md`. `check` and
  `generate` refuse a project that expects another version of ratsnest.
- The wiring page, copied from scratchpi's circuit pages: a Pico 2 W on a half-size breadboard,
  drawn from its datasheet, with the steps that build a circuit, the parts it needs and a script to
  test it, in English or French.
- The circuit format, format 1: one TypeScript file per circuit that only declares, every text
  keyed by language, read as data and never run.
- `ratsnest check`, which holds every circuit in `circuits/`, or the files and folders named, to
  the declarative check, its format, its fields, its languages and its wiring, and says each problem
  on its line.
- `ratsnest generate <file>`, which checks a circuit and writes its page into `pages/`, named by its
  orientation, theme and language.
- `ratsnest generate --orientation 90`, `180` and `270` draw the board turned, its USB at the top,
  on the right or at the bottom, every word on it upright and its labels past its far end. A standing
  board stands in a column beside the steps on a wide screen.
- `ratsnest generate --theme light` draws the page light around a board that looks the same in
  both themes. Every page names its four inputs in a `<meta name="ratsnest">` tag, and its title is
  the circuit's name alone.
- Pages in Russian, as `--language ru`, for a circuit written in it, every count in every language
  through its own plural rules, and every value written in the page's language, on the drawing too.
- `ratsnest check` holds every language to its rules: Unicode's NFC, one script to a word, no hole
  named with Cyrillic look-alikes, no value written out in a circuit's own words, and each
  language's typography.
- `ratsnest check` refuses a circuit whose value tags or pin names crowd each other, or have nowhere
  clear, at any of the four orientations. On a standing board a value may go onto two lines.
- Four buttons, RGB LED and Two buttons each have a pull-down that runs straight to the − rail, which
  leaves room for every value at every orientation.
- Every page is set in Nunito and carries it, so it looks the same on every device, and every word
  the drawing writes is measured in it. `ratsnest check` refuses a circuit whose words hold a
  character Nunito lacks, such as `→`.
- Three or more buttons in a line on the channel each have a leader of their own to their label,
  on alternating sides of the channel, so no two share a line. A part on the second board's near
  half, such as the RGB LED by the USB, has its label past that end of the board, not the far one.
- A button can sit on the second breadboard: `board: 2` on its part puts its legs there, and its
  step says so once. Left out, it is on the first board, as before.

### Fixed

- `ratsnest update` on Windows no longer fails once it has put the new executable in place: the new
  one tried to remove the old one, renamed out of the way, while the old one still ran, and now
  leaves it for the next update.

## [0.1.0] - 2026-11-22 [YANKED]

Tagged, but never published: its Windows executable failed the release's checks. Everything it
held is in 0.1.1, the first release published.
