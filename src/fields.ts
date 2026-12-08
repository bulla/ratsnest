import { type Board, PICO, pinOfNumber, ZERO, ZERO_PULLED_UP_GPIO } from "./boards";
import { ceramicCode } from "./ceramics";
import {
  BREADBOARD_SIZES,
  BUTTON_COLOURS,
  isOnZero,
  isSupplied,
  LED_COLOURS,
  SUPPLY_RAILS,
  SUPPLY_VOLTS,
  THREE_VOLT_COLOURS,
} from "./circuit";
import { DIODE_NAMES } from "./diodes";
import {
  BAR_GRAPH_SEGMENTS,
  type BreadboardSize,
  DIP_SWITCHES,
  legsOf,
  type Part as Placed,
  parseHole,
  pinOfStrip,
  RESISTOR_ARRAY_RESISTORS,
} from "./drawing/breadboard";
import { fileOf } from "./fonts";
import type { Circuit, Language, Setup, SupplyCircuit, Text } from "./format";
import { LANGUAGES } from "./language";
import { fileNameOf, isAddress, isModuleFile } from "./libraries";
import { pathOf } from "./read";
import { resistorArrayCode } from "./resistor-arrays";
import { TEMPERATURE_SENSOR_NAMES } from "./temperature-sensors";
import { TRANSISTOR_NAMES } from "./transistors";

/**
 * Every field of a circuit's data checked by the engine itself, because a circuits project may never
 * run a type checker (ADR 0016): its format first (ADR 0015), then its setup (ADR 0037), then the
 * shape of every field, then
 * its languages (ADR 0010), then what its words may say (ADR 0006). What the wiring means is the
 * wiring check's (`netlist.ts`), which runs once these pass.
 *
 * A problem names the path of the field it is about, so that it can be pointed at in the file.
 */

/** The circuit format this engine reads, and the only one. */
export const FORMAT = 2;

/** Something wrong with a field, by its path: `steps[2].parts[0].from`. */
export interface FieldProblem {
  readonly path: string;
  readonly message: string;
}

const ROLES = ["ground", "power", "signal"] as const;
const ONE_HALF_ROWS = ["a,d", "b,e", "f,i", "g,j"];

type Record_ = Readonly<Record<string, unknown>>;

const isRecord = (value: unknown): value is Record_ =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const quoted = (values: readonly (string | number)[]): string => {
  const words = values.map((value) => `\`${value}\``);
  return words.length <= 1
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} or ${words[words.length - 1]}`;
};

/**
 * The format a file says it is in, and whether this engine reads it. Asked before anything else: a
 * file of another format is refused whole, with what to do about it (ADR 0015).
 */
export function formatProblem(data: unknown): FieldProblem | undefined {
  const format = isRecord(data) ? data.format : undefined;
  if (format === FORMAT) return undefined;
  if (typeof format !== "number" || !Number.isInteger(format) || format < 1) {
    return {
      path: "format",
      message: `says no format: a circuit file says which it is written in, \`format: ${FORMAT}\` (ADR 0015)`,
    };
  }
  return format > FORMAT
    ? {
        path: "format",
        message: `is written in format ${format}, newer than this ratsnest reads (${FORMAT}): run \`ratsnest update\``,
      }
    : {
        path: "format",
        message: `is written in format ${format}, older than this ratsnest reads (${FORMAT}): run \`ratsnest update\``,
      };
}

/** A checker of one object: its fields by name, each required unless asked otherwise. */
class Fields {
  constructor(
    private readonly object: Record_,
    private readonly path: string,
    private readonly problems: FieldProblem[],
    /**
     * The breadboard a circuit with a supply stands on, whose holes a hole is one of (ADR 0069), or
     * nothing for a circuit with a Pico, which has the half-size one alone.
     */
    private readonly breadboard?: BreadboardSize,
  ) {}

  private at(key: string): string {
    return pathOf(this.path, key);
  }

  problem(key: string, message: string): void {
    this.problems.push({ path: this.at(key), message });
  }

  /** The value of a field, or a problem saying it is missing. */
  required(key: string, what: string): unknown {
    if (!Object.hasOwn(this.object, key)) {
      this.problems.push({ path: this.path, message: `has no \`${key}\`, ${what}` });
      return undefined;
    }
    return this.object[key];
  }

  /** Every field the object has that it may not, but those in `said`, refused already with a reason. */
  only(keys: readonly string[], what: string, said: readonly string[] = []): void {
    for (const key of Object.keys(this.object)) {
      if (!keys.includes(key) && !said.includes(key)) {
        this.problem(key, `is not a field of ${what}: it has ${quoted(keys)}`);
      }
    }
  }

  text(key: string, optional = false): void {
    if (optional && !Object.hasOwn(this.object, key)) return;
    const value = this.required(key, "a text");
    if (value !== undefined) textProblems(value, this.at(key), this.problems);
  }

  string(key: string): string | undefined {
    const value = this.required(key, "a string");
    if (value === undefined) return undefined;
    if (typeof value !== "string" || value.length === 0) {
      this.problem(key, "is not a string with something in it");
      return undefined;
    }
    return value;
  }

  hole(key: string): void {
    const value = this.required(key, "a hole");
    if (value === undefined) return;
    if (typeof value !== "string" || !parseHole(value, this.breadboard ?? "half")) {
      this.problem(
        key,
        this.breadboard === "full"
          ? "is not a hole on a full-size breadboard: holes are named as it prints them, `a45` or `top-43`, from column 1 to 63, and its rails to column 59 (ADR 0069)"
          : this.breadboard === "half" && typeof value === "string" && parseHole(value, "full")
            ? 'is past column 30, where a half-size breadboard ends: a circuit with a supply may stand on a full-size one, by `breadboard: "full"` in its `setup` (ADR 0069)'
            : "is not a hole on a half-size breadboard: holes are named as it prints them, `a21` or `top-19`, and `2:f5` on a second one",
      );
    }
  }

