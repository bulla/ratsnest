import { describe, expect, it } from "bun:test";
import { FIXTURE_IDS, FIXTURES } from "./__fixtures__/circuits";
import { circuitFileOf, fileOf, supplyFileOf } from "./__fixtures__/files";
import { FORMAT, fieldProblems, languagesOf } from "./fields";
import type { PicoCircuit } from "./format";

/** A test circuit as a file, with some of its data replaced. */
const changed = (change: (data: Record<string, unknown>) => void, id = "light-and-button") => {
  const data = structuredClone(fileOf(FIXTURES[id as keyof typeof FIXTURES])) as unknown as Record<
    string,
    unknown
  >;
  change(data);
  return data;
};

/** What the field checks say of some data, as `path message`. */
const said = (data: unknown) =>
  fieldProblems(data).map(({ path, message }) => `${path || "the circuit"} ${message}`);

/** A step of the data, to change. */
const step = (data: Record<string, unknown>, index: number) =>
  (data.steps as Record<string, unknown>[])[index] as Record<string, unknown>;

/** Where the first button is placed: its step's index and its own among the step's parts. */
const buttonAt = (data: Record<string, unknown>): [number, number] => {
  const steps = data.steps as { parts: { kind: string }[] }[];
  for (const [index, each] of steps.entries()) {
    const at = each.parts.findIndex((placed) => placed.kind === "button");
    if (at >= 0) return [index, at];
  }
  throw new Error("No button is placed");
};

/** A part of a step, to change. */
const part = (data: Record<string, unknown>, stepIndex: number, partIndex: number) =>
  (step(data, stepIndex).parts as Record<string, unknown>[])[partIndex] as Record<string, unknown>;

describe("every test circuit, as a file", () => {
  it.each([...FIXTURE_IDS])("passes the field checks: %s", (id) => {
    expect(said(circuitFileOf(FIXTURES[id]))).toEqual([]);
  });
});

describe("a file's format (ADR 0015)", () => {
  it("is this engine's, which is 2, since every circuit has one base and one `test` (ADR 0036)", () => {
    expect(FORMAT).toBe(2);
  });

  it("is said, or the file is refused", () => {
    expect(said(changed((data) => delete data.format))).toEqual([
      "format says no format: a circuit file says which it is written in, `format: 2` (ADR 0015)",
    ]);
    expect(said(changed((data) => (data.format = "1")))[0]).toContain("says no format");
  });

  it("is refused when newer, saying the project's ratsnest is older", () => {
    expect(said(changed((data) => (data.format = 3)))).toEqual([
      "format is written in format 3, newer than this ratsnest reads (2): run `ratsnest update`",
    ]);
  });

  it("is refused when older, saying the circuit needs moving on", () => {
    expect(said(changed((data) => (data.format = 1)))).toEqual([
      "format is written in format 1, older than this ratsnest reads (2): run `ratsnest update`",
    ]);
  });

  it("is refused before anything else, so a person fixes that first", () => {
    const data = changed((data) => {
      data.format = 3;
      data.name = 42;
      delete data.steps;
    });
    expect(said(data)).toHaveLength(1);
  });
});

