/**
 * The circuit format, format 2: what a circuit file declares (ADR 0006, ADR 0007, ADR 0022).
 *
 * A circuit file is `import type { Circuit } from "ratsnest"` and one
 * `export default { … } satisfies Circuit`, every value a string, a number, `true` or `false`, or an
 * array or object of those. This file is that type, and only that: it imports nothing and exports
 * only types, because `ratsnest init` copies it into a project's `.ratsnest/` as it is.
 *
 * The engine reads a file as data and checks every field itself (ADR 0016), so these types are for
 * an editor's sake. What they cannot say, such as which pins a Pico breaks out or whether two legs
 * share a hole, the checks say.
 */

/** A language ratsnest writes a page in: English, French or Russian (ADR 0010). */
export type Language = "en" | "fr" | "ru";

/**
 * Words a reader sees, in each language the circuit is written in: one at least, and the same
 * languages as the circuit's name (ADR 0010).
 *
 * ```ts
 * title: { en: "Green LED on GP16", fr: "LED verte sur GP16" },
 * ```
 */
export type Text = { readonly [language in Language]?: string };

/** A row of a half-size breadboard's main area, as it prints them. */
export type Row = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j";

/** A hole on one breadboard: a row and a column, `a21`, or a rail and a column, `top-19`. */
export type BoardHole = `${Row}${number}` | `${"top" | "bottom"}${"+" | "-"}${number}`;

/**
 * A hole, written as the breadboard prints it: `a21`, or a rail and a column, `top-19`. A hole on a
 * second breadboard, snapped onto the first one's top edge, says so first: `2:f5`.
 */
export type Hole = BoardHole | `2:${BoardHole}`;

/** A GPIO, by its number as the Pico prints it: 15 for GP15. */
export type GpioPin = { readonly kind: "gpio"; readonly gpio: number };

/**
 * An addressable RGB LED's data pin. The LED takes its colour as data down it, so the pin is never a
 * level a light is at. `count` is how many LEDs are chained on it: 1 for one LED, 12 for a ring.
 */
export type RgbPin = { readonly kind: "rgb"; readonly gpio: number; readonly count: number };

/** The colours a light can be, each one a colour the page knows how to draw. */
export type LedColour =
  | "red"
  | "green"
  | "amber"
  | "blue"
  | "yellow"
  | "pink"
  | "purple"
  | "orange"
  | "aqua"
  | "white";

/** The colours a button's cap can be. */
export type ButtonColour = "red" | "green" | "blue" | "yellow";

/** A light of one colour, on a pin it drives high or low. */
export interface PlainLed {
  /** How the steps refer to it: `red`. */
  readonly id: string;
  /** What the page calls it: `red LED`, never `GP15`. */
  readonly name: Text;
  readonly pin: GpioPin;
  readonly colour: LedColour;
}

/** An addressable RGB LED, or a chain of them on one pin, such as a ring. */
export interface RgbLed {
  readonly id: string;
  readonly name: Text;
  readonly pin: RgbPin;
  readonly colour: "rgb";
}

export type Led = PlainLed | RgbLed;

/** A push button, on the pin it pulls up to 3V3 while it is held. */
export interface Button {
  readonly id: string;
  /** Its name, `BTN1`, which takes no article. */
  readonly name: Text;
  readonly pin: GpioPin;
  readonly colour: ButtonColour;
}

/** A passive buzzer, on the pin that drives it. */
export interface Buzzer {
  readonly id: string;
  readonly name: Text;
  readonly pin: GpioPin;
}

/** What a jumper is for, which is also its colour: black, red or yellow. */
export type WireRole = "ground" | "power" | "signal";

/** The rows a button's legs are in when it sits on one half of the board, not across the channel. */
export type ButtonRows =
  | readonly ["a", "d"]
  | readonly ["b", "e"]
  | readonly ["f", "i"]
  | readonly ["g", "j"];