  /** Whether the object has a field, given or not. */
  has(key: string): boolean {
    return Object.hasOwn(this.object, key);
  }

  oneOf(key: string, values: readonly string[]): void {
    const value = this.required(key, "a choice");
    if (value === undefined) return;
    if (typeof value !== "string" || !values.includes(value)) {
      this.problem(key, `is not one of ${quoted(values)}`);
    }
  }

  integer(key: string, from: number): number | undefined {
    const value = this.required(key, "a whole number");
    if (value === undefined) return undefined;
    if (typeof value !== "number" || !Number.isInteger(value) || value < from) {
      this.problem(key, `is not a whole number of ${from} or more`);
      return undefined;
    }
    return value;
  }

  /** The array at a key, each item checked as an object; `optional` lists may be left out. */
  list(key: string, optional: boolean, item: (fields: Fields, index: number) => void): void {
    if (optional && !Object.hasOwn(this.object, key)) return;
    const value = this.required(key, "a list");
    if (value === undefined) return;
    if (!Array.isArray(value)) {
      this.problem(key, "is not a list");
      return;
    }
    value.forEach((each, index) => {
      const path = pathOf(this.at(key), index);
      if (!isRecord(each)) {
        this.problems.push({ path, message: "is not an object" });
        return;
      }
      item(new Fields(each, path, this.problems, this.breadboard), index);
    });
  }
}

/** A text: an object keyed by language, one at least, each a string with something in it. */
function textProblems(value: unknown, path: string, problems: FieldProblem[]): void {
  if (!isRecord(value)) {
    problems.push({
      path,
      message: `is not a text keyed by language, such as \`{ en: "…" }\` (ADR 0010)`,
    });
    return;
  }
  const keys = Object.keys(value);
  if (keys.length === 0) {
    problems.push({ path, message: "is in no language: a text needs one at least (ADR 0010)" });
  }
  for (const key of keys) {
    if (!(LANGUAGES as readonly string[]).includes(key)) {
      problems.push({
        path: pathOf(path, key),
        message: `is not a language ratsnest writes: it writes ${quoted(LANGUAGES)} (ADR 0010)`,
      });
    } else if (typeof value[key] !== "string" || (value[key] as string).trim() === "") {
      problems.push({ path: pathOf(path, key), message: "is not a string with something in it" });
    }
  }
}

function pinProblems(fields: Fields, kind: "gpio" | "rgb", board: Board): void {
  fields.oneOf("kind", [kind]);
  const gpio = fields.integer("gpio", 0);
  if (gpio !== undefined && !board.usableGpio.includes(gpio)) {
    fields.problem(
      "gpio",
      `is ${board.gpioName(gpio)}, which the ${board.name} does not break out`,
    );
  }
  if (kind === "rgb") fields.integer("count", 1);
}

/** The pin at `pin`, of the kind given, on the board the circuit starts from. */
function pinField(
  fields: Fields,
  kind: "gpio" | "rgb",
  path: string,
  problems: FieldProblem[],
  board: Board,
) {
  const pin = fields.required("pin", "a pin");
  if (pin === undefined) return;
  if (!isRecord(pin)) {
    fields.problem("pin", 'is not a pin, such as `{ kind: "gpio", gpio: 15 }`');
    return;
  }
  const pinFields = new Fields(pin, pathOf(path, "pin"), problems);
  pinFields.only(kind === "rgb" ? ["kind", "gpio", "count"] : ["kind", "gpio"], "a pin");
  pinProblems(pinFields, kind, board);
}

/** A whole number of things a part has, from the fewest to the most it can have, or undefined. */
function count(
  fields: Fields,
  key: string,
  what: string,
  [fewest, most]: readonly [number, number],
): number | undefined {
  const value = fields.required(key, what);
  if (value === undefined) return undefined;
  if (typeof value !== "number" || !Number.isInteger(value) || value < fewest || value > most) {
    fields.problem(key, `is not a whole number from ${fewest} to ${most}`);
    return undefined;
  }
  return value;
}

const PART_FIELDS: Readonly<Record<string, readonly string[]>> = {
  wire: ["kind", "from", "to", "role", "arch"],
  resistor: ["kind", "ohms", "from", "to"],
  led: ["kind", "led", "anode", "cathode"],
  button: ["kind", "button", "columns", "rows", "board"],
  buzzer: ["kind", "buzzer", "plus", "minus"],
  rgbLed: ["kind", "led", "power", "dataOut", "ground", "dataIn"],
  ring: ["kind", "led", "dataIn", "power", "ground", "dataOut"],
  electrolytic: ["kind", "microfarads", "plus", "minus"],
  transistor: ["kind", "model", "emitter", "base", "collector"],
  diode: ["kind", "model", "anode", "cathode"],
  ceramic: ["kind", "nanofarads", "from", "to"],
  slideSwitch: ["kind", "left", "middle", "right"],
  slidePotentiometer: ["kind", "ohms", "wiper", "end", "otherEnd"],
  dipSwitch: ["kind", "switches", "column", "board"],
  barGraph: ["kind", "segments", "colour", "column", "board"],
  resistorArray: ["kind", "ohms", "resistors", "common"],
  pir: ["kind", "name", "power", "output", "ground"],
  lcd: ["kind", "name", "power", "ground", "data", "clock"],
  temperatureSensor: ["kind", "model", "power", "data", "ground", "clock"],
  lightDependentResistor: ["kind", "from", "to"],
  phototransistor: ["kind", "collector", "emitter"],
  jumper: ["kind", "pin", "to"],
};

/**
 * The parts a circuit with a supply may hold: no RGB LED or ring, which need a Pico to drive them. Its
 * buzzer is an active one, which needs nothing to play it (ADR 0068).
 */