describe("a file's fields (ADR 0016)", () => {
  it("are only a circuit's, so a misspelt one is caught", () => {
    expect(said(changed((data) => (data.descripton = { en: "Typo" })))).toEqual([
      "descripton is not a field of a circuit: it has `format`, `setup`, `name`, `description`, `credit`, `leds`, `buttons`, `buzzers`, `steps`, `script`, `libraries` or `test`",
    ]);
  });

  it("are all there, but the lists of parts a circuit may not have", () => {
    expect(said(changed((data) => delete data.name))).toEqual([
      "the circuit has no `name`, a text",
    ]);
    expect(
      said(
        changed((data) => {
          delete data.buzzers;
        }),
      ),
    ).toEqual([]);
    expect(said(changed((data) => (data.steps = [])))).toEqual([
      "steps is empty: a circuit has a step at least",
    ]);
  });

  it("hold a text as an object keyed by language, in one at least", () => {
    expect(said(changed((data) => (data.name = "A light and a button")))).toEqual([
      'name is not a text keyed by language, such as `{ en: "…" }` (ADR 0010)',
    ]);
    expect(said(changed((data) => (data.name = {})))).toEqual([
      "name is in no language: a text needs one at least (ADR 0010)",
    ]);
    expect(said(changed((data) => (data.name = { de: "Ein Licht" })))).toEqual([
      "name.de is not a language ratsnest writes: it writes `en`, `fr` or `ru` (ADR 0010)",
    ]);
    expect(said(changed((data) => (data.description = { en: "  " })))).toEqual([
      "description.en is not a string with something in it",
    ]);
  });

  it("may leave the credit out, and holds one that is there to the circuit's languages (ADR 0035)", () => {
    expect(said(changed((data) => delete data.credit))).toEqual([]);
    expect(said(changed((data) => (data.credit = { en: "" })))).toEqual([
      "credit.en is not a string with something in it",
    ]);
    const french = said(changed((data) => (data.credit = { fr: "Dessin d’après Raspberry Pi." })));
    expect(french.length).toBeGreaterThan(0);
    expect(french.every((line) => line.startsWith("credit"))).toBe(true);
  });

  it("put a light, a button and a buzzer on a pin the Pico breaks out", () => {
    const data = changed((data) => {
      const [button] = data.buttons as Record<string, unknown>[];
      if (button) button.pin = { kind: "gpio", gpio: 23 };
    });
    expect(said(data)).toEqual([
      "buttons[0].pin.gpio is GP23, which the Pico 2 W does not break out",
    ]);
  });

  it("give a buzzer on a Pico the pin that plays it, since a passive one plays nothing alone (ADR 0068)", () => {
    const data = changed((data) => {
      const [buzzer] = data.buzzers as Record<string, unknown>[];
      if (buzzer) delete buzzer.pin;
    }, "buzzer-and-button");
    expect(said(data)).toEqual(["buzzers[0] has no `pin`, a pin"]);
  });

  it("give an RGB light a pin that says how many are chained on it", () => {
    const data = changed((data) => {
      const [led] = data.leds as Record<string, unknown>[];
      if (led) led.pin = { kind: "rgb", gpio: 28 };
    }, "rgb-led-and-d-pad");
    expect(said(data)).toEqual(["leds[0].pin has no `count`, a whole number"]);
  });

  it("give every part an id of its own", () => {
    const data = changed((data) => {
      const [button] = data.buttons as Record<string, unknown>[];
      if (button) button.id = "red";
    });
    expect(said(data)).toContain("buttons[0].id is `red`, which leds[0] is already");
  });

  it("name a part ratsnest knows, with its own fields", () => {
    expect(said(changed((data) => (part(data, 0, 0).kind = "capacitor")))[0]).toStartWith(
      "steps[0].parts[0].kind is not a part ratsnest knows",
    );
    expect(said(changed((data) => (part(data, 0, 0).colour = "black")))[0]).toStartWith(
      "steps[0].parts[0].colour is not a field of a wire",
    );
  });

  it("name a transistor by a model ratsnest knows (ADR 0039, ADR 0044)", () => {
    const transistor = (model: string) =>
      changed(
        (data) =>
          ((step(data, 1).parts as Record<string, unknown>[])[0] = {
            kind: "transistor",
            model,
            emitter: "e24",
            base: "e25",
            collector: "e26",
          }),
        "light-on-a-transistor",
      );
    expect(said(transistor("2N3904"))).toEqual([]);
    expect(said(transistor("2N3906"))).toEqual([]);
    expect(said(transistor("BC547"))).toEqual([
      "steps[1].parts[0].model is not one of `2N3904` or `2N3906`",
    ]);
  });

  it("name a diode by a model ratsnest knows, in a circuit with a supply (ADR 0039, ADR 0049, ADR 0070)", () => {
    const diode = (model: string) => {
      const data = structuredClone(
        supplyFileOf(FIXTURES["lights-kept-apart-by-diodes"]),
      ) as unknown as Record<string, unknown>;
      (step(data, 4).parts as Record<string, unknown>[])[0] = {
        kind: "diode",
        model,
        anode: "i14",
        cathode: "i18",
      };
      return data;
    };
    for (const model of ["1N4148", "1N4001", "1N4007", "1N5819"]) {
      expect(said(diode(model))).toEqual([]);
    }
    expect(said(diode("BAT43"))).toEqual([
      "steps[4].parts[0].model is not one of `1N4148`, `1N4001`, `1N4007` or `1N5819`",
    ]);
  });

  it("give a ceramic capacitor a value its code can print, on a Pico (ADR 0051)", () => {
    const ceramic = (nanofarads: unknown) =>
      changed(
        (data) =>
          ((step(data, 1).parts as Record<string, unknown>[])[0] = {
            kind: "ceramic",
            nanofarads,
            from: "f26",
            to: "f27",
          }),
        "capacitor-timed-by-two-pins",
      );
    for (const value of [47, 100, 4.7, 0.022]) expect(said(ceramic(value))).toEqual([]);
    for (const value of [0.0047, 123, "100"]) {
      expect(said(ceramic(value))).toEqual([
        "steps[1].parts[0].nanofarads is not a value in nanofarads a ceramic capacitor's code can print: two figures at most, and 0.01 or more, such as `100` or `4.7`",
      ]);
    }
  });

  it("let a step's words name a pin the layout wires a part to, though no component is on it (ADR 0051)", () => {
    const named = (gpio: number) =>
      changed(
        (data) => (step(data, 2).title = { en: `Its resistor from GP${gpio}` }),
        "capacitor-timed-by-two-pins",
      );
    expect(said(named(14))).toEqual([]);
    expect(said(named(16))).toEqual([
      "steps[2].title.en names GP16, which no part of the circuit is on",
    ]);
  });

  it("put every leg in a hole a half-size breadboard prints", () => {
    expect(said(changed((data) => (part(data, 0, 0).from = "k19")))[0]).toStartWith(
      "steps[0].parts[0].from is not a hole on a half-size breadboard",
    );
    // A rail has holes in groups of five, so no rail has one at column 30.
    for (const hole of ["a31", "top+0", "3:a1", "A19", "bottom-30"]) {
      expect(said(changed((data) => (part(data, 0, 0).from = hole)))).toHaveLength(1);
    }
    for (const hole of ["a1", "j30", "top+1", "bottom-29", "2:f5"]) {
      expect(said(changed((data) => (part(data, 0, 0).from = hole)))).toEqual([]);
    }
  });

  it("refer to a light, a button or a buzzer the circuit has", () => {
    const [stepIndex, partIndex] = buttonAt(changed(() => {}));
    const data = changed((data) => (part(data, stepIndex, partIndex).button = "missing"));
    expect(said(data)).toEqual([
      `steps[${stepIndex}].parts[${partIndex}].button is \`missing\`, which is not the id of any of the circuit's buttons`,
    ]);
  });

  it("put a button on the second board with 2, and on no other (ADR 0028)", () => {
    const [stepIndex, partIndex] = buttonAt(changed(() => {}));
    const second = changed((data) => (part(data, stepIndex, partIndex).board = 2));
    expect(said(second)).toEqual([]);
    const first = changed((data) => (part(data, stepIndex, partIndex).board = 1));
    expect(said(first)).toEqual([
      `steps[${stepIndex}].parts[${partIndex}].board is not 2, the second breadboard, or left out for the first`,
    ]);
  });

  it("put a button on one half only in the rows that are a half", () => {
    const [stepIndex, partIndex] = buttonAt(changed(() => {}));
    const data = changed((data) => (part(data, stepIndex, partIndex).rows = ["a", "e"]));
    expect(said(data)[0]).toStartWith(
      `steps[${stepIndex}].parts[${partIndex}].rows is not the rows of one half`,
    );
    const above = changed((data) => (part(data, stepIndex, partIndex).rows = ["a", "d"]));
    expect(said(above)).toEqual([]);
  });
});