/** A jumper wire between two holes. */
export interface Wire {
  readonly kind: "wire";
  readonly from: Hole;
  readonly to: Hole;
  readonly role: WireRole;
  /**
   * A long flexible jumper that arches over the board rather than lying on it, for a hole no flat
   * jumper can reach without lying over a hole in use.
   */
  readonly arch?: true;
}

/**
 * A female-to-male jumper from a pin of a Raspberry Pi Zero 2 W's header to a hole (ADR 0073): a Zero
 * circuit's way onto the board, power and ground included, since the Zero lies beside it. `pin` is the
 * header's number, 1 to 40, counted from the square pad of pin 1; its colour is what its pin carries,
 * red from 3V3 or 5V, black from GND, and a signal's from a GPIO.
 */
export interface Jumper {
  readonly kind: "jumper";
  readonly pin: number;
  readonly to: Hole;
}

/** A resistor between two holes, its value in ohms. */
export interface Resistor {
  readonly kind: "resistor";
  readonly ohms: number;
  readonly from: Hole;
  readonly to: Hole;
}

/** A 5 mm LED, standing up. `led` is the light's id. */
export interface LedPart {
  readonly kind: "led";
  readonly led: string;
  readonly anode: Hole;
  readonly cathode: Hole;
}

/**
 * A four-legged 6 mm tactile button, its legs in two columns two apart. Across the channel, in rows
 * e and f, unless `rows` puts it on one half of the board. `button` is the button's id.
 */
export interface ButtonPart {
  readonly kind: "button";
  readonly button: string;
  readonly columns: readonly [number, number];
  readonly rows?: ButtonRows;
  /** `2` puts it on the second breadboard, snapped onto the first one's top edge. */
  readonly board?: 2;
}

/**
 * A buzzer, standing up: a passive one on a Pico, which a pin plays notes on, and an active one with
 * a supply, which sounds its own note while it has current (ADR 0068). `buzzer` is the buzzer's id.
 */
export interface BuzzerPart {
  readonly kind: "buzzer";
  readonly buzzer: string;
  readonly plus: Hole;
  readonly minus: Hole;
}

/** A 10 mm addressable RGB LED, standing up, its four legs side by side. `led` is the light's id. */
export interface RgbLedPart {
  readonly kind: "rgbLed";
  readonly led: string;
  readonly power: Hole;
  readonly dataOut: Hole;
  readonly ground: Hole;
  readonly dataIn: Hole;
}

/** A ring of addressable RGB LEDs, standing up by its four-pin header. `led` is the ring's id. */
export interface RingPart {
  readonly kind: "ring";
  readonly led: string;
  readonly dataIn: Hole;
  readonly power: Hole;
  readonly ground: Hole;
  readonly dataOut: Hole;
}

/**
 * An electrolytic capacitor, standing up, its legs side by side in one row (ADR 0043). Its value is in
 * microfarads, `470` for 470 µF, and printed on its can. Its + leg is the longer one, and its − leg is
 * under the pale stripe down its side: it goes in one way round only.
 */
export interface ElectrolyticPart {
  readonly kind: "electrolytic";
  readonly microfarads: number;
  readonly plus: Hole;
  readonly minus: Hole;
}

/**
 * A transistor ratsnest knows, by its model (ADR 0039): `2N3904`, an NPN transistor, and `2N3906`, a
 * PNP one, whose legs are both emitter, base and collector, left to right, with the flat face towards
 * you.
 */
export type TransistorModel = "2N3904" | "2N3906";

/**
 * A transistor in a TO-92 case, standing up, its three legs side by side in one row (ADR 0044): the
 * emitter, the base and the collector, left to right, so that its flat face is towards row j.
 */
export interface TransistorPart {
  readonly kind: "transistor";
  readonly model: TransistorModel;
  readonly emitter: Hole;
  readonly base: Hole;
  readonly collector: Hole;
}

/**
 * A diode ratsnest knows, by its model (ADR 0039, ADR 0049, ADR 0070): `1N4148`, a small signal diode
 * in an orange glass case, `1N4001` or `1N4007`, rectifiers in a black case, or `1N5819`, a Schottky
 * diode in a black case. Any of them does on a light's way; only the Schottky diode lets a latch stop a
 * flasher, from the flasher's base to the latch's collector.
 */