const SUPPLY_PARTS = [
  "wire",
  "resistor",
  "led",
  "button",
  "buzzer",
  "electrolytic",
  "transistor",
  "diode",
  "slideSwitch",
];

/**
 * The parts a circuit on a Zero may not hold (ADR 0075), and why: the Zero has no analogue input,
 * and a circuit on it cannot name a library yet (ADR 0074).
 */
const NOT_ON_ZERO: Readonly<Record<string, string>> = {
  slidePotentiometer: "is read on an analogue pin, and the Zero 2 W has none",
  lightDependentResistor: "is read on an analogue pin, and the Zero 2 W has none",
  phototransistor: "is read on an analogue pin, and the Zero 2 W has none",
  lcd: "needs a library, which a circuit on a Zero cannot name yet (ADR 0074)",
  temperatureSensor: "needs a library, which a circuit on a Zero cannot name yet (ADR 0074)",
  ring: "needs its own library, which a circuit on a Zero cannot name yet (ADR 0074)",
};

function partProblems(part: Record_, fields: Fields, ids: Ids, setup: Setup["kind"]): void {
  const kind = part.kind;
  const supplied = setup === "supply";
  if (typeof kind !== "string" || !Object.hasOwn(PART_FIELDS, kind)) {
    fields.problem("kind", `is not a part ratsnest knows: ${quoted(Object.keys(PART_FIELDS))}`);
    return;
  }
  if (kind === "jumper" && setup !== "zero") {
    fields.problem(
      "kind",
      "is `jumper`, from a Zero's header pin to a hole, which only a circuit on a Zero has: join two holes with a `wire` (ADR 0073)",
    );
    return;
  }
  const notOnZero = NOT_ON_ZERO[kind];
  if (setup === "zero" && notOnZero) {
    fields.problem(
      "kind",
      `is \`${kind}\`, which ${notOnZero}: a circuit on a Zero holds every other part (ADR 0075)`,
    );
    return;
  }
  if (supplied && !SUPPLY_PARTS.includes(kind)) {
    fields.problem(
      "kind",
      `is \`${kind}\`, which needs a Pico to drive it: a circuit with a supply holds ${quoted(SUPPLY_PARTS)} (ADR 0032)`,
    );
    return;
  }
  fields.only(PART_FIELDS[kind] ?? [], `a ${kind}`);
  const reference = (key: string, known: ReadonlySet<string>, what: string) => {
    const id = fields.string(key);
    if (id !== undefined && !known.has(id)) {
      fields.problem(key, `is \`${id}\`, which is not the id of any of the circuit's ${what}`);
    }
  };
  switch (kind) {
    case "wire":
      fields.hole("from");
      fields.hole("to");
      fields.oneOf("role", ROLES);
      if (Object.hasOwn(part, "arch") && part.arch !== true) {
        fields.problem("arch", "is `true` when it is there: leave it out for a flat jumper");
      }
      return;
    case "resistor": {
      const ohms = fields.required("ohms", "a value in ohms");
      if (
        ohms !== undefined &&
        (typeof ohms !== "number" || !(ohms > 0) || !Number.isFinite(ohms))
      ) {
        fields.problem("ohms", "is not a value in ohms above 0");
      }
      fields.hole("from");
      fields.hole("to");
      return;
    }
    case "led":
      reference("led", ids.plainLeds, "plain lights");
      fields.hole("anode");
      fields.hole("cathode");
      return;
    case "button": {
      reference("button", ids.buttons, "buttons");
      const columns = fields.required("columns", "two columns");
      if (
        columns !== undefined &&
        !(
          Array.isArray(columns) &&
          columns.length === 2 &&
          columns.every((column) => Number.isInteger(column) && column >= 1 && column <= 30)
        )
      ) {
        fields.problem("columns", "is not two columns, each from 1 to 30");
      }
      if (Object.hasOwn(part, "rows")) {
        const rows = part.rows;
        if (!Array.isArray(rows) || !ONE_HALF_ROWS.includes(rows.join(","))) {
          fields.problem(
            "rows",
            `is not the rows of one half of the board: ${quoted(
              ONE_HALF_ROWS.map(
                (pair) =>
                  `[${pair
                    .split(",")
                    .map((row) => `"${row}"`)
                    .join(", ")}]`,
              ),
            )}, or left out for across the channel`,
          );
        }
      }
      if (Object.hasOwn(part, "board") && part.board !== 2) {
        fields.problem("board", "is not 2, the second breadboard, or left out for the first");
      }
      return;
    }
    case "buzzer":
      reference("buzzer", ids.buzzers, "buzzers");
      fields.hole("plus");
      fields.hole("minus");
      return;
    case "electrolytic": {
      const microfarads = fields.required("microfarads", "a value in microfarads");
      if (
        microfarads !== undefined &&
        (typeof microfarads !== "number" || !(microfarads > 0) || !Number.isFinite(microfarads))
      ) {
        fields.problem("microfarads", "is not a value in microfarads above 0, such as `470`");
      }
      fields.hole("plus");
      fields.hole("minus");
      return;
    }
    case "transistor":
      fields.oneOf("model", TRANSISTOR_NAMES);
      for (const leg of ["emitter", "base", "collector"]) fields.hole(leg);
      return;
    case "diode":
      fields.oneOf("model", DIODE_NAMES);
      fields.hole("anode");
      fields.hole("cathode");
      return;
    case "ceramic": {
      const nanofarads = fields.required("nanofarads", "a value in nanofarads");
      if (
        nanofarads !== undefined &&
        (typeof nanofarads !== "number" || !ceramicCode(nanofarads))
      ) {
        fields.problem(
          "nanofarads",
          "is not a value in nanofarads a ceramic capacitor's code can print: two figures at most, and 0.01 or more, such as `100` or `4.7`",
        );
      }
      fields.hole("from");
      fields.hole("to");
      return;
    }
    case "slideSwitch":
      for (const leg of ["left", "middle", "right"]) fields.hole(leg);
      return;
    case "pir":
      // Every part outside the board has a name of its own (ADR 0057).
      fields.text("name");
      for (const leg of ["power", "output", "ground"]) fields.hole(leg);
      return;
    case "lcd":
      fields.text("name");
      for (const leg of ["power", "ground", "data", "clock"]) fields.hole(leg);
      return;
    case "temperatureSensor":
      fields.oneOf("model", TEMPERATURE_SENSOR_NAMES);
      for (const leg of ["power", "data", "ground", "clock"]) fields.hole(leg);
      return;
    case "lightDependentResistor":
      fields.hole("from");
      fields.hole("to");
      return;
    case "phototransistor":
      fields.hole("collector");
      fields.hole("emitter");
      return;
    case "jumper": {
      // A header pin by its number, 1 to 40, and never GPIO 0 or 1, which are a HAT's (ADR 0073).
      const pin = count(fields, "pin", "the number of the Zero's header pin it is on", [1, 40]);
      const header = pin === undefined ? undefined : pinOfNumber(ZERO, pin);
      if (header?.gpio !== undefined && !ZERO.usableGpio.includes(header.gpio)) {
        fields.problem(
          "pin",
          `is pin ${pin}, ${header.label}, which is kept for a HAT's memory: take another pin (ADR 0073)`,
        );
      }
      fields.hole("to");
      return;
    }
    case "slidePotentiometer": {
      const ohms = fields.required("ohms", "a value in ohms");
      if (
        ohms !== undefined &&
        (typeof ohms !== "number" || !(ohms > 0) || !Number.isFinite(ohms))
      ) {
        fields.problem("ohms", "is not a value in ohms above 0");
      }
      for (const leg of ["wiper", "end", "otherEnd"]) fields.hole(leg);
      return;
    }
    case "dipSwitch": {
      const [fewest, most] = DIP_SWITCHES;
      const switches = fields.required("switches", "how many switches");
      if (
        switches !== undefined &&
        (typeof switches !== "number" ||
          !Number.isInteger(switches) ||
          switches < fewest ||
          switches > most)
      ) {
        fields.problem("switches", `is not a whole number from ${fewest} to ${most}`);
      }
      const column = fields.required("column", "its first column");
      const count = typeof switches === "number" ? switches : 1;
      if (
        column !== undefined &&
        (typeof column !== "number" ||
          !Number.isInteger(column) ||
          column < 1 ||
          column + count - 1 > 30)
      ) {
        fields.problem("column", "is not a column from which every switch has one, from 1 to 30");
      }
      if (Object.hasOwn(part, "board") && part.board !== 2) {
        fields.problem("board", "is not 2, the second breadboard, or left out for the first");
      }
      return;
    }
    case "barGraph": {
      const segments = count(fields, "segments", "how many segments", BAR_GRAPH_SEGMENTS);
      fields.oneOf("colour", LED_COLOURS);
      const column = fields.required("column", "its first column");
      if (
        column !== undefined &&
        (typeof column !== "number" ||
          !Number.isInteger(column) ||
          column < 1 ||
          column + (segments ?? 1) - 1 > 30)
      ) {
        fields.problem("column", "is not a column from which every segment has one, from 1 to 30");
      }
      if (Object.hasOwn(part, "board") && part.board !== 2) {
        fields.problem("board", "is not 2, the second breadboard, or left out for the first");
      }
      return;
    }
    case "resistorArray": {
      const ohms = fields.required("ohms", "a value in ohms");
      if (ohms !== undefined && (typeof ohms !== "number" || !resistorArrayCode(ohms))) {
        fields.problem(
          "ohms",
          "is not a value in ohms a resistor array's code can print: two figures and the zeros after them, 10 or more, such as `330` or `1000`",
        );
      }
      const resistors = count(fields, "resistors", "how many resistors", RESISTOR_ARRAY_RESISTORS);
      fields.hole("common");
      const common = typeof part.common === "string" ? parseHole(part.common) : undefined;
      if (common && (common.kind !== "main" || common.column + (resistors ?? 1) > 30)) {
        fields.problem(
          "common",
          "is not a hole in a row with a hole for every resistor's leg to its right, in columns up to 30",
        );
      }
      return;
    }
    case "rgbLed":
    case "ring":
      reference("led", ids.rgbLeds, "RGB lights");
      for (const leg of ["power", "dataOut", "ground", "dataIn"]) fields.hole(leg);
      return;
  }
}