describe("a circuit's languages (ADR 0010)", () => {
  /** The test circuit with a French name, and French wherever `except` does not say. */
  const inBoth = (except: (circuit: PicoCircuit) => void = () => {}) => {
    const data = structuredClone(fileOf(FIXTURES["two-lights"])) as PicoCircuit;
    const french = (text: { en?: string }) => ({ ...text, fr: `${text.en} (fr)` });
    const both = {
      ...data,
      name: french(data.name),
      description: french(data.description),
      ...(data.credit ? { credit: french(data.credit) } : {}),
      leds: (data.leds ?? []).map((led) => ({ ...led, name: french(led.name) })),
      steps: data.steps.map((each) => ({
        ...each,
        title: french(each.title),
        ...(each.note ? { note: french(each.note) } : {}),
      })),
      script: french(data.script),
      test: french(data.test),
    } as PicoCircuit;
    except(both);
    return both;
  };

  it("are its name's", () => {
    expect(languagesOf(fileOf(FIXTURES["two-lights"]))).toEqual(["en"]);
    expect(languagesOf(inBoth())).toEqual(["en", "fr"]);
    expect(said(inBoth())).toEqual([]);
  });

  it("are every text's, so a text short of one is refused", () => {
    const data = inBoth((circuit) => {
      (circuit.steps[1] as { title: object }).title = { en: "Green LED on GP16" };
    });
    expect(said(data)).toEqual(["steps[1].title has no `fr`, which the circuit's name has"]);
  });

  it("are every text's only, so a text in another is refused", () => {
    const data = changed((data) => (data.test = { en: "They blink.", fr: "Elles clignotent." }));
    expect(said(data)).toEqual([
      "test.fr is in a language the circuit's name is not: a circuit's languages are its name's",
    ]);
  });
});

describe("a step's words (ADR 0006)", () => {
  it("never name a hole, which the engine names from the parts", () => {
    for (const hole of ["a21", "top-19", "2:f5"]) {
      const data = changed((data) => (step(data, 0).title = { en: `Start at ${hole}` }));
      expect(said(data)).toEqual([
        `steps[0].title.en names a hole, \`${hole}\`: the engine names holes from the parts, so a step's words never do (ADR 0006)`,
      ]);
    }
  });

  it("name no GPIO the circuit's parts are not on", () => {
    const data = changed((data) => (step(data, 0).note = { en: "Leave GP17 free." }));
    expect(said(data)).toEqual(["steps[0].note.en names GP17, which no part of the circuit is on"]);
  });

  it("may name a word that only looks like a hole inside a longer one", () => {
    expect(
      said(changed((data) => (step(data, 0).title = { en: "Use the 3V3 rail, not VBUS" }))),
    ).toEqual([]);
  });
});

describe("a circuit's characters (ADR 0012)", () => {
  it("are all Nunito's, so the page draws every one in its own font", () => {
    const data = changed((data) => (step(data, 0).title = { en: "Ground → both rails" }));
    expect(said(data)).toEqual([
      "steps[0].title.en has `→` (U+2192), which the page's font, Nunito, lacks: write it another way (ADR 0012)",
    ]);
  });

  it("may hold the narrow no-break space French writes, which the page draws as Nunito's thin one", () => {
    const data = changed((data) => (data.description = { en: "A light and a\u202Fbutton" }));
    expect(said(data)).toEqual([]);
  });

  it("leave the script alone, which is code in the device's own monospace", () => {
    expect(said(changed((data) => (data.script = { en: "print('→')" })))).toEqual([]);
  });
});

