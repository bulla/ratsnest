# Roadmap

What is left to do, and what comes next. What was built, and how it went, is in
[`HISTORY.md`](HISTORY.md); why each thing is the way it is, in [`adr/`](adr/).

**How to keep it.** Work in flight goes under **Next** as a checklist. When it lands, the checklist
moves to `HISTORY.md` under a heading of its own, a line goes into **Done** below, the Log in
`HISTORY.md` gets an entry, and whatever it leaves open is sorted into the sections here. A
judgement the owner has to make goes in **Open points**, and comes out once they sign it off. A
small piece of work suggested along the way, and not yet taken up, goes in **Suggestions** as an
unticked item, and is ticked when it is done or taken out when the owner turns it down.

## Where it stands

The design is settled, in ADR 0001 to ADR 0023, the frame is built (M1), scratchpi's drawing,
wiring check and page generator are copied in (M2), circuits are data (M3): `ratsnest check` and
`ratsnest generate` run from source, on format 1, with scratchpi's seven circuits as the examples,
every page carries Nunito, the drawing measured in it (M4), and the drawing turns by any quarter
turn, every word upright and nothing crowding at any of them (M5). `ratsnest update` moves a project
and its executable to a newer ratsnest (M10), the first release, 0.1.1, is published (M9), and the
executable makes circuits projects, the owner's first among them (M7), and the `circuit` skill
publishes their pages as Artifacts (M8). M6 waits on the owner, below. Circuits without a Pico,
powered by a supply on the rails (ADR 0032 to ADR 0034), are M12, released in 0.2.0 with format 2:
every circuit's `setup`, one `test` and a credit of its own (ADR 0035 to ADR 0037). New parts,
capacitors, transistors, diodes, two switches and a slide potentiometer, each with the circuit that
teaches it, were planned in the Backlog (ADR 0038 to ADR 0041), and all are built. The electrolytic capacitor is M13 (ADR 0043), the NPN and PNP
transistors M14 and M15 (ADR 0044, ADR 0045), the owner's capacitor tester and flasher M16
(ADR 0046, ADR 0047), the diode, two buttons sharing a light, M17 (ADR 0049, ADR 0050), the
ceramic capacitor, two pins timing it, M18 (ADR 0051), the slide switch, one light or the other,
M19 (ADR 0052), the slide potentiometer, the Pico reading it across both breadboards, M20
(ADR 0053), and the DIP switch, five switches through the Pico's own pull-ups, M21 (ADR 0054). The
LED bar graph and the resistor array, five segments each lit from a pin of its own, are M22
(ADR 0058, ADR 0059), and the character LCD on I2C, its script's library linked from its page, M23
(ADR 0060 to ADR 0062). The DHT20 temperature and humidity sensor, read on the same I2C pins, is M24
(ADR 0063), and the light-dependent resistor and the phototransistor, each read on GP27, M25
(ADR 0064, ADR 0065). M13 to M25 are released together in 0.2.1. The SR latch, two transistors
holding one light or the other, the owner's first circuit from a video, is M26 (ADR 0066), with
each part's label past the end nearer to it on a board with a supply (ADR 0067), and the flasher with
a buzzer, an active buzzer beside a flasher's light, the second from that video, M27 (ADR 0068), and
the full-size breadboard, a supply's circuit on 63 columns, its rails split halfway, M28 (ADR 0069),
and the Schottky diode, by which the latch stops the flasher beside it on that board, M29 (ADR 0070).
M26 to M29 are released together in 0.2.2. The board model, every rule asking a board for its power
and pins, is M30, and the Raspberry Pi Zero 2 W, a second board below the breadboard, joined to it by
jumpers and tested over SSH, M31 (ADR 0071 to ADR 0077), built and waiting on 0.2.3.
ratsnest is to be a builder of wiring guides: a command-line tool that reads a circuit, written as data in a project of its own,
and makes one self-contained page showing how to build it on a breadboard with a Pico 2 W
(ADR 0004, ADR 0014). It ships as one executable per platform (ADR 0016), versioned by strict
SemVer (ADR 0017), and is open source under MIT: its repository has been public since 2026-11-20
(ADR 0018, ADR 0021).

## Next

The milestones, in order. Each needs the ones before it, and only the first is in flight. Its
checklist moves to `HISTORY.md` when it lands. M6 waits on the owner.

### M6: themes and languages

- [x] The theme as an input, dark or light, the board alike in both (ADR 0005)
- [x] The engine's sentences in English, French and Russian, in typed tables (ADR 0010)
- [x] A circuit's languages read from its name, every text checked against them, and a language it
      lacks refused before anything is drawn (ADR 0010), since M3