export type DiodeModel = "1N4148" | "1N4001" | "1N4007" | "1N5819";

/**
 * A diode, lying flat as a resistor does, its legs three holes apart or more (ADR 0049). It lets
 * current through one way only, from its anode to its cathode, the end its band is at.
 */
export interface DiodePart {
  readonly kind: "diode";
  readonly model: DiodeModel;
  readonly anode: Hole;
  readonly cathode: Hole;
}

/**
 * A ceramic capacitor, a small disc standing on its two legs, one hole apart in one row (ADR 0051).
 * Its value is in nanofarads, `100` for 100 nF, which the drawing's disc prints, and the page gives the
 * code a real one is marked with, `104`. It goes in either way round, as a resistor does.
 */
export interface CeramicPart {
  readonly kind: "ceramic";
  readonly nanofarads: number;
  readonly from: Hole;
  readonly to: Hole;
}

/**
 * An SPDT slide switch, standing on its three legs side by side in one row, left to right
 * (ADR 0052). Its slide joins its middle leg to its left leg or to its right one, whichever way it is
 * pushed, and stays there when let go.
 */
export interface SlideSwitchPart {
  readonly kind: "slideSwitch";
  readonly left: Hole;
  readonly middle: Hole;
  readonly right: Hole;
}

/**
 * A slide potentiometer, lying across both breadboards, as its legs are too far apart for one
 * (ADR 0053). Its value is in ohms, `10000` for 10 kΩ. Its wiper and the end beside it are two holes
 * apart in one row, and its other end is in line with that end, 17 rows further along it, 43.18 mm,
 * on the other board: `a6` and `2:e6`.
 */
export interface SlidePotentiometerPart {
  readonly kind: "slidePotentiometer";
  readonly ohms: number;
  readonly wiper: Hole;
  readonly end: Hole;
  readonly otherEnd: Hole;
}

/**
 * A DIP switch across the channel, its legs in rows e and f (ADR 0054): `switches` of them, from 2
 * to 8, side by side, switch 1 in `column` and the rest to its right, its ON side towards row a.
 * Each switch joins its two legs while it is on.
 */
export interface DipSwitchPart {
  readonly kind: "dipSwitch";
  readonly switches: number;
  readonly column: number;
  /** `2` puts it on the second breadboard, snapped onto the first one's top edge. */
  readonly board?: 2;
}

/**
 * An LED bar graph across the channel, its legs in rows e and f (ADR 0058): `segments` of them, from
 * 2 to 10, side by side, segment 1 in `column` and the rest to its right, each an LED of `colour` with
 * its anode in row f and its cathode in row e.
 */
export interface BarGraphPart {
  readonly kind: "barGraph";
  readonly segments: number;
  readonly colour: LedColour;
  readonly column: number;
  /** `2` puts it on the second breadboard, snapped onto the first one's top edge. */
  readonly board?: 2;
}

/**
 * A bussed resistor array, standing in one row (ADR 0059): `resistors` of `ohms` each, from 2 to 10,
 * each between a leg of its own and one common leg, marked with a dot, in `common`. The resistors'
 * legs follow it to its right, a hole apart. Its value is in ohms, two figures and zeros, `330`.
 */
export interface ResistorArrayPart {
  readonly kind: "resistorArray";
  readonly ohms: number;
  readonly resistors: number;
  readonly common: Hole;
}

/**
 * A PIR motion sensor module (ADR 0055), lying beside the board, dome up, and joined to it by three
 * female-to-male jumpers pushed onto its pins, which its board names VCC, OUT and GND: these are the
 * holes their other ends go in, all on one side of the channel, past which the drawing lays it
 * (ADR 0056). It takes 5 V from VBUS, and its OUT goes on one GPIO of its own, which reads high
 * while it sees movement.
 */