describe("ADR 0011's rules for a circuit's words", () => {
  /** The test circuit with every text in Russian only, the script left as it is. */
  const inRussian = (change: (data: PicoCircuit) => void = () => {}) => {
    const data = structuredClone(fileOf(FIXTURES["two-lights"])) as PicoCircuit;
    const ru = (words: string) => ({ ru: words });
    const russian = {
      ...data,
      name: ru("Два светодиода"),
      description: ru("Красный и зелёный светодиоды, каждый через резистор на землю."),
      credit: ru("Рисунок по спецификации Pico 2 W, © Raspberry Pi Ltd, по лицензии CC BY-SA 4.0."),
      leds: (data.leds ?? []).map((led, index) => ({
        ...led,
        name: ru(["красный светодиод", "зелёный светодиод"][index] ?? "светодиод"),
      })),
      steps: data.steps.map((step, index) => ({
        title: ru(`Шаг ${index + 2}`),
        parts: step.parts,
      })),
      script: ru(data.script.en ?? ""),
      test: ru("Светодиоды мигают по очереди."),
    } as PicoCircuit;
    change(russian);
    return russian;
  };

  it("pass a circuit written in Russian alone", () => {
    expect(said(inRussian())).toEqual([]);
  });

  it("refuse a text that is not NFC, the ohm sign included (rule 1)", () => {
    expect(said(changed((data) => (data.description = { en: "Café lights" })))[0]).toStartWith(
      "description.en is not written in Unicode's NFC form",
    );
    expect(said(changed((data) => (data.description = { en: "A resistor, Ω" })))[0]).toStartWith(
      "description.en is not written in Unicode's NFC form",
    );
  });

  it("refuse a Cyrillic letter in English, and a word that mixes scripts in Russian (rule 2)", () => {
    expect(said(changed((data) => (data.description = { en: "A red сolour" })))).toEqual([
      "description.en has a Cyrillic letter, `с`, in English (ADR 0011)",
    ]);
    const mixed = inRussian((data) => {
      (data as { description: object }).description = { ru: "Светодиодa на GP15" };
    });
    expect(said(mixed)).toEqual([
      "description.ru mixes Latin and Cyrillic letters in one word, `Светодиодa` (ADR 0011)",
    ]);
  });

  it("fold a Cyrillic look-alike before looking for a hole (rule 3)", () => {
    const hole = inRussian((data) => {
      (data.steps[0] as { title: object }).title = { ru: "Начните с а21" };
    });
    expect(said(hole)[0]).toStartWith("steps[0].title.ru names a hole, `a21`");
  });

  it("refuse a value written out, which is the engine's to write (rule 7)", () => {
    expect(
      said(changed((data) => (data.description = { en: "A button, about 6 mm across." }))),
    ).toEqual([
      "description.en writes a value, `6 mm`: the engine writes every value, in the page's language (ADR 0011)",
    ]);
    expect(said(changed((data) => (data.description = { en: "Take 3V3 from 3V3(OUT)." })))).toEqual(
      [],
    );
  });

  it("refuse a capacitor's value written out, as a resistor's is (rule 7, ADR 0043)", () => {
    expect(
      said(changed((data) => (data.description = { en: "A light, and a 470 µF capacitor." }))),
    ).toEqual([
      "description.en writes a value, `470 µF`: the engine writes every value, in the page's language (ADR 0011)",
    ]);
  });

  it("hold each language to its typography (rule 8)", () => {
    expect(said(changed((data) => (data.description = { en: "Ready ? Go." })))).toEqual([
      "description.en puts a space before `?`, which English does not (ADR 0011)",
    ]);
    const russian = inRussian((data) => {
      (data as { description: object }).description = { ru: 'Готово : "да"' };
    });
    expect(said(russian)).toEqual([
      "description.ru puts a space before `:`, which Russian does not (ADR 0011)",
      "description.ru writes straight quotes, where it writes `« »` (ADR 0011)",
    ]);
  });
});