/** The ids a circuit declares, by what they are, for the parts to refer to. */
interface Ids {
  readonly plainLeds: Set<string>;
  readonly rgbLeds: Set<string>;
  readonly buttons: Set<string>;
  readonly buzzers: Set<string>;
}

/**
 * Every problem with the shape of a circuit's data, its format already the current one. No problems
 * means the data is a `Circuit`.
 */
export function shapeProblems(data: unknown): FieldProblem[] {
  const problems: FieldProblem[] = [];
  if (!isRecord(data)) return [{ path: "", message: "is not an object" }];
  // What the board is set up with decides what every other field may be (ADR 0037), so a circuit
  // whose setup says nothing this engine knows is checked no further.
  const kind = setupKind(data, problems);
  if (kind === undefined) return problems;
  // A circuit with a supply has no Pico (ADR 0032), and none of what a Pico drives or runs. It may
  // stand on a full-size breadboard, whose holes its parts' are then (ADR 0069).
  const supplied = kind === "supply";
  // A circuit on a Zero runs a script on Linux, and names no library yet (ADR 0074).
  const zero = kind === "zero";
  // A board this engine does not know is refused on its own, and its holes held to the larger one,
  // so that one mistake says one thing.
  const said = (data.setup as Record_).breadboard;
  const breadboard: BreadboardSize | undefined = supplied
    ? said !== undefined && said !== "half"
      ? "full"
      : "half"
    : undefined;
  const circuit = new Fields(data, "", problems, breadboard);
  const setup = new Fields(data.setup as Record_, "setup", problems);
  if (supplied) {
    const needsPico: Readonly<Record<string, string>> = {
      script: "it has no Pico to run a script, and its `test` says what to do instead",
      libraries: "it has no script to need a library",
    };
    for (const [key, why] of Object.entries(needsPico)) {
      if (Object.hasOwn(data, key)) {
        circuit.problem(key, `is not a field of a circuit with a supply: ${why} (ADR 0032)`);
      }
    }
    circuit.only(
      [
        "format",
        "setup",
        "name",
        "description",
        "credit",
        "leds",
        "buttons",
        "buzzers",
        "steps",
        "test",
      ].concat(Object.keys(needsPico)),
      "a circuit with a supply",
    );
    supplyProblems(setup);
  } else {
    if (zero && Object.hasOwn(data, "libraries")) {
      circuit.problem(
        "libraries",
        "is not a field of a circuit on a Zero: its script runs on Raspberry Pi OS, which gets a library another way, and none is needed yet (ADR 0074)",
      );
    }
    circuit.only(
      [
        "format",
        "setup",
        "name",
        "description",
        "credit",
        "leds",
        "buttons",
        "buzzers",
        "steps",
        "script",
        "libraries",
        "test",
      ],
      "a circuit",
    );
    if (setup.has("breadboard")) {
      setup.problem(
        "breadboard",
        zero
          ? "is a supply's alone: a circuit on a Zero stands on a half-size breadboard, the Zero below it (ADR 0072)"
          : "is a supply's alone: a circuit with a Pico stands on a half-size breadboard, the Pico across its middle (ADR 0069)",
      );
    }
    setup.only(["kind"], zero ? "a Zero's setup" : "a Pico's setup", ["breadboard"]);
  }
  circuit.text("name");
  circuit.text("description");
  circuit.text("credit", true);

  const ids: Ids = {
    plainLeds: new Set(),
    rgbLeds: new Set(),
    buttons: new Set(),
    buzzers: new Set(),
  };
  const seen = new Map<string, string>();
  const declare = (fields: Fields, path: string, into: Set<string>) => {
    const id = fields.string("id");
    if (id === undefined) return;
    const before = seen.get(id);
    if (before) fields.problem("id", `is \`${id}\`, which ${before} is already`);
    else seen.set(id, path);
    into.add(id);
  };
  /**
   * A light's, a button's or a buzzer's pin, which a circuit with a supply has none of (ADR 0032,
   * ADR 0068).
   */
  const pinless = (
    fields: Fields,
    item: Record_,
    what: string,
    keys = ["id", "name", "colour"],
  ) => {
    if (Object.hasOwn(item, "pin")) {
      fields.problem(
        "pin",
        `is a pin, which ${what} in a circuit with a supply has none of: the supply powers it, so leave it out (ADR 0032)`,
      );
    }
    fields.only([...keys, "pin"], what);
  };

  // The board the circuit starts from, whose pins its parts are on: none, with a supply (ADR 0075).
  const board: Board | undefined = supplied ? undefined : zero ? ZERO : PICO;
  circuit.list("leds", true, (fields, index) => {
    const path = pathOf("leds", index);
    const led = (data.leds as Record_[])[index] as Record_;
    const rgb = led.colour === "rgb";
    if (!board) {
      pinless(fields, led, "a light");
      declare(fields, path, ids.plainLeds);
      fields.text("name");
      if (rgb) {
        fields.problem(
          "colour",
          "is `rgb`, an addressable LED, which needs a Pico to drive it: a circuit with a supply has plain lights (ADR 0032)",
        );
      } else fields.oneOf("colour", LED_COLOURS);
      return;
    }
    fields.only(["id", "name", "pin", "colour"], "a light");
    declare(fields, path, rgb ? ids.rgbLeds : ids.plainLeds);
    fields.text("name");
    fields.oneOf("colour", [...LED_COLOURS, "rgb"]);
    pinField(fields, rgb ? "rgb" : "gpio", path, problems, board);
  });
  circuit.list("buttons", true, (fields, index) => {
    const path = pathOf("buttons", index);
    if (supplied) {
      pinless(fields, (data.buttons as Record_[])[index] as Record_, "a button");
    } else {
      fields.only(["id", "name", "pin", "colour"], "a button");
    }
    declare(fields, path, ids.buttons);
    fields.text("name");
    fields.oneOf("colour", BUTTON_COLOURS);
    if (board) pinField(fields, "gpio", path, problems, board);
    // A button pressed to 3V3 on a pin the Zero pulls up would read pressed for good (ADR 0073).
    const gpio = ((data.buttons as Record_[])[index]?.pin as Record_ | undefined)?.gpio;
    if (zero && typeof gpio === "number" && ZERO_PULLED_UP_GPIO.includes(gpio)) {
      problems.push({
        path: pathOf(pathOf(path, "pin"), "gpio"),
        message: `is ${ZERO.gpioName(gpio)}, which the Zero 2 W pulls up to 3V3 through 1.8 kΩ, for I2C: a button pressed to 3V3 there would read pressed for good, so take another GPIO (ADR 0073)`,
      });
    }
  });
  circuit.list("buzzers", true, (fields, index) => {
    const path = pathOf("buzzers", index);
    if (supplied) {
      // An active buzzer, which the supply powers through a flasher's transistor (ADR 0068).
      pinless(fields, (data.buzzers as Record_[])[index] as Record_, "a buzzer", ["id", "name"]);
    } else {
      fields.only(["id", "name", "pin"], "a buzzer");
    }
    declare(fields, path, ids.buzzers);
    fields.text("name");
    if (board) pinField(fields, "gpio", path, problems, board);
  });

  circuit.list("steps", false, (fields, index) => {
    fields.only(["title", "note", "parts"], "a step");
    fields.text("title");
    fields.text("note", true);
    const step = (data.steps as Record_[])[index] as Record_;
    fields.list("parts", false, (partFields, partIndex) => {
      partProblems((step.parts as Record_[])[partIndex] as Record_, partFields, ids, kind);
    });
  });
  if (Array.isArray(data.steps) && data.steps.length === 0) {
    circuit.problem("steps", "is empty: a circuit has a step at least");
  }

  if (!supplied) circuit.text("script");
  if (!supplied && !zero) librariesProblems(data, circuit);
  circuit.text("test");
  return problems;
}