export interface PirPart {
  readonly kind: "pir";
  /**
   * What the page calls it, `motion sensor`, as every part outside the board has a name of its own
   * (ADR 0057): its label past the board's end, its step's sentence and its parts list's line.
   */
  readonly name: Text;
  /** Where the jumper on its VCC pin goes: VBUS, for its 5 V. */
  readonly power: Hole;
  /** Where the jumper on its OUT pin goes: the pin that reads it. */
  readonly output: Hole;
  /** Where the jumper on its GND pin goes: ground. */
  readonly ground: Hole;
}

/**
 * A 16×2 character LCD with an I2C backpack (ADR 0060), lying beside the board, screen up, and joined
 * to it by four female-to-male jumpers pushed onto its backpack's pins, which it names GND, VCC, SDA
 * and SCL: these are the holes their other ends go in, all on one side of the channel, past which the
 * drawing lays it along the board (ADR 0061). It takes 5 V from VBUS, and its SDA and SCL go each on
 * a GPIO of their own, one of the Pico's I2C pairs.
 */
export interface LcdPart {
  readonly kind: "lcd";
  /**
   * What the page calls it, `LCD`, as every part outside the board has a name of its own (ADR 0057):
   * its label past the board's end, its step's sentence and its parts list's line.
   */
  readonly name: Text;
  /** Where the jumper on its VCC pin goes: VBUS, for its 5 V. */
  readonly power: Hole;
  /** Where the jumper on its GND pin goes: ground. */
  readonly ground: Hole;
  /** Where the jumper on its SDA pin goes: an I2C bus's SDA pin, GP14 on I2C1 for one. */
  readonly data: Hole;
  /** Where the jumper on its SCL pin goes: the same bus's SCL pin, GP15 on I2C1 for one. */
  readonly clock: Hole;
}

/**
 * A temperature and humidity sensor ratsnest knows, by its model (ADR 0039, ADR 0063): `DHT20`, also
 * sold as an AHT20, whose legs are VDD, SDA, GND and SCL, left to right, with its grille towards you.
 */
export type TemperatureSensorModel = "DHT20";

/**
 * A temperature and humidity sensor, standing up, its four legs side by side in one row (ADR 0063):
 * VDD, SDA, GND and SCL, left to right, so that its grille is towards row j. It takes 3.3 V from
 * 3V3(OUT), and its SDA and SCL go each on a GPIO of their own, one of the Pico's I2C pairs.
 */
export interface TemperatureSensorPart {
  readonly kind: "temperatureSensor";
  readonly model: TemperatureSensorModel;
  /** Its VDD leg: 3V3(OUT). */
  readonly power: Hole;
  /** Its SDA leg: an I2C bus's SDA pin, GP14 on I2C1 for one. */
  readonly data: Hole;
  /** Its GND leg: ground. */
  readonly ground: Hole;
  /** Its SCL leg: the same bus's SCL pin, GP15 on I2C1 for one. */
  readonly clock: Hole;
}

/**
 * A light-dependent resistor, a small disc standing on its two legs, one hole apart in one row
 * (ADR 0064). Its resistance falls as light falls on it. It goes in either way round, and has no
 * model or value: one leg goes on 3V3(OUT) and the other on an analogue pin, with a resistor from that
 * pin to ground.
 */
export interface LightDependentResistorPart {
  readonly kind: "lightDependentResistor";
  readonly from: Hole;
  readonly to: Hole;
}

/**
 * A phototransistor, in a clear case like a light's, standing on its two legs, one hole apart in one
 * row (ADR 0065). Light on it lets current through from its collector, the longer leg, to its
 * emitter, the shorter one, on the side of the flat on its rim.
 */
export interface PhototransistorPart {
  readonly kind: "phototransistor";
  /** Its longer leg: 3V3(OUT). */
  readonly collector: Hole;
  /** Its shorter leg: an analogue pin, GP26, GP27 or GP28, with a resistor to ground. */
  readonly emitter: Hole;
}