describe("a circuit with a supply (ADR 0032)", () => {
  /** The test circuit with a supply, as a file, with some of its data replaced. */
  const supplied = (change: (data: Record<string, unknown>) => void = () => {}) => {
    const data = structuredClone(
      supplyFileOf(FIXTURES["two-lights-on-a-supply"]),
    ) as unknown as Record<string, unknown>;
    change(data);
    return data;
  };
  const supply = (data: Record<string, unknown>) => data.setup as Record<string, unknown>;
  const led = (data: Record<string, unknown>, index: number) =>
    (data.leds as Record<string, unknown>[])[index] as Record<string, unknown>;

  it("passes as it is", () => {
    expect(said(supplied())).toEqual([]);
  });

  it("gives one of the four voltages, on the top rails or the bottom ones", () => {
    expect(said(supplied((data) => (supply(data).volts = 3.3)))).toEqual([
      "setup.volts is not `3`, `3.7`, `4.5` or `5`: 3 or 4.5 from AA batteries, 3.7 from a Li-Po cell, or 5 from a USB charger (ADR 0032)",
    ]);
    expect(said(supplied((data) => (supply(data).rails = "left")))).toEqual([
      "setup.rails is not one of `top` or `bottom`",
    ]);
    expect(said(supplied((data) => delete supply(data).volts))).toEqual([
      "setup has no `volts`, the voltage it gives",
    ]);
  });

  it("names no pin for a light or a button, which the supply powers", () => {
    const pinned = supplied((data) => (led(data, 0).pin = { kind: "gpio", gpio: 15 }));
    expect(said(pinned)).toEqual([
      "leds[0].pin is a pin, which a light in a circuit with a supply has none of: the supply powers it, so leave it out (ADR 0032)",
    ]);
  });

  it("has no ceramic capacitor, which a Pico times (ADR 0051)", () => {
    const ceramic = supplied((data) =>
      (step(data, 0).parts as unknown[]).push({
        kind: "ceramic",
        nanofarads: 100,
        from: "j25",
        to: "j26",
      }),
    );
    expect(said(ceramic)[0]).toStartWith("steps[0].parts[4].kind is `ceramic`, which needs a Pico");
  });

  it("places a slide switch by its three legs (ADR 0052)", () => {
    const slide = (middle: unknown) =>
      supplied((data) =>
        (step(data, 0).parts as unknown[]).push({
          kind: "slideSwitch",
          left: "j24",
          middle,
          right: "j26",
        }),
      );
    const fine = said(slide("j25"));
    expect(fine.filter((line) => line.includes("parts[4]"))).toEqual([]);
    expect(said(slide("x25"))).toContain(
      "steps[0].parts[4].middle is not a hole on a half-size breadboard: holes are named as it prints them, `a21` or `top-19`, and `2:f5` on a second one",
    );
  });

  it("takes an active buzzer, which names no pin, since the supply powers it (ADR 0068)", () => {
    const buzzing = () =>
      structuredClone(
        supplyFileOf(FIXTURES["two-lights-flashing-with-a-buzzer"]),
      ) as unknown as Record<string, unknown>;
    expect(said(buzzing())).toEqual([]);
    const pinned = buzzing();
    const [buzzer] = pinned.buzzers as Record<string, unknown>[];
    if (buzzer) buzzer.pin = { kind: "gpio", gpio: 15 };
    expect(said(pinned)).toEqual([
      "buzzers[0].pin is a pin, which a buzzer in a circuit with a supply has none of: the supply powers it, so leave it out (ADR 0032)",
    ]);
  });

  it("has no RGB LED or script, which need a Pico", () => {
    expect(said(supplied((data) => (data.script = { en: "print(1)" })))).toEqual([
      "script is not a field of a circuit with a supply: it has no Pico to run a script, and its `test` says what to do instead (ADR 0032)",
    ]);
    expect(said(supplied((data) => (led(data, 0).colour = "rgb")))[0]).toStartWith(
      "leds[0].colour is `rgb`, an addressable LED, which needs a Pico",
    );
    const ring = supplied((data) =>
      (step(data, 0).parts as unknown[]).push({
        kind: "ring",
        led: "red",
        dataIn: "j25",
        power: "j26",
        ground: "j27",
        dataOut: "j28",
      }),
    );
    expect(said(ring)[0]).toStartWith("steps[0].parts[4].kind is `ring`, which needs a Pico");
  });

  it("has no motion sensor, which needs a Pico to read it (ADR 0055)", () => {
    const pir = supplied((data) =>
      (step(data, 0).parts as unknown[]).push({
        kind: "pir",
        power: "a2",
        output: "a13",
        ground: "a14",
      }),
    );
    expect(said(pir)[0]).toStartWith("steps[0].parts[4].kind is `pir`, which needs a Pico");
  });

  it("has no screen, and no library, with no Pico to drive one or run a script (ADR 0060, ADR 0062)", () => {
    const lcd = supplied((data) =>
      (step(data, 0).parts as unknown[]).push({
        kind: "lcd",
        name: { en: "LCD" },
        power: "a2",
        ground: "a14",
        data: "a15",
        clock: "a16",
      }),
    );
    expect(said(lcd)[0]).toStartWith("steps[0].parts[4].kind is `lcd`, which needs a Pico");
    const thermometer = supplied((data) =>
      (step(data, 0).parts as unknown[]).push({
        kind: "temperatureSensor",
        model: "DHT20",
        power: "a13",
        data: "a14",
        ground: "a15",
        clock: "a16",
      }),
    );
    expect(said(thermometer)[0]).toStartWith(
      "steps[0].parts[4].kind is `temperatureSensor`, which needs a Pico",
    );
    const ldr = supplied((data) =>
      (step(data, 0).parts as unknown[]).push({
        kind: "lightDependentResistor",
        from: "a13",
        to: "a14",
      }),
    );
    expect(said(ldr)[0]).toStartWith(
      "steps[0].parts[4].kind is `lightDependentResistor`, which needs a Pico",
    );
    const phototransistor = supplied((data) =>
      (step(data, 0).parts as unknown[]).push({
        kind: "phototransistor",
        collector: "a13",
        emitter: "a14",
      }),
    );
    expect(said(phototransistor)[0]).toStartWith(
      "steps[0].parts[4].kind is `phototransistor`, which needs a Pico",
    );
    const libraries = supplied((data) => (data.libraries = []));
    expect(said(libraries)).toContain(
      "libraries is not a field of a circuit with a supply: it has no script to need a library (ADR 0032)",
    );
  });

  it("says what a working circuit does in `test`", () => {
    expect(said(supplied((data) => delete data.test))).toEqual([
      "the circuit has no `test`, a text",
    ]);
  });

  it("refuses a light that needs about 3 V on the 3 V supply, and takes it on 4.5 V (ADR 0033)", () => {
    const blue = supplied((data) => (led(data, 1).colour = "blue"));
    expect(said(blue)).toEqual([
      "leds[1].colour is `blue`, a light that needs about 3 V itself, which the 3 V supply cannot light through a resistor: take `volts: 4.5`, or a red, amber, orange or yellow light (ADR 0033)",
    ]);
    const higher = supplied((data) => {
      led(data, 1).colour = "blue";
      supply(data).volts = 4.5;
    });
    expect(said(higher)).toEqual([]);
  });

  it("is a supply circuit by its `setup` alone, so a circuit set up with a Pico needs its script", () => {
    expect(said(changed((data) => delete data.script))).toEqual([
      "the circuit has no `script`, a text",
    ]);
  });

  it("keeps its voltage and rails in its `setup`, and has no `supply` of its own (ADR 0037)", () => {
    const beside = supplied((data) => (data.supply = { volts: 4.5, rails: "bottom" }));
    expect(said(beside)[0]).toStartWith("supply is not a field of a circuit with a supply");
  });
});