/**
 * The libraries a circuit's script needs (ADR 0062): each a name, the address of its page and of each
 * of its files, every address `https://`, every file a MicroPython module, and no two files with one
 * name, since each is saved on the Pico under its own.
 */
function librariesProblems(data: Record_, circuit: Fields): void {
  const saved = new Map<string, string>();
  circuit.list("libraries", true, (fields, index) => {
    const path = pathOf("libraries", index);
    fields.only(["name", "url", "files"], "a library");
    fields.string("name");
    const url = fields.string("url");
    if (url !== undefined && !isAddress(url)) {
      fields.problem("url", "is not an address starting `https://`, where the library's page is");
    }
    const files = fields.required("files", "a list of its files' addresses");
    if (files === undefined) return;
    if (!Array.isArray(files) || files.length === 0) {
      fields.problem("files", "is not a list with an address in it, one for each of its files");
      return;
    }
    files.forEach((file, fileIndex) => {
      const at = pathOf(pathOf(path, "files"), fileIndex);
      if (typeof file !== "string" || !isAddress(file)) {
        fields.problem(
          pathOf("files", fileIndex),
          "is not an address starting `https://`, where the file's text is",
        );
        return;
      }
      const name = fileNameOf(file);
      if (!isModuleFile(name)) {
        fields.problem(
          pathOf("files", fileIndex),
          `ends in \`${name}\`, which is not a MicroPython file: the reader saves it under the last part of its address, \`lcd_api.py\``,
        );
        return;
      }
      const before = saved.get(name);
      if (before) {
        fields.problem(
          pathOf("files", fileIndex),
          `is saved as \`${name}\`, as ${before} is: two files with one name cannot both be on the Pico`,
        );
      } else saved.set(name, at);
    });
  });
  if (Array.isArray(data.libraries) && data.libraries.length === 0) {
    circuit.problem("libraries", "is empty: leave it out when the script needs none");
  }
}

