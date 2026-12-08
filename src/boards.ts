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
  readonly kind: "pico";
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

/** The board a circuit starts from, or none for a circuit with a supply in its place (ADR 0032). */
export const boardOf = (circuit: ShownCircuit): Board | undefined =>
  circuit.supply ? undefined : PICO;

/** The header pin a GPIO is on, or undefined where the board does not break it out. */
export const pinOfGpio = (board: Board, gpio: number): BoardPin | undefined =>
  board.header.find((pin) => pin.gpio === gpio);

/** The header pin with a number, 1 to 40. */
export const pinOfNumber = (board: Board, number: number): BoardPin | undefined =>
  board.header.find((pin) => pin.number === number);