describe("a circuit's setup (ADR 0037)", () => {
  const SETUPS =
    '`{ kind: "pico" }`, `{ kind: "supply", volts: 4.5, rails: "bottom" }` or `{ kind: "zero" }` (ADR 0037)';

  it("is said, or the file is refused with nothing else checked, since it decides every other field", () => {
    expect(said(changed((data) => delete data.setup))).toEqual([
      `the circuit has no \`setup\`, what its breadboard is set up with: ${SETUPS}`,
    ]);
    const worse = changed((data) => {
      delete data.setup;
      data.name = 42;
      delete data.steps;
    });
    expect(said(worse)).toHaveLength(1);
  });

  it("is an object whose `kind` is a start ratsnest knows", () => {
    expect(said(changed((data) => (data.setup = "pico")))).toEqual([
      `setup is not a setup, such as ${SETUPS}`,
    ]);
    expect(said(changed((data) => (data.setup = {})))).toEqual([
      "setup has no `kind`, which names what the breadboard is set up with: `pico`, `supply` or `zero` (ADR 0037)",
    ]);
    expect(said(changed((data) => (data.setup = { kind: "pico-2" })))).toEqual([
      "setup.kind is not `pico`, `supply` or `zero`: a Pico 2 W across the middle of the board, a supply in its place, or a Raspberry Pi Zero 2 W below it (ADR 0037, ADR 0071)",
    ]);
  });

  it("is only its kind on a Pico, which the engine places", () => {
    expect(said(changed((data) => (data.setup = { kind: "pico", volts: 3 })))).toEqual([
      "setup.volts is not a field of a Pico's setup: it has `kind`",
    ]);
  });

  it("decides the shape every other field is checked against", () => {
    const resupplied = changed(
      (data) => (data.setup = { kind: "supply", volts: 4.5, rails: "bottom" }),
    );
    expect(said(resupplied)).toContain(
      "script is not a field of a circuit with a supply: it has no Pico to run a script, and its `test` says what to do instead (ADR 0032)",
    );
  });
});

describe("a full-size breadboard (ADR 0069)", () => {
  const full = (change: (data: Record<string, unknown>) => void) => {
    const data = structuredClone(
      supplyFileOf(FIXTURES["two-lights-flashing-on-a-full-size-board"]),
    ) as unknown as Record<string, unknown>;
    change(data);
    return data;
  };
  const setupOf = (data: Record<string, unknown>) => data.setup as Record<string, unknown>;

  it("takes holes to column 63, and its rails' to 59, on a circuit with a supply", () => {
    expect(said(full(() => {}))).toEqual([]);
    expect(said(full((data) => (part(data, 1, 0).emitter = "f63")))).toEqual([]);
    expect(said(full((data) => (part(data, 1, 0).emitter = "f64")))).toEqual([
      "steps[1].parts[0].emitter is not a hole on a full-size breadboard: holes are named as it prints them, `a45` or `top-43`, from column 1 to 63, and its rails to column 59 (ADR 0069)",
    ]);
    expect(said(full((data) => (part(data, 1, 1).to = "bottom-60")))).toHaveLength(1);
  });

  it("has no second board", () => {
    expect(said(full((data) => (part(data, 1, 0).emitter = "2:f39")))).toHaveLength(1);
  });

  it("is what a hole past column 30 needs, which the refusal says", () => {
    const half = said(full((data) => delete setupOf(data).breadboard));
    expect(half).toContain(
      'steps[1].parts[0].emitter is past column 30, where a half-size breadboard ends: a circuit with a supply may stand on a full-size one, by `breadboard: "full"` in its `setup` (ADR 0069)',
    );
    expect(said(full((data) => (setupOf(data).breadboard = "half")))).toEqual(half);
  });

  it("is `half` or `full`, and a board it does not know is the one thing said", () => {
    expect(said(full((data) => (setupOf(data).breadboard = "830")))).toEqual([
      "setup.breadboard is not one of `half` or `full`",
    ]);
  });

  it("is a supply's alone: a circuit with a Pico stands across the middle of a half-size board", () => {
    expect(said(changed((data) => (setupOf(data).breadboard = "full")))).toEqual([
      "setup.breadboard is a supply's alone: a circuit with a Pico stands on a half-size breadboard, the Pico across its middle (ADR 0069)",
    ]);
  });
});