/** What a board can be set up with (ADR 0037), each a `kind` of the format's `Setup`. */
const SETUPS = ["pico", "supply", "zero"] as const satisfies readonly Setup["kind"][];

const SETUP_EXAMPLES =
  '`{ kind: "pico" }`, `{ kind: "supply", volts: 4.5, rails: "bottom" }` or `{ kind: "zero" }`';

/**
 * What a circuit's board is set up with (ADR 0037), or nothing, and a problem saying what to write:
 * asked before any other field, since it decides what every other field may be.
 */
function setupKind(data: Record_, problems: FieldProblem[]): Setup["kind"] | undefined {
  if (!Object.hasOwn(data, "setup")) {
    problems.push({
      path: "",
      message: `has no \`setup\`, what its breadboard is set up with: ${SETUP_EXAMPLES} (ADR 0037)`,
    });
    return undefined;
  }
  const setup = data.setup;
  if (!isRecord(setup)) {
    problems.push({
      path: "setup",
      message: `is not a setup, such as ${SETUP_EXAMPLES} (ADR 0037)`,
    });
    return undefined;
  }
  const kind = setup.kind;
  if ((SETUPS as readonly unknown[]).includes(kind)) return kind as Setup["kind"];
  problems.push(
    Object.hasOwn(setup, "kind")
      ? {
          path: pathOf("setup", "kind"),
          message: `is not ${quoted(SETUPS)}: a Pico 2 W across the middle of the board, a supply in its place, or a Raspberry Pi Zero 2 W below it (ADR 0037, ADR 0071)`,
        }
      : {
          path: "setup",
          message: `has no \`kind\`, which names what the breadboard is set up with: ${quoted(SETUPS)} (ADR 0037)`,
        },
  );
  return undefined;
}

/**
 * A supply's setup: its kind, a voltage it can give, and the rails its leads go in (ADR 0032,
 * ADR 0037).
 */
function supplyProblems(fields: Fields): void {
  fields.only(["kind", "volts", "rails", "breadboard"], "a supply's setup");
  const volts = fields.required("volts", "the voltage it gives");
  if (volts !== undefined && !(SUPPLY_VOLTS as readonly unknown[]).includes(volts)) {
    fields.problem(
      "volts",
      `is not ${quoted(SUPPLY_VOLTS)}: 3 or 4.5 from AA batteries, 3.7 from a Li-Po cell, or 5 from a USB charger (ADR 0032)`,
    );
  }
  fields.oneOf("rails", SUPPLY_RAILS);
  if (fields.has("breadboard")) fields.oneOf("breadboard", BREADBOARD_SIZES);
}

/**
 * The lights a supply cannot light (ADR 0033): on the 3 V supply, those that need about 3 V
 * themselves, which no resistor leaves enough for.
 */
export function supplyLightProblems(circuit: SupplyCircuit): FieldProblem[] {
  if (circuit.setup.volts !== 3) return [];
  return (circuit.leds ?? []).flatMap((led, index) =>
    (THREE_VOLT_COLOURS as readonly string[]).includes(led.colour)
      ? [
          {
            path: pathOf(pathOf("leds", index), "colour"),
            message: `is \`${led.colour}\`, a light that needs about 3 V itself, which the 3 V supply cannot light through a resistor: take \`volts: 4.5\`, or a red, amber, orange or yellow light (ADR 0033)`,
          },
        ]
      : [],
  );
}

