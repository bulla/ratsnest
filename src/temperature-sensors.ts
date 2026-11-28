/**
 * The temperature and humidity sensors ratsnest knows, by model (ADR 0039, ADR 0063): each one's
 * legs in order, read with its grille towards you and its legs down, the name each is known by, and
 * the address it answers at. A circuit names the model, and everything else follows from it. A model
 * is added here, with its pinout, when a circuit needs it.
 */

/** A temperature sensor's four legs, by what they are. */
export type TemperatureSensorLeg = "power" | "data" | "ground" | "clock";

export interface TemperatureSensorModel {
  /** Its legs, left to right, with its grille towards you and its legs down. */
  readonly legs: readonly [
    TemperatureSensorLeg,
    TemperatureSensorLeg,
    TemperatureSensorLeg,
    TemperatureSensorLeg,
  ];
  /** Each leg's name as its datasheet gives it, which the drawing prints over it. */
  readonly names: Readonly<Record<TemperatureSensorLeg, string>>;
  /** Another name it is sold under, for the same chip in the same case. */
  readonly alias: string;
  /** Its I2C address, which the page's note gives. */
  readonly address: number;
}

export const TEMPERATURE_SENSORS = {
  /** A DHT20, the AHT20 in a case with a grille, on I2C (ADR 0063). */
  DHT20: {
    legs: ["power", "data", "ground", "clock"],
    names: { power: "VDD", data: "SDA", ground: "GND", clock: "SCL" },
    alias: "AHT20",
    address: 0x38,
  },
} as const satisfies Record<string, TemperatureSensorModel>;

export type TemperatureSensorName = keyof typeof TEMPERATURE_SENSORS;

export const TEMPERATURE_SENSOR_NAMES = Object.keys(TEMPERATURE_SENSORS) as TemperatureSensorName[];