describe("a DIP switch's fields (ADR 0054)", () => {
  const dip = (part: Record<string, unknown>) =>
    changed(
      (data) => ((step(data, 1).parts as Record<string, unknown>[])[0] = part),
      "switches-read-by-pull-ups",
    );

  it("takes 2 to 8 switches, from a column every switch has one from, on either breadboard", () => {
    expect(said(dip({ kind: "dipSwitch", switches: 2, column: 22 }))).toEqual([]);
    expect(said(dip({ kind: "dipSwitch", switches: 9, column: 22 }))).toContain(
      "steps[1].parts[0].switches is not a whole number from 2 to 8",
    );
    expect(said(dip({ kind: "dipSwitch", switches: 5, column: 27 }))).toContain(
      "steps[1].parts[0].column is not a column from which every switch has one, from 1 to 30",
    );
    expect(said(dip({ kind: "dipSwitch", switches: 2, column: 22, board: 3 }))).toContain(
      "steps[1].parts[0].board is not 2, the second breadboard, or left out for the first",
    );
  });
});

describe("a motion sensor (ADR 0055)", () => {
  const sensing = (change: (data: Record<string, unknown>) => void) =>
    changed(change, "motion-sensor-and-light");

  it("is placed by the three holes its jumpers go in, and nothing else", () => {
    expect(said(sensing(() => {}))).toEqual([]);
    expect(said(sensing((data) => (part(data, 1, 0).output = "a31")))).toEqual([
      "steps[1].parts[0].output is not a hole on a half-size breadboard: holes are named as it prints them, `a21` or `top-19`, and `2:f5` on a second one",
    ]);
    expect(said(sensing((data) => delete part(data, 1, 0).ground))).toEqual([
      "steps[1].parts[0] has no `ground`, a hole",
    ]);
    expect(said(sensing((data) => (part(data, 1, 0).vcc = "a2")))).toEqual([
      "steps[1].parts[0].vcc is not a field of a pir: it has `kind`, `name`, `power`, `output` or `ground`",
    ]);
  });

  it("has a name of its own, in each of the circuit's languages, as every part outside the board does (ADR 0057)", () => {
    expect(said(sensing((data) => delete part(data, 1, 0).name))).toEqual([
      "steps[1].parts[0] has no `name`, a text",
    ]);
    const french = said(sensing((data) => (part(data, 1, 0).name = { fr: "détecteur" })));
    expect(french.join("\n")).toContain("steps[1].parts[0].name");
  });

  it("lets a step's words name the pin its OUT is wired to, which no component names", () => {
    expect(said(sensing(() => {}))).toEqual([]);
    expect(said(sensing((data) => (part(data, 1, 0).output = "a12")))).toContain(
      "steps[1].title.en names GP22, which no part of the circuit is on",
    );
  });
});

describe("a character LCD (ADR 0060)", () => {
  const screen = (change: (data: Record<string, unknown>) => void) =>
    changed(change, "screen-on-i2c");

  it("is placed by the four holes its jumpers go in, and has a name of its own", () => {
    expect(said(screen(() => {}))).toEqual([]);
    expect(said(screen((data) => (part(data, 2, 0).data = "j31")))).toEqual([
      "steps[2].parts[0].data is not a hole on a half-size breadboard: holes are named as it prints them, `a21` or `top-19`, and `2:f5` on a second one",
    ]);
    expect(said(screen((data) => delete part(data, 2, 0).clock))).toEqual([
      "steps[2].parts[0] has no `clock`, a hole",
    ]);
    expect(said(screen((data) => delete part(data, 2, 0).name))).toEqual([
      "steps[2].parts[0] has no `name`, a text",
    ]);
    expect(said(screen((data) => (part(data, 2, 0).sda = "j20")))).toEqual([
      "steps[2].parts[0].sda is not a field of a lcd: it has `kind`, `name`, `power`, `ground`, `data` or `clock`",
    ]);
  });
});

describe("a temperature sensor (ADR 0063)", () => {
  const sensor = (change: (data: Record<string, unknown>) => void) =>
    changed(change, "sensor-on-i2c");

  it("is a model ratsnest knows, placed by its four legs' holes", () => {
    expect(said(sensor(() => {}))).toEqual([]);
    expect(said(sensor((data) => (part(data, 2, 0).model = "DHT22")))).toEqual([
      "steps[2].parts[0].model is not one of `DHT20`",
    ]);
    expect(said(sensor((data) => delete part(data, 2, 0).clock))).toEqual([
      "steps[2].parts[0] has no `clock`, a hole",
    ]);
    expect(said(sensor((data) => (part(data, 2, 0).name = { en: "sensor" })))).toEqual([
      "steps[2].parts[0].name is not a field of a temperatureSensor: it has `kind`, `model`, `power`, `data`, `ground` or `clock`",
    ]);
  });
});

describe("a light sensor (ADR 0064, ADR 0065)", () => {
  it("is placed by its two legs' holes, and has no model or value", () => {
    const ldr = (change: (data: Record<string, unknown>) => void) =>
      changed(change, "light-dependent-resistor-read");
    expect(said(ldr(() => {}))).toEqual([]);
    expect(said(ldr((data) => delete part(data, 2, 0).to))).toEqual([
      "steps[2].parts[0] has no `to`, a hole",
    ]);
    expect(said(ldr((data) => (part(data, 2, 0).ohms = 10000)))).toEqual([
      "steps[2].parts[0].ohms is not a field of a lightDependentResistor: it has `kind`, `from` or `to`",
    ]);
    const pt = (change: (data: Record<string, unknown>) => void) =>
      changed(change, "phototransistor-read");
    expect(said(pt(() => {}))).toEqual([]);
    expect(said(pt((data) => delete part(data, 2, 0).emitter))).toEqual([
      "steps[2].parts[0] has no `emitter`, a hole",
    ]);
    expect(said(pt((data) => (part(data, 2, 0).base = "e26")))).toEqual([
      "steps[2].parts[0].base is not a field of a phototransistor: it has `kind`, `collector` or `emitter`",
    ]);
  });
});

