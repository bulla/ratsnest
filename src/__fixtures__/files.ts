import type { Circuit, PicoCircuit, SupplyCircuit, Text, ZeroCircuit } from "../format";
import type { Fixture } from "./circuits";

/**
 * A test circuit as a circuit file would declare it, in format 2 and in English, and that file's
 * source: what the reader and the checks are tested on (ADR 0007).
 */

const en = (words: string): Text => ({ en: words });

const named = <T extends { readonly name: string }>(part: T) => ({ ...part, name: en(part.name) });

const stepsOf = ({ layout }: Fixture): PicoCircuit["steps"] =>
  layout.steps.map((step) => ({
    title: en(step.title),
    ...(step.note ? { note: en(step.note) } : {}),
    // A part outside the board carries its own name, in each language (ADR 0057).
    parts: step.parts.map((part) =>
      part.kind === "pir" || part.kind === "lcd" ? named(part) : part,
    ),
  })) as PicoCircuit["steps"];

/** A test circuit on a Pico in the circuit format, every text in English. */
export function fileOf(fixture: Fixture): PicoCircuit {
  const { circuit, layout } = fixture;
  if (circuit.supply || layout.script === undefined) {
    throw new Error(`${circuit.name} has a supply: take it with supplyFileOf`);
  }
  return {
    format: 2,
    setup: { kind: "pico" },
    name: en(circuit.name),
    description: en(circuit.description),
    ...(circuit.credit === undefined ? {} : { credit: en(circuit.credit) }),
    leds: circuit.leds.map((led) => {
      if (led.colour !== "rgb" && !led.pin) throw new Error(`${led.id} has no pin`);
      return named(led) as NonNullable<PicoCircuit["leds"]>[number];
    }),
    buttons: circuit.buttons.map((button) => {
      if (!button.pin) throw new Error(`${button.id} has no pin`);
      return { ...named(button), pin: button.pin };
    }),
    buzzers: circuit.buzzers.map((buzzer) => {
      if (!buzzer.pin) throw new Error(`${buzzer.id} has no pin`);
      return { ...named(buzzer), pin: buzzer.pin };
    }),
    steps: stepsOf(fixture),
    script: en(layout.script),
    ...(layout.libraries ? { libraries: layout.libraries } : {}),
    test: en(layout.test),
  };
}

/** A test circuit with a supply in the circuit format (ADR 0032), every text in English. */
export function supplyFileOf(fixture: Fixture): SupplyCircuit {
  const { circuit, layout } = fixture;
  if (!circuit.supply) throw new Error(`${circuit.name} is on a Pico: take it with fileOf`);
  const unpinned = <T extends { readonly name: string; readonly pin?: unknown }>({
    pin: _,
    ...part
  }: T) => named(part);
  return {
    format: 2,
    setup: { kind: "supply", ...circuit.supply },
    name: en(circuit.name),
    description: en(circuit.description),
    ...(circuit.credit === undefined ? {} : { credit: en(circuit.credit) }),
    leds: circuit.leds.map((led) => {
      if (led.colour === "rgb") throw new Error(`${led.id} is an RGB LED, which needs a Pico`);
      return unpinned(led) as NonNullable<SupplyCircuit["leds"]>[number];
    }),
    buttons: circuit.buttons.map(unpinned),
    ...(circuit.buzzers.length > 0 ? { buzzers: circuit.buzzers.map(unpinned) } : {}),
    steps: stepsOf(fixture),
    test: en(layout.test),
  };
}

/** A test circuit on a Zero in the circuit format (ADR 0071), every text in English. */
export function zeroFileOf(fixture: Fixture): ZeroCircuit {
  if (!fixture.circuit.zero) throw new Error(`${fixture.circuit.name} is not on a Zero`);
  const { setup: _, libraries: __, ...rest } = fileOf(fixture);
  return { ...rest, setup: { kind: "zero" } };
}

/** Any test circuit in the circuit format, on a Pico, with a supply or on a Zero. */
export const circuitFileOf = (fixture: Fixture): Circuit =>
  fixture.circuit.supply
    ? supplyFileOf(fixture)
    : fixture.circuit.zero
      ? zeroFileOf(fixture)
      : fileOf(fixture);

/** A circuit file's source declaring a value, written out as JSON, which TypeScript reads too. */
export const sourceOf = (data: unknown): string =>
  `import type { Circuit } from "ratsnest";\n\nexport default ${JSON.stringify(data, null, 2)} satisfies Circuit;\n`;