- [x] ADR 0011's rules: NFC, one script to a word, look-alikes folded, plural forms, values written
      by the engine, each language's typography, the page's `lang`, and the Russian test circuit
- [x] Every page's `<meta name="ratsnest">` naming its four inputs (ADR 0013), and its title the
      circuit's name alone, as ADR 0013 says
- [ ] The engine's Russian table read by the owner's friend, who reads Russian, before it ships
      (ADR 0010, ADR 0011)

### M31: the Raspberry Pi Zero 2 W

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
- [ ] Release 0.2.3, then both circuits in `rnest-circuits`

### M11: done, and 1.0.0

- [ ] Every milestone before it landed, and nothing in Open points that blocks a stable release
- [ ] The README finished, for people who use ratsnest and people who work on it
- [ ] `1.0.0`, the release that says ratsnest is done, after which ADR 0017's full rule holds
      (ADR 0021)

## Open points

- **The Zero's drawing and pages** (ADR 0072, ADR 0076, ADR 0077): the owner, who has a Zero 2 W,
  looks at `examples/zero-push-button.ts` and `examples/zero-motion-light.ts` at every turn, and
  checks the board, its header's pin 1 by the microSD slot, and the page's steps against the real
  thing. The RGB LED is not refused on a Zero, as ADR 0075 lists it, though `gpiozero` cannot drive
  one alone: the first Zero circuit with one needs a library, and the record ADR 0074 asks for.

- **The slide potentiometer's legs** (ADR 0053): taken from the drawing in a tutorial the owner
  chose, two at one end two holes apart and one 17 rows along, since no slide potentiometer was
  measured. The owner, who has one, checks that its legs fall there, and says if they do not.

- **Reading the engine's Russian** (ADR 0010, ADR 0011): the owner's friend, who reads Russian, reads
  the Russian table in `src/page/words.ts`, `RUSSIAN_PAGE`, before it ships, which is M6's last item,
  and ratsnest's Russian credits (ADR 0035), which the `circuit` skill writes into new circuits, in
  `.claude/skills/circuit/SKILL.md`, and the migration to format 2 into old ones, in
  `FORMAT_2_CREDIT` in `src/migrate.ts` (ADR 0036). A test cannot check its grammar. The parts list is written as a bill of materials, and every part's
  name stands where it is written as it is, so that none is inflected.

- **The new parts' drawings** (ADR 0043 to ADR 0047, ADR 0049 to ADR 0054): the electrolytic
  capacitor's, the transistors', the flasher's lifted leader, the diode's two cases, the leaders
  lifted over lights and buttons, the ceramic capacitor's disc, the slide switch's shell, its slide
  drawn towards its left leg, the slide potentiometer's body, its value printed on it, and the DIP
  switch's blue body, its slides drawn off, and the motion sensor beside the board, its pins'
  names printed at 1 mm on a strip that makes it about 2 mm taller than life (ADR 0055 to ADR 0057),
  and the bar graph's dark body, its segments lit only in the test step, and the resistor array
  standing, yellow, printed `A331` with a dot over its common leg (ADR 0058, ADR 0059), and the LCD
  lying along the board, its screen blue, its jumpers coming round its left-hand end in lanes, SDA's
  blue (ADR 0060, ADR 0061), and the DHT20 standing at its size, its grille, model and legs' names
  laid out upright at every turn (ADR 0063), and the light-dependent resistor's pale disc and its
  track, and the phototransistor's clear case, opaque, its chip and leads inside, drawn shorter than
  life (ADR 0064, ADR 0065), mocked up and chosen while the owner had the work go on alone, so the owner signs
  each off on its pull request, the colourings and the looks turned down in their records. The
  Russian they added, their sentences, parts list lines and notes, joins the table above for its
  reader.

## Suggestions

- [ ] **Republish `bulla/rnest-circuits`' three Artifacts with 0.1.1.** They were made by a local
      0.0.0 build on 2026-11-21. Through the `circuit` skill, each page is made again and published
      to the link `ARTIFACTS.md` already has.
- [ ] **Find a published page again from a fresh cloud session**, without `ARTIFACTS.md`. M8's last
      item was signed off with no trial of it: a session in `bulla/rnest-circuits`, with the file
      moved away, asks for a page already published, and the `circuit` skill should find its
      Artifact by `<meta name="ratsnest">` (ADR 0013).
- [ ] **A release tagged from GitHub's web form.** The form makes the GitHub Release with the tag, so
      the workflow's last step, which makes it, fails. That step could fill a release that exists
      instead, which changes ADR 0020's "only then the GitHub Release" and is a record of its own.