/** Anything plugged into the breadboard. */
export type Part =
  | Wire
  | Jumper
  | Resistor
  | LedPart
  | ButtonPart
  | BuzzerPart
  | RgbLedPart
  | RingPart
  | ElectrolyticPart
  | TransistorPart
  | DiodePart
  | CeramicPart
  | SlideSwitchPart
  | SlidePotentiometerPart
  | DipSwitchPart
  | BarGraphPart
  | ResistorArrayPart
  | PirPart
  | LcdPart
  | TemperatureSensorPart
  | LightDependentResistorPart
  | PhototransistorPart;

/**
 * One step of building the circuit: a title, perhaps a note, and the parts it places. Neither the
 * title nor the note names a hole: the engine writes the sentences that do, from the parts.
 */
export interface Step {
  readonly title: Text;
  readonly note?: Text;
  readonly parts: readonly Part[];
}

/** A Pico 2 W across the middle of the breadboard, which the page puts in first (ADR 0002, ADR 0037). */
export interface PicoSetup {
  readonly kind: "pico";
}

/**
 * A supply in the Pico's place, which the page connects last (ADR 0032, ADR 0037): its red lead goes
 * in the + rail and its black lead in the − rail, both in column 1, on the side it names. The engine
 * places it and draws it, so a circuit names no hole for it.
 *
 * - `3`: two AA batteries, in a holder with a red and a black lead
 * - `3.7`: one protected Li-Po cell, with an adapter from its plug to two pins
 * - `4.5`: three AA batteries, in a holder with a red and a black lead
 * - `5`: a USB charger, into a USB-C breakout board for breadboards
 */
export interface SupplySetup {
  readonly kind: "supply";
  readonly volts: 3 | 3.7 | 4.5 | 5;
  /** The pair of rails its leads go in. */
  readonly rails: "top" | "bottom";
  /**
   * The breadboard it stands on (ADR 0069): half-size, as every circuit's is unless it says
   * otherwise, or full-size, 830 points, 63 columns, its rails split halfway, so that a wire joins
   * each rail's right half, from column 31, to its left.
   */
  readonly breadboard?: "half" | "full";
}

/**
 * A Raspberry Pi Zero 2 W beside the breadboard, past its bottom edge, its header towards it
 * (ADR 0071, ADR 0072): its pins reach the board by jumpers the circuit places, and the page lays it
 * down first. The engine places it, so it names nothing but itself.
 */
export interface ZeroSetup {
  readonly kind: "zero";
}

/**
 * What a circuit's breadboard is set up with, which every part is placed around (ADR 0037): its
 * `kind` names it, as a part's and a pin's does, and whatever it needs goes beside it.
 *
 * ```ts
 * setup: { kind: "pico" },
 * setup: { kind: "supply", volts: 4.5, rails: "bottom" },
 * setup: { kind: "supply", volts: 4.5, rails: "bottom", breadboard: "full" },
 * setup: { kind: "zero" },
 * ```
 */
export type Setup = PicoSetup | SupplySetup | ZeroSetup;

/** A light of one colour, lit from a supply through its resistor: it names no pin (ADR 0032). */
export interface SupplyLed {
  readonly id: string;
  readonly name: Text;
  readonly colour: LedColour;
}

/** A push button that switches a supply's current itself: it names no pin (ADR 0032). */
export interface SupplyButton {
  readonly id: string;
  /** Its name, `BTN1`, which takes no article. */
  readonly name: Text;
  readonly colour: ButtonColour;
}

/**
 * An active buzzer, which sounds its own note while it has current: it names no pin, and goes beside
 * a flasher's light, beeping while that light is lit (ADR 0068).
 */
export interface SupplyBuzzer {
  readonly id: string;
  readonly name: Text;
}
/**
 * What every circuit has, on a Pico or with a supply in its place, written once (ADR 0036): what it
 * is, how it is credited, how to build it, and what its last step tells the reader.
 */
