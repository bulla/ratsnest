import { isOnZero, isSupplied, type Layout, type Led, type ShownCircuit } from "./circuit";
import type { Circuit, Language, Text } from "./format";

/**
 * A checked circuit, taken into one of its languages as the engine's model: the circuit and the
 * layout the drawing and the page are written against (ADR 0022). Every text becomes the string in
 * that language, and everything else is as the file declares it.
 */

/** A text in a language the circuit has, which the checks have made sure of. */
const inLanguage = (text: Text, language: Language): string => {
  const words = text[language];
  if (words === undefined) throw new Error(`A text with no ${language} passed the checks`);
  return words;
};

export function shownIn(
  circuit: Circuit,
  language: Language,
): { readonly circuit: ShownCircuit; readonly layout: Layout } {
  const say = (text: Text) => inLanguage(text, language);
  const named = <T extends { readonly name: Text }>(part: T) => ({ ...part, name: say(part.name) });
  // A part outside the board carries its own name, which is taken into the language as a
  // component's is (ADR 0057).
  const steps = circuit.steps.map((step) => ({
    title: say(step.title),
    ...(step.note ? { note: say(step.note) } : {}),
    parts: step.parts.map((part) =>
      part.kind === "pir" || part.kind === "lcd" ? named(part) : part,
    ),
  }));
  const shown = {
    name: say(circuit.name),
    description: say(circuit.description),
    ...(circuit.credit ? { credit: say(circuit.credit) } : {}),
    leds: (circuit.leds ?? []).map((led): Led => named(led)),
    buttons: (circuit.buttons ?? []).map(named),
  };
  if (isSupplied(circuit)) {
    // A circuit with a supply has no Pico, and so no script, and its buzzers are active ones, which
    // name no pin (ADR 0032, ADR 0068).
    return {
      circuit: {
        ...shown,
        supply: {
          volts: circuit.setup.volts,
          rails: circuit.setup.rails,
          ...(circuit.setup.breadboard ? { breadboard: circuit.setup.breadboard } : {}),
        },
        buzzers: (circuit.buzzers ?? []).map(named),
      },
      layout: { steps, test: say(circuit.test) },
    };
  }
  if (isOnZero(circuit)) {
    // A Zero lies beside the board, its script Python 3, and its circuit names no library (ADR 0074).
    return {
      circuit: { ...shown, zero: true, buzzers: (circuit.buzzers ?? []).map(named) },
      layout: { steps, script: say(circuit.script), test: say(circuit.test) },
    };
  }
  return {
    circuit: { ...shown, buzzers: (circuit.buzzers ?? []).map(named) },
    layout: {
      steps,
      script: say(circuit.script),
      ...(circuit.libraries ? { libraries: circuit.libraries } : {}),
      test: say(circuit.test),
    },
  };
}