- [ ] **A PNG or a WebP made on a Mac with a high-density screen** (ADR 0042). A browser there may
      take the picture at twice the size asked for, which `sized` in `src/page/picture.ts` brings
      back to it, as its test does to a picture made so, but no such Mac has run
      `rnest generate --format png`: the continuous integration's Mac has no screen of its own.
- [ ] **The files GitHub's community profile asks for**: a code of conduct, a security policy, and
      templates for issues and pull requests. None of them blocks a contributor.

## Backlog

- **New parts, each with the circuit that teaches it** (ADR 0038 to ADR 0041): the nine planned so
  far are built, the electrolytic capacitor's fading light, the NPN and PNP transistors' switches,
  the capacitor tester and flasher, the diode's two buttons and three lights, the ceramic
  capacitor's timer, the slide switch's one light or the other, the slide potentiometer's colours and
  the DIP switch's five switches, which are M13 to M21 (ADR 0043 to ADR 0047, ADR 0049 to ADR 0054).
  A PIR motion sensor came after them, at the owner's asking: read on a pin of its own, and drawn
  beside the board on its jumpers (ADR 0055, ADR 0056). The LED bar graph and the resistor array
  followed, at the owner's asking, M22 (ADR 0058, ADR 0059), and the character LCD on I2C, with a
  circuit's libraries, M23 (ADR 0060 to ADR 0062), and the DHT20 temperature sensor, M24 (ADR 0063),
  and the light-dependent resistor and the phototransistor, M25 (ADR 0064, ADR 0065).
  The SR latch, M26, brought no part, but a transistor's second use on a supply (ADR 0066), and the
  flasher with a buzzer, M27, the active buzzer on a supply, beside a flasher's light (ADR 0068),
  and the Schottky diode, M29, by which a latch stops a flasher (ADR 0070).
  The next comes from Later when a circuit needs it, and brings, as each of those did, its part's
  drawing, its kind in the format and the field checks, one rule in the wiring check, the step's
  sentence and the parts list's line in English, French and Russian, an example and a test circuit,
  and the `circuit` skill's knowledge of it. Each is an addition to format 2, and a minor release.

- **Standard steps the engine knows by name**, if writing out common steps in every circuit file
  starts to hurt (ADR 0007)
- **A check that a circuit's test script drives the pins it declares** (ADR 0006)
- **Each page's font cut to the letters it uses**, which needs a subsetting library (ADR 0012)
- **Pre-release versions**, such as `1.2.0-rc.1`, when a release needs testing by others first
  (ADR 0017)
- **An npm package**, beside the executables, if people ask for one (ADR 0016)
- **The `circuit` skill as a Claude Code plugin**, if one can be versioned with the builder
  (ADR 0014)
- **A Russian Four buttons and RGB LED**: the two examples place their pull-downs alike, and in
  Russian the ones from i18 and j21 have no room for their value tags, because `4,7 кОм` is wider
  than `4.7 kΩ`. Translated, each example would be refused until those two pull-downs move. The
  engine's test circuit in three languages is refused for the same reason, on purpose (ADR 0011).

- **The rest of the owner's video, "fun with transistors"**, one circuit at a time, as the SR latch,
  the flasher with a buzzer and the two joined through a diode were (ADR 0066, ADR 0068 to
  ADR 0070): each that needs a new part or a new use brings its record first.

## Later

- **ratsnest's own site**: its examples and its documentation, on GitHub Pages once the repository is
  public, built by GitHub Actions. Which variants it serves and whether it has an index that links
  them, which ADR 0004 would have to allow, is a record of its own.
- **More parts, each when a circuit needs it** (ADR 0038): rotary potentiometers, toggle switches,
  relays, MOSFETs, Zener diodes, and film capacitors. A small signal Schottky diode, such as the
  BAT43, joins the 1N5819 when a reader holds one (ADR 0070)
- **Two parts on one I2C bus**, the DHT20 showing its readings on the LCD: the check now refuses
  anything else on either's SDA or SCL (ADR 0060, ADR 0063), and the first such circuit brings that
  use.
- **The DHT20 lighting the ring by the temperature**, the tutorial's last activity, at the owner's
  asking: the ring and the sensor on one board, which the example left out for a script of its own
  (ADR 0063).
- **A light that comes on in the dark**, the worksheet's challenge, at the owner's asking: a light
  sensor and a light on one Pico, its script lighting it below a reading it chooses (ADR 0064).
- **The bar graph lit from the DIP switch**, at the owner's asking: both on the second breadboard,
  each switch lighting its segment, the tutorial's later activities (ADR 0054, ADR 0058).
