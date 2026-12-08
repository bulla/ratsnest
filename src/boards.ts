import type { ShownCircuit } from "./circuit";
import { HEADER_PINS, type HeaderPin } from "./drawing/geometry";
import { USABLE_GPIO } from "./pins";

/**
 * A board a circuit starts from, as the checks and the page know it (ADR 0071, ADR 0075): its header,
 * the power it gives, and the GPIO a part can go on. Every rule in the wiring check asks the board
 * for these rather than naming one board's, so that the rule serves each board the circuit may start
 * from. Where the board lies and how it is drawn are the drawing's.
 */
export interface Board {
  /** Which board it is, as a circuit's `setup` names it (ADR 0037). */
  readonly kind: "pico" | "zero";
  /** What the checks call it: `Pico 2 W`. */
  readonly name: string;
  /** Its header, pin 1 to 40, each pin by its number, its name and what it is. */
  readonly header: readonly BoardPin[];
  /** The 3.3 V a button presses against and a part is powered from: `3V3(OUT)` on a Pico. */
  readonly power: string;
  /** The 5 V straight from its USB, which only a part that takes it may have: `VBUS` on a Pico. */
  readonly fiveVolts: string;
  /** The GPIO a part can go on: those its header breaks out, and that nothing else needs. */
  readonly usableGpio: readonly number[];
  /** The GPIO it can read a voltage on, its analogue inputs (ADR 0053). */
  readonly analogueGpio: readonly number[];
  /** A GPIO's name, as the board's own pinout writes it: `GP15` on a Pico. */
  readonly gpioName: (gpio: number) => string;
}

/** A header pin, as the checks and the page read it: its number, its name, and what it is. */
export type BoardPin = Pick<HeaderPin, "number" | "label" | "gpio" | "kind">;

/** A Raspberry Pi Pico 2 W, across the middle of the breadboard (ADR 0002). */
export const PICO: Board = {
  kind: "pico",
  name: "Pico 2 W",
  header: HEADER_PINS,
  power: "3V3(OUT)",
  fiveVolts: "VBUS",
  usableGpio: USABLE_GPIO,
  analogueGpio: [26, 27, 28],
  gpioName: (gpio) => `GP${gpio}`,
};

/**
 * A Raspberry Pi Zero 2 W's 40-pin header, pin 1 to 40, as Raspberry Pi's pinout names it (ADR 0073):
 * odd pins in the row away from the board's edge, even ones along it. GPIO 0 and 1 are a HAT's EEPROM's,
 * and GPIO 2 and 3 carry 1.8 kΩ pull-ups to 3V3 on the board, for I2C.
 */
// biome-ignore format: ten to a row, so the table reads like the pin header it is.
const ZERO_LABELS: readonly string[] = [
  // 1–10
  "3V3", "5V", "GPIO2", "5V", "GPIO3", "GND", "GPIO4", "GPIO14", "GND", "GPIO15",
  // 11–20
  "GPIO17", "GPIO18", "GPIO27", "GND", "GPIO22", "GPIO23", "3V3", "GPIO24", "GPIO10", "GND",
  // 21–30
  "GPIO9", "GPIO25", "GPIO11", "GPIO8", "GND", "GPIO7", "GPIO0", "GPIO1", "GPIO5", "GND",
  // 31–40
  "GPIO6", "GPIO12", "GPIO13", "GND", "GPIO19", "GPIO16", "GPIO26", "GPIO20", "GND", "GPIO21",
];

/** The Zero's header, each pin by its number, its name and what it is. */
export const ZERO_HEADER: readonly BoardPin[] = ZERO_LABELS.map((label, index) => {
  const digits = /^GPIO(\d+)$/.exec(label)?.[1];
  const gpio = digits === undefined ? undefined : Number(digits);
  return {
    number: index + 1,
    label,
    ...(gpio === undefined ? {} : { gpio }),
    kind: gpio !== undefined ? "gpio" : label === "GND" ? "ground" : "power",
  };
});

/**
 * A Raspberry Pi Zero 2 W, beside the breadboard (ADR 0071): BCM GPIO 2 to 27 are a part's, GPIO 0 and
 * 1 a HAT's EEPROM's (ADR 0073), and it has no analogue input (ADR 0075).
 */
export const ZERO: Board = {
  kind: "zero",
  name: "Zero 2 W",
  header: ZERO_HEADER,
  power: "3V3",
  fiveVolts: "5V",
  usableGpio: Array.from({ length: 26 }, (_, index) => index + 2),
  analogueGpio: [],
  gpioName: (gpio) => `GPIO${gpio}`,
};

/** The GPIO on a Zero that carry the board's own 1.8 kΩ pull-ups to 3V3, for I2C (ADR 0073). */
export const ZERO_PULLED_UP_GPIO: readonly number[] = [2, 3];

/**
 * The board a circuit starts from: a Pico, a Zero beside the board, or none for a circuit with a
 * supply in its place (ADR 0032, ADR 0071).
 */
export const boardOf = (circuit: ShownCircuit): Board | undefined =>
  circuit.supply ? undefined : circuit.zero ? ZERO : PICO;

/** The header pin a GPIO is on, or undefined where the board does not break it out. */
export const pinOfGpio = (board: Board, gpio: number): BoardPin | undefined =>
  board.header.find((pin) => pin.gpio === gpio);

/** The header pin with a number, 1 to 40. */
export const pinOfNumber = (board: Board, number: number): BoardPin | undefined =>
  board.header.find((pin) => pin.number === number);