/** Every text a circuit has, by its path. */
export function textsOf(circuit: Circuit): [string, Text][] {
  const names = (list: string, parts: readonly { readonly name: Text }[] = []) =>
    parts.map((part, index): [string, Text] => [pathOf(pathOf(list, index), "name"), part.name]);
  return [
    ["name", circuit.name],
    ["description", circuit.description],
    ...(circuit.credit ? [["credit", circuit.credit] as [string, Text]] : []),
    ...names("leds", circuit.leds),
    ...names("buttons", circuit.buttons),
    ...names("buzzers", circuit.buzzers),
    ...circuit.steps.flatMap((step, index): [string, Text][] => [
      [pathOf(pathOf("steps", index), "title"), step.title],
      ...(step.note ? [[pathOf(pathOf("steps", index), "note"), step.note] as [string, Text]] : []),
      // The name of each part outside the board, which it carries itself (ADR 0057).
      ...step.parts.flatMap((part, partIndex): [string, Text][] =>
        part.kind === "pir" || part.kind === "lcd"
          ? [
              [
                pathOf(pathOf(pathOf(pathOf("steps", index), "parts"), partIndex), "name"),
                part.name,
              ],
            ]
          : [],
      ),
    ]),
    ...(isSupplied(circuit) ? [] : [["script", circuit.script] as [string, Text]]),
    ["test", circuit.test],
  ];
}

/** A circuit's languages: the languages of its name (ADR 0010), in the engine's order. */
export const languagesOf = (circuit: Circuit): Language[] =>
  LANGUAGES.filter((language) => circuit.name[language] !== undefined);

/** Every text not in exactly the circuit's languages (ADR 0010). */
export function languageProblems(circuit: Circuit): FieldProblem[] {
  const languages = languagesOf(circuit);
  const problems: FieldProblem[] = [];
  for (const [path, text] of textsOf(circuit)) {
    for (const language of languages) {
      if (text[language] === undefined) {
        problems.push({ path, message: `has no \`${language}\`, which the circuit's name has` });
      }
    }
    for (const language of LANGUAGES) {
      if (text[language] !== undefined && !languages.includes(language)) {
        problems.push({
          path: pathOf(path, language),
          message: `is in a language the circuit's name is not: a circuit's languages are its name's`,
        });
      }
    }
  }
  return problems;
}

/**
 * The Cyrillic letters Unicode's list of confusables pairs with a Latin one, folded to it before a hole
 * or a pin is looked for (ADR 0011): in Russian, `а21` with a Cyrillic `а` is a whole Cyrillic word,
 * and reads as the hole `a21`.
 */
const LOOK_ALIKES: Readonly<Record<string, string>> = {
  а: "a",
  в: "b",
  с: "c",
  ԁ: "d",
  е: "e",
  һ: "h",
  і: "i",
  ј: "j",
  к: "k",
  м: "m",
  н: "h",
  о: "o",
  р: "p",
  т: "t",
  у: "y",
  х: "x",
  ԍ: "g",
  А: "A",
  В: "B",
  С: "C",
  Е: "E",
  Ԍ: "G",
  Н: "H",
  І: "I",
  Ј: "J",
  К: "K",
  М: "M",
  О: "O",
  Р: "P",
  Т: "T",
  Х: "X",
  У: "Y",
};

/** A text with every Cyrillic look-alike folded to its Latin letter. */
export const folded = (text: string): string =>
  [...text].map((character) => LOOK_ALIKES[character] ?? character).join("");

/** A hole's name as a word: `a21`, `top-19`, `2:f5`. */
const HOLE_NAME =
  /(?<![\p{L}\p{N}])(?:2:)?(?:[a-j]\d{1,2}|(?:top|bottom)[+-]\d{1,2})(?![\p{L}\p{N}])/u;

/**
 * What a step's words may not say (ADR 0006): a hole, which the engine names from the parts so that
 * a page never names one the drawing does not show, or a GPIO no part of the circuit is on.
 */
export function wordProblems(circuit: Circuit): FieldProblem[] {
  // A circuit with a supply has no pin, so every GPIO its words name is one no part is on. On a Pico,
  // a part is on the pins its components name, and on those its layout wires it to, which a part with
  // no name of its own, a ceramic capacitor's resistor, has only so (ADR 0051).
  const zero = isOnZero(circuit);
  const board = zero ? ZERO : PICO;
  const used = new Set(
    isSupplied(circuit)
      ? []
      : [
          ...(circuit.leds ?? []).map((led) => led.pin.gpio),
          ...(circuit.buttons ?? []).map((button) => button.pin.gpio),
          ...(circuit.buzzers ?? []).map((buzzer) => buzzer.pin.gpio),
          ...circuit.steps.flatMap((step) =>
            step.parts.flatMap((part) =>
              // On a Zero, a part reaches a pin by its jumper (ADR 0073), and no pin is in the board.
              zero
                ? part.kind === "jumper"
                  ? (pinOfNumber(ZERO, part.pin)?.gpio ?? [])
                  : []
                : legsOf(part as Placed).flatMap((hole) => {
                    const pin = pinOfStrip(hole);
                    return (pin === undefined ? undefined : pinOfNumber(PICO, pin))?.gpio ?? [];
                  }),
            ),
          ),
        ],
  );
  const problems: FieldProblem[] = [];
  circuit.steps.forEach((step, index) => {
    for (const [key, text] of [
      ["title", step.title],
      ["note", step.note],
    ] as const) {
      for (const [language, words] of Object.entries(text ?? {})) {
        const path = pathOf(pathOf(pathOf("steps", index), key), language);
        const hole = HOLE_NAME.exec(folded(words ?? ""));
        if (hole) {
          problems.push({
            path,
            message: `names a hole, \`${hole[0]}\`: the engine names holes from the parts, so a step's words never do (ADR 0006)`,
          });
        }
        // A GPIO as its board names it, `GP15` on a Pico and `GPIO17` on a Zero.
        const named = zero ? /\bGPIO(\d+)\b/g : /\bGP(\d+)\b/g;
        for (const [, gpio] of folded(words ?? "").matchAll(named)) {
          if (!used.has(Number(gpio))) {
            problems.push({
              path,
              message: `names ${board.gpioName(Number(gpio))}, which no part of the circuit is on`,
            });
          }
        }
      }
    }
  });
  return problems;
}