- **A full-size breadboard for a circuit with a Pico**, which a circuit with a supply has had since
  M28 (ADR 0069), and **other boards**: the rest of the Pico family, and the original Zero W, whose header is the
  Zero 2 W's (ADR 0002, ADR 0003, ADR 0071)
- **Solid 2**, when something on a page has to change after it is made, such as a page that picks the
  four inputs and shows the result (ADR 0008)
- **More languages**, each a table of the engine's sentences and its typography's rules (ADR 0010,
  ADR 0011)
- **Signing and notarizing the macOS executables**, deferred by the owner (ADR 0016). Until then the
  macOS executables are for `install.sh`: a file downloaded in a browser is quarantined, and
  Gatekeeper refuses an unsigned one, where one fetched by `curl` is not. If the release workflow
  finds they do not run at all, releases stop until this is decided.

## Done

One line per milestone. Its checklist and the paragraph that summed it up are in
[`HISTORY.md`](HISTORY.md), under the same name. Work that landed between milestones is only in that
file's Log.

| Milestone | What it gave the project                                                                    | Records                                 |
| --------- | ------------------------------------------------------------------------------------------- | --------------------------------------- |
| M0        | The design, by interview: what ratsnest is, how it is built, shipped and kept               | 0001–0020                               |
| M1        | The frame: the package, the checks, CI on three systems, the changelog, the onboarding      | 0009, 0017, 0018, 0020, 0021            |
| M2        | The copy: scratchpi's drawing, wiring check and page, with none of its app                  | 0001, 0004, 0007, 0018                  |
| M3        | Circuits as data: format 1, read and never run, `check` and `generate`, the examples        | 0006, 0007, 0010, 0014–0016, 0022, 0023 |
| M4        | The font: Nunito carried by every page, every drawn word measured in it                     | 0011, 0012                              |
| M5        | Four orientations: the drawing turned, every word upright, nothing crowding at any          | 0003, 0007, 0024                        |
| M10       | Updating: `ratsnest update`, the executable put in place, the circuits migrated             | 0015, 0016                              |
| M9        | Releases: the version computed, the first release, 0.1.1, published on GitHub               | 0017, 0020, 0021, 0030                  |
| M7        | The executable and circuits projects: five executables, `init`, `install.sh`, a project     | 0014, 0016, 0018, 0019, 0025            |
| M8        | Publishing: a project's pages as Artifacts, kept in `ARTIFACTS.md` and found again          | 0013, 0014, 0019                        |
| M12       | Circuits without a Pico: a supply on the rails, its wiring check, format 2, and 0.2.0       | 0032–0037                               |
| M13       | The electrolytic capacitor: a light that fades out, the first new part with its circuit     | 0038–0041, 0043                         |
| M14       | The NPN transistor: a pin switches a light through a 2N3904                                 | 0044                                    |
| M15       | The PNP transistor: a pin switches a light on the high side, through a 2N3906               | 0045                                    |
| M16       | The capacitor tester and flasher: two transistors crosswise, on two AA batteries            | 0046, 0047                              |
| M17       | The diode: two buttons share a light, two diodes keeping each from the other's              | 0049, 0050                              |
| M18       | The ceramic capacitor: two pins time it through a resistor, the disc printed with its value | 0051                                    |
| M19       | The slide switch: one light or the other, which stays lit when let go                       | 0052                                    |
| M20       | The slide potentiometer: the Pico reads it across both breadboards, and colours two LEDs    | 0053                                    |
| M21       | The DIP switch: five switches read through the Pico's own pull-ups, on a second breadboard  | 0054                                    |
| M22       | The LED bar graph and the resistor array: five segments, each lit from a pin of its own     | 0058, 0059                              |
| M23       | The character LCD on I2C, beside the board, and the libraries a script needs, linked        | 0060, 0061, 0062                        |
| M24       | The DHT20 temperature and humidity sensor, in the board, read over I2C                      | 0063                                    |
| M25       | The light-dependent resistor and the phototransistor, each read on an analogue pin          | 0064, 0065                              |
| M26       | The SR latch: two transistors hold one light or the other, set and reset by two buttons     | 0066, 0067                              |
| M27       | The flasher with a buzzer: an active buzzer beeps beside one of a flasher's two lights      | 0068                                    |
| M28       | The full-size breadboard: a supply's circuit on 63 columns, each rail split halfway         | 0069                                    |
| M29       | The Schottky diode: a latch stops a flasher through a 1N5819, on a full-size breadboard     | 0070                                    |
| M30       | The board model: every rule asks the board for its power and its pins, every page the same  | 0071, 0075                              |