export interface CircuitBase {
  /** The circuit format the file is written in (ADR 0015). */
  readonly format: 2;
  /** What the breadboard starts with: a Pico, a supply in its place, or a Zero beside it (ADR 0037). */
  readonly setup: Setup;
  /** Its name. The languages it has are the circuit's languages (ADR 0010). */
  readonly name: Text;
  /** A sentence saying what it is. */
  readonly description: Text;
  /**
   * Where the drawing and the font come from, and under which licences: the page's footer, and the
   * line along the drawing alone's bottom edge (ADR 0035). The `circuit` skill writes ratsnest's
   * credit here, which its author may reword, or take out to credit the drawing elsewhere, as a
   * tutorial of several drawings would once. Without it, the page has no footer and the drawing alone
   * no credit line. The drawing is CC BY-SA 4.0, and crediting it is its author's to answer for.
   */
  readonly credit?: Text;
  /**
   * How to build it, in order. On a Pico, the Pico goes in first; with a supply, the supply goes in
   * last. The test comes last, without a step.
   */
  readonly steps: readonly Step[];
  /**
   * What the reader does in the last step, and what a working circuit then does: on a Pico, what its
   * script does, said to the person watching the board; with a supply, what to do once it is
   * connected (ADR 0036).
   */
  readonly test: Text;
}

/** A circuit on a Pico: its parts on the Pico's pins, and the script that tests them. */
export interface PicoCircuit extends CircuitBase {
  readonly setup: PicoSetup;
  readonly leds?: readonly Led[];
  readonly buttons?: readonly Button[];
  readonly buzzers?: readonly Buzzer[];
  /** A MicroPython script for Thonny that exercises every part, in each language's own names. */
  readonly script: Text;
  /**
   * The libraries its script imports that MicroPython does not carry (ADR 0062), which the page
   * says to save on the Pico before running it, linking each of their files.
   */
  readonly libraries?: readonly Library[];
}

/**
 * A library a script needs that the Pico does not carry (ADR 0062): its name, the address of its
 * page, and the address of each file the reader saves on the Pico, which is saved under the last part
 * of its address, `lcd_api.py`. None of them is a text: they are the same in every language.
 */
export interface Library {
  /** Its name, as its author writes it: `RPI-PICO-I2C-LCD`. */
  readonly name: string;
  /** Its page, `https://…`. */
  readonly url: string;
  /** Each of its files' raw text, `https://…/lcd_api.py`, one `.py` or `.mpy` file each. */
  readonly files: readonly string[];
}

/**
 * A circuit with no Pico, powered by a supply on one pair of rails (ADR 0032): plain lights, buttons
 * and active buzzers, and nothing to program.
 */
export interface SupplyCircuit extends CircuitBase {
  /** What powers it, in the Pico's place. */
  readonly setup: SupplySetup;
  readonly leds?: readonly SupplyLed[];
  readonly buttons?: readonly SupplyButton[];
  readonly buzzers?: readonly SupplyBuzzer[];
}

/**
 * A circuit on a Raspberry Pi Zero 2 W beside the board (ADR 0071): its parts on the Zero's pins, each
 * light, button and buzzer naming its BCM GPIO, `{ kind: "gpio", gpio: 17 }`, which the jumpers in its
 * steps reach by header pin (ADR 0073), and a Python script that tests them with `gpiozero`, run over
 * SSH (ADR 0074). It holds no analogue part, no part that needs a library, and no ring (ADR 0075).
 */
export interface ZeroCircuit extends CircuitBase {
  readonly setup: ZeroSetup;
  readonly leds?: readonly Led[];
  readonly buttons?: readonly Button[];
  readonly buzzers?: readonly Buzzer[];
  /**
   * A Python 3 script that exercises every part with `gpiozero`, in each language's own names, which
   * the reader saves on the Zero and runs with `python3`, stopping it with Ctrl+C.
   */
  readonly script: Text;
}

/**
 * A circuit: on a Pico, powered by a supply in its place, or on a Zero 2 W beside the board
 * (ADR 0034, ADR 0071). Its `setup` says which (ADR 0037), and every circuit file ends
 * `satisfies Circuit`.
 */
export type Circuit = PicoCircuit | SupplyCircuit | ZeroCircuit;
