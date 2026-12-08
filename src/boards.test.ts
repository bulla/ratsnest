import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FIXTURES } from "./__fixtures__/circuits";
import { boardOf, PICO, pinOfGpio, pinOfNumber } from "./boards";

describe("the Pico 2 W as a board", () => {
  test("breaks out 26 GPIO, every one on a header pin of its own", () => {
    expect(PICO.usableGpio).toHaveLength(26);
    const pins = PICO.usableGpio.map((gpio) => pinOfGpio(PICO, gpio)?.number);
    expect(pins.every((pin) => pin !== undefined)).toBe(true);
    expect(new Set(pins).size).toBe(26);
  });

  test("names its power, its 5 V and a GPIO as its pinout does", () => {
    expect(PICO.header.find((pin) => pin.label === PICO.power)?.number).toBe(36);
    expect(PICO.header.find((pin) => pin.label === PICO.fiveVolts)?.number).toBe(40);
    expect(PICO.gpioName(15)).toBe("GP15");
    expect(pinOfNumber(PICO, 20)?.label).toBe("GP15");
  });

  test("reads a voltage on GP26 to GP28 alone", () => {
    expect(PICO.analogueGpio).toEqual([26, 27, 28]);
  });
});

describe("the board a circuit starts from", () => {
  test("is the Pico for a circuit with none in its place", () => {
    expect(boardOf(FIXTURES["two-lights"].circuit)).toBe(PICO);
  });

  test("is none for a circuit with a supply (ADR 0032)", () => {
    const supplied = Object.values(FIXTURES).find(({ circuit }) => circuit.supply);
    expect(supplied).toBeDefined();
    if (supplied) expect(boardOf(supplied.circuit)).toBeUndefined();
  });
});

describe("the checks ask the board (ADR 0075)", () => {
  // A rule that names a board's power or writes a GPIO's name itself serves only that board.
  for (const file of ["netlist.ts", "fields.ts"]) {
    test(`${file} names no board's power, 5 V or GPIO itself`, () => {
      const code = readFileSync(join(import.meta.dir, file), "utf8")
        .split("\n")
        .filter((line) => !/^\s*(\/\/|\*|\/\*\*)/.test(line))
        .join("\n");
      expect(code).not.toContain('"3V3(OUT)"');
      expect(code).not.toContain('"VBUS"');
      expect(code).not.toMatch(/`GP\$\{/);
    });
  }
});