/**
 * A number followed by a unit, which a circuit's own words never write: the engine writes every value,
 * in the page's language (ADR 0011). `3V3`, a pin's name, has no space and a digit after, and passes.
 */
const VALUE =
  /(?<![\p{L}\d])\d+(?:[.,]\d+)?\s?(?:k?Ω|к?Ом|[mм]?[AА]|[VВ]|[µμnp]F|мкФ|нФ|пФ|mm|мм|cm|см|kHz|Hz|кГц|Гц|ms|мс)(?![\p{L}\d])/u;

/** What each language's typography asks of the punctuation in a text (ADR 0011). */
function typographyProblems(language: string, words: string): string[] {
  const problems: string[] = [];
  const punctuation = /[:;?!]/g;
  for (const match of words.matchAll(punctuation)) {
    const at = match.index ?? 0;
    const before = words[at - 1] ?? "";
    const after = words[at + 1] ?? "";
    // A colon between two digits, as in a time, is not punctuation after a word.
    if (/\d/.test(before) && /\d/.test(after)) continue;
    if (language === "fr" && before !== "\u202F") {
      problems.push(
        `puts no narrow no-break space (U+202F) before \`${match[0]}\`, as French does`,
      );
    }
    if (language !== "fr" && /\s/.test(before)) {
      problems.push(
        `puts a space before \`${match[0]}\`, which ${language === "ru" ? "Russian" : "English"} does not`,
      );
    }
  }
  if (language === "fr") {
    if (/«(?!\u202F)/.test(words) || /(?<!\u202F)»/.test(words)) {
      problems.push("puts no narrow no-break space (U+202F) inside `« »`, as French does");
    }
  }
  if ((language === "fr" || language === "ru") && words.includes('"')) {
    problems.push("writes straight quotes, where it writes `« »`");
  }
  return [...new Set(problems)];
}

/**
 * Every rule ADR 0011 holds a circuit's words to that a test can check: NFC, one script to a word, no
 * value written out, and each language's typography. The script is code, and only NFC applies to it.
 */
export function writingProblems(circuit: Circuit): FieldProblem[] {
  const problems: FieldProblem[] = [];
  for (const [path, text] of textsOf(circuit)) {
    for (const [language, words] of Object.entries(text)) {
      if (words === undefined) continue;
      const at = pathOf(path, language);
      if (words.normalize("NFC") !== words) {
        problems.push({
          path: at,
          message:
            "is not written in Unicode's NFC form: write each letter composed, and the ohm sign as Ω (U+03A9) (ADR 0011)",
        });
      }
      if (path === "script") continue;
      const said = (message: string) =>
        problems.push({ path: at, message: `${message} (ADR 0011)` });
      if (language === "ru") {
        const mixed = words.match(
          /\p{L}*(?:\p{Script=Latin}\p{L}*\p{Script=Cyrillic}|\p{Script=Cyrillic}\p{L}*\p{Script=Latin})\p{L}*/u,
        );
        if (mixed) said(`mixes Latin and Cyrillic letters in one word, \`${mixed[0]}\``);
      } else {
        const cyrillic = words.match(/\p{Script=Cyrillic}/u);
        if (cyrillic)
          said(
            `has a Cyrillic letter, \`${cyrillic[0]}\`, in ${language === "fr" ? "French" : "English"}`,
          );
      }
      // A pin's name is a name, though it looks like a value: the Zero's 5V (ADR 0073).
      const value = VALUE.exec(isOnZero(circuit) ? words.replace(/\b5V\b/g, "") : words);
      if (value)
        said(
          `writes a value, \`${value[0]}\`: the engine writes every value, in the page's language`,
        );
      for (const message of typographyProblems(language, words)) said(message);
    }
  }
  return problems;
}

/** A character as a person can find it: itself, and its code point. */
const named = (character: string): string =>
  `\`${character}\` (U+${(character.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")})`;

/**
 * Every character a circuit's words hold that Nunito's files lack (ADR 0012), which the page would
 * draw in another font, at another width. The script is left out: it is code, in the device's own
 * monospace. The narrow no-break space is let through, since the engine writes it as Nunito's thin
 * space.
 */
export function characterProblems(circuit: Circuit): FieldProblem[] {
  const problems: FieldProblem[] = [];
  for (const [path, text] of textsOf(circuit)) {
    if (path === "script") continue;
    for (const [language, words] of Object.entries(text)) {
      const lacking = [...new Set(words ?? "")].filter(
        (character) => character !== "\u202F" && character !== "\n" && !fileOf(character),
      );
      if (lacking.length > 0) {
        problems.push({
          path: pathOf(path, language),
          message: `has ${lacking.map(named).join(", ")}, which the page's font, Nunito, lacks: write it another way (ADR 0012)`,
        });
      }
    }
  }
  return problems;
}

/**
 * Every problem with a circuit's data but its wiring, in the order a person would fix them: its
 * format alone if that is not this engine's, then its shape, then its languages and words.
 */
export function fieldProblems(data: unknown): FieldProblem[] {
  const format = formatProblem(data);
  if (format) return [format];
  const shape = shapeProblems(data);
  if (shape.length > 0) return shape;
  const circuit = data as Circuit;
  return [
    ...(isSupplied(circuit) ? supplyLightProblems(circuit) : []),
    ...languageProblems(circuit),
    ...wordProblems(circuit),
    ...writingProblems(circuit),
    ...characterProblems(circuit),
  ];
}