describe("the libraries a script needs (ADR 0062)", () => {
  const library = (change: (library: Record<string, unknown>) => void) =>
    changed(
      (data) => change((data.libraries as Record<string, unknown>[])[0] as Record<string, unknown>),
      "screen-on-i2c",
    );
  const LCD_API = "https://raw.githubusercontent.com/T-622/RPI-PICO-I2C-LCD/main/lcd_api.py";

  it("are a name, a page and the address of each file, every one https", () => {
    expect(said(library(() => {}))).toEqual([]);
    expect(said(library((it) => (it.url = "http://github.com/T-622/RPI-PICO-I2C-LCD")))).toEqual([
      "libraries[0].url is not an address starting `https://`, where the library's page is",
    ]);
    expect(said(library((it) => (it.files = [LCD_API.replace("https", "ftp")])))).toEqual([
      "libraries[0].files[0] is not an address starting `https://`, where the file's text is",
    ]);
    expect(said(library((it) => delete it.name))).toEqual(["libraries[0] has no `name`, a string"]);
    expect(said(library((it) => (it.files = []))).join("\n")).toContain(
      "libraries[0].files is not a list with an address in it",
    );
    expect(said(library((it) => (it.version = "1")))).toEqual([
      "libraries[0].version is not a field of a library: it has `name`, `url` or `files`",
    ]);
  });

  it("are files MicroPython imports, each saved under its own name", () => {
    expect(
      said(library((it) => (it.files = ["https://github.com/T-622/RPI-PICO-I2C-LCD"]))),
    ).toEqual([
      "libraries[0].files[0] ends in `RPI-PICO-I2C-LCD`, which is not a MicroPython file: the reader saves it under the last part of its address, `lcd_api.py`",
    ]);
    expect(
      said(library((it) => (it.files = [LCD_API, LCD_API.replace("T-622", "someone")]))),
    ).toEqual([
      "libraries[0].files[1] is saved as `lcd_api.py`, as libraries[0].files[0] is: two files with one name cannot both be on the Pico",
    ]);
  });

  it("are left out when there are none, and a circuit with a supply has none", () => {
    expect(said(changed((data) => (data.libraries = []), "screen-on-i2c"))).toEqual([
      "libraries is empty: leave it out when the script needs none",
    ]);
  });
});

describe("a bar graph's and a resistor array's fields (ADR 0058, ADR 0059)", () => {
  const id = "bar-graph-through-a-resistor-array";
  const placed = (index: number, part: Record<string, unknown>) =>
    changed((data) => ((step(data, index).parts as Record<string, unknown>[])[0] = part), id);
  const graph = (part: Record<string, unknown>) => placed(0, part);
  const array = (part: Record<string, unknown>) => placed(1, part);

  it("takes a bar graph of 2 to 10 segments, in a light's colour, from a column every segment has one from", () => {
    expect(said(graph({ kind: "barGraph", segments: 2, colour: "red", column: 25 }))).toEqual([]);
    expect(said(graph({ kind: "barGraph", segments: 11, colour: "red", column: 15 }))).toContain(
      "steps[0].parts[0].segments is not a whole number from 2 to 10",
    );
    expect(
      said(graph({ kind: "barGraph", segments: 5, colour: "rgb", column: 15 })),
    ).toContainEqual(expect.stringContaining("steps[0].parts[0].colour is not one of"));
    expect(said(graph({ kind: "barGraph", segments: 5, colour: "red", column: 27 }))).toContain(
      "steps[0].parts[0].column is not a column from which every segment has one, from 1 to 30",
    );
    expect(
      said(graph({ kind: "barGraph", segments: 2, colour: "red", column: 25, board: 1 })),
    ).toContain(
      "steps[0].parts[0].board is not 2, the second breadboard, or left out for the first",
    );
  });

  it("takes a resistor array of a value its code can say, its common leg in a row with room for the others", () => {
    expect(said(array({ kind: "resistorArray", ohms: 330, resistors: 2, common: "a24" }))).toEqual(
      [],
    );
    expect(
      said(array({ kind: "resistorArray", ohms: 332, resistors: 2, common: "a24" })),
    ).toContainEqual(
      expect.stringContaining(
        "steps[1].parts[0].ohms is not a value in ohms a resistor array's code",
      ),
    );
    expect(
      said(array({ kind: "resistorArray", ohms: 330, resistors: 1, common: "a24" })),
    ).toContain("steps[1].parts[0].resistors is not a whole number from 2 to 10");
    for (const common of ["a29", "top-25"]) {
      expect(said(array({ kind: "resistorArray", ohms: 330, resistors: 2, common }))).toContain(
        "steps[1].parts[0].common is not a hole in a row with a hole for every resistor's leg to its right, in columns up to 30",
      );
    }
  });
});
