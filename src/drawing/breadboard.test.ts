import { describe, expect, it } from "bun:test";
import { FIXTURE_IDS, FIXTURES } from "../__fixtures__/circuits";
import { widthOf } from "../fonts";
import {
  BREADBOARD_HEIGHT_MM,
  BREADBOARD_WIDTH_MM,
  CHANNEL_Y_MM,
  coveredBy,
  coveredBySlidePotentiometer,
  holeCentre,
  holeOfPin,
  isOnSecondBoard,
  isUnderPico,
  legsOf,
  type Part,
  PICO_ORIGIN_MM,
  parseHole,
  pinOfStrip,
  placementOf,
  printedName,
  type Row,
  rowY,
  stripOf,
  usesSecondBoard,
} from "./breadboard";
import {
  ARCH_LIFT_MM,
  type Breadboard,
  buzzerBoxOf,
  clearTagOf,
  crowdingProblems,
  DISC_MM,
  drawBreadboard,
  formatOhms,
  LCD_MM,
  LIGHT_DEPENDENT_RESISTOR_MM,
  labelEndOf,
  lcdJumperPaths,
  lcdLayoutOf,
  ldrBoxOf,
  leaderOf,
  PHOTOTRANSISTOR_MM,
  PIR_MM,
  phototransistorBoxOf,
  pirJumperPaths,
  pirLayoutOf,
  RESISTOR_ARRAY_MM,
  resistorArrayBoxOf,
  resistorBands,
  SENSOR_MM,
  sensorBoxOf,
  tagOf,
  wirePath,
} from "./breadboard-svg";
import { BOARD_WIDTH_MM, HEADER_PINS } from "./geometry";

describe("a half-size breadboard's holes", () => {
  it("are the ones the board prints, and no others", () => {
    expect(parseHole("a1")).toEqual({ kind: "main", board: 1, row: "a", column: 1 });
    expect(parseHole("j30")).toEqual({ kind: "main", board: 1, row: "j", column: 30 });
    expect(parseHole("top+7")).toEqual({ kind: "rail", board: 1, rail: "top+", column: 7 });
    for (const nonsense of ["k1", "a0", "a31", "A1", "top-6", "top-30", "middle-1", "", "3:a1"]) {
      expect(parseHole(nonsense), nonsense).toBeUndefined();
    }
  });

  it("are the second board's too, the same names after `2:` (scratchpi's ADR 0226)", () => {
    expect(parseHole("2:f5")).toEqual({ kind: "main", board: 2, row: "f", column: 5 });
    expect(parseHole("2:bottom-3")).toEqual({ kind: "rail", board: 2, rail: "bottom-", column: 3 });
    expect(parseHole("2:a31")).toBeUndefined();
    expect(printedName("2:f5")).toBe("f5");
    expect(printedName("f5")).toBe("f5");
  });

  it("stop at column 30, as a full-size board's go on to 63 (ADR 0069)", () => {
    expect(parseHole("a31")).toBeUndefined();
    expect(parseHole("a31", "full")).toEqual({ kind: "main", board: 1, row: "a", column: 31 });
  });

  it("are a board's own: nothing joins the second to the first but a jumper", () => {
    expect(stripOf("2:f5")).toBe(stripOf("2:j5"));
    expect(stripOf("2:f5")).not.toBe(stripOf("f5"));
    expect(stripOf("2:top-1")).not.toBe(stripOf("top-1"));
  });

  it("put the second board on the first one's top edge, column over column", () => {
    expect(holeCentre("2:j5").x).toBe(holeCentre("a5").x);
    expect(holeCentre("2:j5").y).toBeCloseTo(holeCentre("j5").y - BREADBOARD_HEIGHT_MM, 6);
    expect(isUnderPico("2:e10")).toBe(false);
    expect(pinOfStrip("2:a10")).toBeUndefined();
  });

  it("join in fives on each side of the channel, and all along a rail", () => {
    expect(stripOf("a21")).toBe(stripOf("e21"));
    expect(stripOf("e21")).not.toBe(stripOf("f21"));
    expect(stripOf("a21")).not.toBe(stripOf("a22"));
    expect(stripOf("top-1")).toBe(stripOf("top-29"));
    expect(stripOf("top-1")).not.toBe(stripOf("top+1"));
    expect(stripOf("top-1")).not.toBe(stripOf("bottom-1"));
  });
});

describe("the Pico on the breadboard", () => {
  it("has pin 1 in h2 and pin 40 opposite it, the USB to the left", () => {
    expect(holeOfPin(1)).toBe("h2");
    expect(holeOfPin(20)).toBe("h21");
    expect(holeOfPin(21)).toBe("c21");
    expect(holeOfPin(40)).toBe("c2");
  });

  it("reaches every pin from the holes left free in its strip", () => {
    for (const pin of HEADER_PINS) {
      expect(pinOfStrip(holeOfPin(pin.number))).toBe(pin.number);
    }
    // GND on both sides of column 19, which is why every layout grounds its rails there.
    expect(pinOfStrip("a19")).toBe(23);
    expect(pinOfStrip("j19")).toBe(18);
    expect(pinOfStrip("a22")).toBeUndefined();
    expect(pinOfStrip("top-19")).toBeUndefined();
  });

  it("covers its own rows and everything between them, and nothing else", () => {
    expect(isUnderPico("c2")).toBe(true);
    expect(isUnderPico("e10")).toBe(true);
    expect(isUnderPico("h21")).toBe(true);
    for (const free of ["b21", "i21", "e22", "c1", "top-19"]) {
      expect(isUnderPico(free), free).toBe(false);
    }
  });

  it("is drawn with every pin over the hole it is in", () => {
    // The drawing is `geometry.ts`'s portrait board turned a quarter to the left: (x, y)
    // lands at (y, width − x). If a pin misses its hole, the picture is lying.
    for (const pin of HEADER_PINS) {
      const drawn = {
        x: PICO_ORIGIN_MM.x + pin.y,
        y: PICO_ORIGIN_MM.y + BOARD_WIDTH_MM - pin.x,
      };
      const hole = holeCentre(holeOfPin(pin.number));
      expect(drawn.x, `pin ${pin.number}`).toBeCloseTo(hole.x, 9);
      expect(drawn.y, `pin ${pin.number}`).toBeCloseTo(hole.y, 9);
    }
  });
});

describe("a resistor's value", () => {
  it("is written as the bag says it", () => {
    expect(formatOhms(330)).toBe("330 Ω");
    expect(formatOhms(10_000)).toBe("10 kΩ");
    expect(formatOhms(4700)).toBe("4.7 kΩ");
    expect(formatOhms(1_000_000)).toBe("1 MΩ");
  });

  it("is painted in the colour code, four bands and five", () => {
    // 330 Ω: orange, orange, brown, gold — or orange, orange, black, black, brown.
    expect(resistorBands(330)).toEqual({
      four: ["3", "3", "1", "gold"],
      five: ["3", "3", "0", "0", "1"],
    });
    // 10 kΩ: brown, black, orange, gold — or brown, black, black, red, brown.
    expect(resistorBands(10_000)).toEqual({
      four: ["1", "0", "3", "gold"],
      five: ["1", "0", "0", "2", "1"],
    });
  });

  it("refuses a value the bands drawn here cannot say", () => {
    expect(() => resistorBands(47)).toThrow();
    expect(() => resistorBands(4750)).toThrow();
  });
});

describe("a label's leader", () => {
  const left: Part = { kind: "button", button: "left", columns: [23, 25] };
  const right: Part = { kind: "button", button: "right", columns: [27, 29] };

  it("runs a lone button's straight out along the channel", () => {
    const leader = leaderOf(left, [left]);
    expect(leader?.run).toEqual(leader?.dot);
    expect(leader?.run.y).toBe(CHANNEL_Y_MM);
  });

  it("goes over a button further along the channel, never through it (scratchpi's ADR 0097)", () => {
    // Both on the channel, so a straight run from the first would cross the second, and the
    // two leaders would share one line to the margin.
    const lifted = leaderOf(left, [left, right]);
    expect(lifted?.run.y).toBeGreaterThan(rowY("d"));
    expect(lifted?.run.y).toBeLessThan(rowY("e"));
    // It leaves from the button itself, straight above where it runs from.
    expect(lifted?.dot.x).toBe(lifted?.run.x);
    expect(lifted?.dot.y).toBeGreaterThan(rowY("e"));

    // The one further along has nothing in its way.
    expect(leaderOf(right, [left, right])?.run.y).toBe(CHANNEL_Y_MM);
  });

  it("gives each of three buttons in a line a lane of its own, alternating sides (ADR 0026)", () => {
    const first: Part = { kind: "button", button: "first", columns: [22, 24] };
    const second: Part = { kind: "button", button: "second", columns: [25, 27] };
    const third: Part = { kind: "button", button: "third", columns: [28, 30] };
    const line = [first, second, third];
    const [one, two, three] = line.map((button) => leaderOf(button, line));

    // The blocked button nearest the end runs between d and e, from the top of its body...
    expect(two?.run.y).toBeGreaterThan(rowY("d"));
    expect(two?.run.y).toBeLessThan(rowY("e"));
    expect(two?.dot.y).toBeLessThan(CHANNEL_Y_MM);
    // ...the next between f and g, from the bottom of its body, on the channel's other side...
    expect(one?.run.y).toBeGreaterThan(rowY("f"));
    expect(one?.run.y).toBeLessThan(rowY("g"));
    expect(one?.dot.y).toBeGreaterThan(CHANNEL_Y_MM);
    // ...and the last one runs straight along the channel.
    expect(three?.run.y).toBe(CHANNEL_Y_MM);

    // So no two leaders share a line to the margin.
    expect(new Set([one?.run.y, two?.run.y, three?.run.y]).size).toBe(3);
  });

  it("goes a row further out on each side for a fourth and a fifth button (ADR 0026)", () => {
    const line: Part[] = [10, 13, 16, 19, 22].map((column) => ({
      kind: "button",
      button: `at ${column}`,
      columns: [column, column + 2],
    }));
    const runs = line.map((button) => leaderOf(button, line)?.run.y ?? Number.NaN);
    const between = (a: Row, b: Row) => (rowY(a) + rowY(b)) / 2;
    const expected = [
      between("g", "h"),
      between("c", "d"),
      between("f", "g"),
      between("d", "e"),
      CHANNEL_Y_MM,
    ];
    expected.forEach((y, i) => {
      expect(runs[i]).toBeCloseTo(y, 9);
    });
  });
});

describe("the end a label goes past (ADR 0024, ADR 0027)", () => {
  const rgbAt = (first: number, board: "" | "2:"): Part => ({
    kind: "rgbLed",
    led: "rgb",
    power: `${board}f${first}`,
    dataOut: `${board}f${first + 1}`,
    ground: `${board}f${first + 2}`,
    dataIn: `${board}f${first + 3}`,
  });

  it("is the far end for every part on the first board, however near the USB it is, beside a Pico", () => {
    expect(labelEndOf(rgbAt(22, ""))).toBe("far");
    expect(labelEndOf({ kind: "led", led: "red", anode: "a1", cathode: "b1" })).toBe("far");
  });

  it("is the nearer end for a part on the second board, by its middle column", () => {
    expect(labelEndOf(rgbAt(2, "2:"))).toBe("near");
    // Columns 13 to 16: its middle, 14.5, is in the near half.
    expect(labelEndOf(rgbAt(13, "2:"))).toBe("near");
    // Columns 14 to 17: its middle, 15.5, is the board's own, which counts as near.
    expect(labelEndOf(rgbAt(14, "2:"))).toBe("near");
    expect(labelEndOf(rgbAt(15, "2:"))).toBe("far");
    expect(labelEndOf(rgbAt(27, "2:"))).toBe("far");
  });

  it("starts a leader towards the near end on the part's other side", () => {
    const near = rgbAt(2, "2:");
    const far = rgbAt(27, "2:");
    const middleOf = (part: Part) =>
      legsOf(part)
        .map((leg) => holeCentre(leg).x)
        .reduce((sum, x) => sum + x, 0) / 4;
    const towardsNear = leaderOf(near, [near]);
    expect(towardsNear?.end).toBe("near");
    expect(towardsNear?.dot.x).toBeLessThan(middleOf(near));
    const towardsFar = leaderOf(far, [far]);
    expect(towardsFar?.end).toBe("far");
    expect(towardsFar?.dot.x).toBeGreaterThan(middleOf(far));
  });
});

describe("a button on one half of the board (scratchpi's ADR 0154)", () => {
  const up: Part = { kind: "button", button: "up", columns: [28, 30], rows: ["b", "e"] };
  const across: Part = { kind: "button", button: "left", columns: [22, 24] };

  it("has its legs in the rows it names, and across the channel when it names none", () => {
    expect(legsOf(up)).toEqual(["b28", "e28", "b30", "e30"]);
    expect(legsOf(across)).toEqual(["e22", "f22", "e24", "f24"]);
    expect(placementOf(up)).toBe("above");
    expect(placementOf({ ...up, rows: ["g", "j"] })).toBe("below");
    expect(placementOf(across)).toBe("across");
  });

  it("puts both legs of a column in one strip, so only a press joins anything", () => {
    expect(stripOf("b28")).toBe(stripOf("e28"));
    expect(stripOf("b28")).not.toBe(stripOf("b30"));
  });

  it("covers the rows between its legs across all three of its columns, and nothing across", () => {
    expect(coveredBy(up)).toEqual(["c28", "c29", "c30", "d28", "d29", "d30"]);
    if (across.kind === "button") expect(coveredBy(across)).toEqual([]);
  });

  it("is not in the way of a leader along the channel", () => {
    const right: Part = { kind: "button", button: "right", columns: [25, 27] };
    // Up is further along, but above the channel: the right button's leader runs under it.
    expect(leaderOf(right, [right, up])?.run.y).toBe(CHANNEL_Y_MM);
  });
});

describe("a button on the second board (ADR 0028)", () => {
  const second: Part = { kind: "button", button: "b", columns: [10, 12], board: 2 };
  const halfSecond: Part = { ...second, rows: ["b", "e"] } as Part;

  it("has its legs, and the holes under it, on the second board", () => {
    expect(legsOf(second)).toEqual(["2:e10", "2:f10", "2:e12", "2:f12"]);
    if (halfSecond.kind === "button") {
      expect(coveredBy(halfSecond)).toEqual(["2:c10", "2:c11", "2:c12", "2:d10", "2:d11", "2:d12"]);
    }
  });

  it("has its leader leave from where it is drawn, on the second board", () => {
    const leader = leaderOf(second, [second]);
    // Columns 10 to 12 are the second board's near half (ADR 0027).
    expect(leader?.end).toBe("near");
    expect(leader?.dot.y).toBeCloseTo(holeCentre("2:e10").y + (rowY("f") - rowY("e")) / 2, 9);
  });
});

describe("a resistor's value tag", () => {
  const everyLayout = FIXTURE_IDS.map(
    (id) => [id, FIXTURES[id].layout.steps.flatMap((s) => s.parts)] as const,
  );

  it.each(everyLayout)("finds a place clear of everything else on %s", (id, parts) => {
    // Asked on its own, a tag keeps off a Pico that a circuit with a supply does not have (ADR 0032),
    // so a supply's layout is asked as the drawing asks it, with no Pico.
    if (FIXTURES[id].circuit.supply) {
      expect(crowdingProblems(parts, 0, formatOhms, false)).toEqual([]);
      return;
    }
    for (const part of parts) {
      if (part.kind !== "resistor") continue;
      expect(clearTagOf(part, parts), `${part.from} to ${part.to}`).toBeDefined();
    }
  });

  it("stays where it always was on every page without a d-pad, but for one down to a rail", () => {
    // A resistor down to a rail has places of its own past the outer rail (scratchpi's ADR 0166), and
    // since M5 a pull-down goes straight to the rail where a standing board leaves no room beside it.
    let held = 0;
    for (const [id, parts] of everyLayout) {
      if (id === "d-pad" || id === "rgb-led-and-d-pad") continue;
      // With no Pico on the board (ADR 0032), a tag may stand where the Pico would be: asked here,
      // outside a drawing, the Pico is assumed.
      if (FIXTURES[id].circuit.supply) continue;
      // With a Zero, its jumpers come up through the bottom half, and a tag keeps off them, which
      // a Pico's pins in the board never asked of it (ADR 0072, ADR 0073).
      if (FIXTURES[id].circuit.zero) continue;
      // A transistor's case, or a ceramic capacitor's disc, stands where a tag always went, and a tag
      // keeps off it (ADR 0044, ADR 0051).
      if (parts.some((part) => part.kind === "transistor" || part.kind === "ceramic")) continue;
      for (const part of parts) {
        if (part.kind !== "resistor") continue;
        if ([part.from, part.to].some((hole) => /^(?:2:)?(?:top|bottom)/.test(hole))) continue;
        held += 1;
        const a = holeCentre(part.from);
        const b = holeCentre(part.to);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const along = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y);
        const always = along
          ? { x: mid.x, y: mid.y + (mid.y < CHANNEL_Y_MM ? 2.8 : -2.8) }
          : { x: mid.x + 5, y: mid.y };
        expect(tagOf(part, parts), `${id}: ${part.from} to ${part.to}`).toEqual(always);
      }
    }
    expect(held).toBeGreaterThan(3);
  });
});

describe("an RGB LED's page, built on a d-pad's", () => {
  const four = FIXTURES["d-pad"].layout.steps.flatMap((step) => [...step.parts]);
  const rgb = FIXTURES["rgb-led-and-d-pad"].layout.steps.flatMap((step) => [...step.parts]);

  it("starts with every one of the d-pad's parts", () => {
    expect(rgb.slice(0, four.length)).toEqual(four);
  });

  it("puts every resistor's tag where the d-pad's page has it", () => {
    for (const part of four) {
      if (part.kind !== "resistor") continue;
      expect(tagOf(part, rgb), `${part.from} to ${part.to}`).toEqual(tagOf(part, four));
    }
  });

  it("puts the LED and its own jumper on the second board", () => {
    const own = rgb.slice(four.length);
    const led = own.find((part) => part.kind === "rgbLed");
    expect(led && legsOf(led).every(isOnSecondBoard)).toBe(true);
    expect(usesSecondBoard(rgb)).toBe(true);
    expect(usesSecondBoard(four)).toBe(false);
  });
});

describe("a jumper that arches over the board (scratchpi's ADR 0166)", () => {
  const over: Part = { kind: "wire", from: "b21", to: "b28", role: "signal", arch: true };
  const under: Part = { kind: "wire", from: "j18", to: "j25", role: "signal", arch: true };
  const flat: Part = { kind: "wire", from: "a6", to: "top+7", role: "power" };
  const drawing = (parts: Part[]): Breadboard => ({
    parts: parts.map((part) => ({ part, group: "step-1" })),
    tags: [],
    ledColour: () => "red",
    buttonColour: () => "red",
    title: "A breadboard",
    description: "A breadboard.",
  });
  /** The picture's `viewBox`, as left, top, width and height. */
  const viewBox = (svg: string): [number, number, number, number] => {
    const [left = 0, top = 0, width = 0, height = 0] = (/viewBox="([^"]+)"/.exec(svg)?.[1] ?? "")
      .split(" ")
      .map(Number);
    return [left, top, width, height];
  };

  it("leaves its holes and comes back to them, past the edge it is nearer", () => {
    for (const [part, holes] of [
      [over, ["b21", "b28"]],
      [under, ["j18", "j25"]],
    ] as const) {
      if (part.kind !== "wire") continue;
      const path = wirePath(part);
      expect(path[0]).toEqual(holeCentre(holes[0]));
      expect(path.at(-1)).toEqual(holeCentre(holes[1]));
    }
    if (over.kind !== "wire" || under.kind !== "wire") return;
    expect(Math.min(...wirePath(over).map((p) => p.y))).toBeCloseTo(-ARCH_LIFT_MM, 1);
    expect(Math.max(...wirePath(under).map((p) => p.y))).toBeCloseTo(
      BREADBOARD_HEIGHT_MM + ARCH_LIFT_MM,
      1,
    );
  });

  it("is a straight line between its holes when it lies flat", () => {
    if (flat.kind !== "wire") return;
    expect(wirePath(flat)).toEqual([holeCentre("a6"), holeCentre("top+7")]);
  });

  it("grows the picture past the edge it goes over, and leaves one without as it was", () => {
    const [, top, , height] = viewBox(drawBreadboard(drawing([flat])));
    expect(top).toBe(-3);
    expect(height).toBeCloseTo(BREADBOARD_HEIGHT_MM + 6, 3);

    const [, overTop, , overHeight] = viewBox(drawBreadboard(drawing([flat, over])));
    expect(overTop).toBeLessThan(-ARCH_LIFT_MM);
    expect(overHeight).toBeCloseTo(height + (-3 - overTop), 3);

    const [, underTop, , underHeight] = viewBox(drawBreadboard(drawing([flat, under])));
    expect(underTop).toBe(-3);
    expect(underTop + underHeight).toBeGreaterThan(BREADBOARD_HEIGHT_MM + ARCH_LIFT_MM);
  });

  it("is drawn as a curve over every jumper that lies flat", () => {
    // Listed first, and drawn last: an arch is over every jumper that lies flat.
    const svg = drawBreadboard(drawing([over, flat]));
    const a6 = holeCentre("a6");
    const b21 = holeCentre("b21");
    const flatAt = svg.indexOf(`<line x1="${a6.x}" y1="${a6.y}"`);
    const archAt = svg.indexOf(`<path d="M${b21.x} ${b21.y} C`);
    expect(flatAt).toBeGreaterThan(0);
    expect(archAt).toBeGreaterThan(flatAt);
  });

  it("keeps a value tag clear of itself and of its shadow", () => {
    // Under the bottom arch, GP15's pull-down has room for its tag only inside the arch, past
    // the bottom + rail, under where the resistor ends.
    const parts = FIXTURES["d-pad"].layout.steps.flatMap((step) => step.parts);
    const pullDown = parts.find((p) => p.kind === "resistor" && p.from === "j21");
    if (pullDown?.kind !== "resistor") throw new Error("no pull-down on GP15");
    const tag = clearTagOf(pullDown, parts);
    expect(tag?.y).toBeGreaterThan(holeCentre("bottom+22").y);
    expect(Math.abs((tag?.x ?? 0) - holeCentre("bottom-22").x)).toBeLessThanOrEqual(3);
  });
});

describe("a light's leader, lifted over the cases and cans in its way (ADR 0047)", () => {
  const parts = FIXTURES["two-lights-flashing"].layout.steps.flatMap((step) => [...step.parts]);
  const lights = parts.filter((part) => part.kind === "led");
  const [green, blue] = lights;

  it("rises from the top of its lens to the lane between d and e, over every one of them", () => {
    if (!green) throw new Error("No green light");
    const leader = leaderOf(green, lights, parts);
    expect(leader?.run.y).toBe((rowY("d") + rowY("e")) / 2);
    expect(leader?.dot.x).toBe(leader?.run.x);
  });

  it("runs straight where nothing stands in its way, as it always has", () => {
    if (!blue) throw new Error("No blue light");
    expect(leaderOf(blue, lights, parts)).toEqual(leaderOf(blue, lights));
    expect(leaderOf(blue, lights, parts)?.run).toEqual(leaderOf(blue, lights, parts)?.dot);
  });
});

describe("a diode, lying as a resistor does (ADR 0040, ADR 0049)", () => {
  const parts = FIXTURES["lights-kept-apart-by-diodes"].layout.steps.flatMap((step) => [
    ...step.parts,
  ]);
  const diodes = parts.filter((part) => part.kind === "diode");
  const drawn = (part: Part, orientation: 0 | 90 = 0) =>
    drawBreadboard({
      orientation,
      parts: [{ part, group: "step-1" }],
      tags: [],
      supply: { rails: "bottom", label: "4.5 V", group: "supply" },
      ledColour: () => "red",
      buttonColour: () => "red",
      title: "A diode",
      description: "A diode.",
    });

  it("is drawn in its model's case, orange glass for a 1N4148 and black for a 1N4007", () => {
    const [rectifier, signal] = diodes;
    if (!rectifier || !signal) throw new Error("No diodes");
    expect(drawn(signal)).toContain("var(--color-diode-glass-band)");
    expect(drawn(signal)).not.toContain("var(--color-diode-black)");
    expect(drawn(rectifier)).toContain("var(--color-diode-black-band)");
    expect(drawn(rectifier)).not.toContain("var(--color-diode-glass)");
  });

  it("has its band at its cathode's end, whichever way it lies", () => {
    for (const diode of diodes) {
      // Drawn along +x from its anode to its cathode, the band is on the +x side of its middle.
      const band =
        /<rect x="([\d.-]+)" y="[\d.-]+" width="[\d.]+" height="[\d.]+" fill="var\(--color-diode-(?:glass|black)-band\)"/.exec(
          drawn(diode),
        );
      expect(Number(band?.[1])).toBeGreaterThan(0);
      const turn = /<g transform="translate\(([\d.]+) [\d.]+\) rotate\(([\d.-]+)\)">/.exec(
        drawn(diode),
      );
      const along =
        diode.kind === "diode" ? holeCentre(diode.cathode).x - holeCentre(diode.anode).x : 0;
      expect(Math.cos((Number(turn?.[2]) * Math.PI) / 180) * along).toBeGreaterThan(0);
    }
  });

  it("prints its model on a tag, upright at every quarter turn, as a resistor's value is", () => {
    for (const diode of diodes) {
      if (diode.kind !== "diode") continue;
      expect(drawn(diode)).toContain(`>${diode.model}</text>`);
      expect(drawn(diode, 90)).toContain(`>${diode.model}</text></g>`);
    }
    // Asked as the drawing asks, with no Pico on a circuit with a supply: every tag has a place.
    for (const turn of [0, 90, 180, 270] as const) {
      expect(crowdingProblems(parts, turn, formatOhms, false)).toEqual([]);
    }
  });
});

describe("a light's leader, lifted over the lights and buttons in its way (ADR 0050)", () => {
  const parts = FIXTURES["lights-kept-apart-by-diodes"].layout.steps.flatMap((step) => [
    ...step.parts,
  ]);
  const labelled = parts.filter((part) => part.kind === "led" || part.kind === "button");
  const led = (id: string) => parts.find((part) => part.kind === "led" && part.led === id) as Part;
  const button = (id: string) =>
    parts.find((part) => part.kind === "button" && part.button === id) as Part;
  const lane = (part: Part) => leaderOf(part, labelled, parts)?.run.y;

  it("rises from the top of its lens, over the lights and buttons between it and its label", () => {
    for (const id of ["red", "orange"]) {
      const leader = leaderOf(led(id), labelled, parts);
      expect(leader?.dot.x).toBe(leader?.run.x);
      expect(leader?.dot.y).toBeGreaterThan(leader?.run.y ?? Number.POSITIVE_INFINITY);
    }
  });

  it("gives each one a lane of its own, above a blocked button's, the light further from the end higher", () => {
    const [red, orange, left] = [lane(led("red")), lane(led("orange")), lane(button("left"))];
    expect(left).toBe((rowY("d") + rowY("e")) / 2);
    expect(orange).toBe((rowY("c") + rowY("d")) / 2);
    expect(red).toBe((rowY("b") + rowY("c")) / 2);
  });

  it("runs straight where nothing stands in its way, as it always has", () => {
    const blue = leaderOf(led("blue"), labelled, parts);
    expect(blue?.run).toEqual(blue?.dot);
    expect(leaderOf(button("right"), labelled, parts)?.run.y).toBe(CHANNEL_Y_MM);
  });
});

describe("a ceramic capacitor, standing as a disc (ADR 0040, ADR 0051)", () => {
  const parts = FIXTURES["capacitor-timed-by-two-pins"].layout.steps.flatMap((step) => [
    ...step.parts,
  ]);
  const disc = parts.find((part) => part.kind === "ceramic") as Part;
  const drawn = (orientation: 0 | 90 | 180 | 270) =>
    drawBreadboard({
      orientation,
      parts: [{ part: disc, group: "step-1" }],
      tags: [],
      ledColour: () => "red",
      buttonColour: () => "red",
      title: "A capacitor",
      description: "A capacitor.",
    });

  it("prints its value, its number over its unit as a can's, the same in every language, upright at every quarter turn", () => {
    expect(drawn(0)).toContain(">47</text>");
    expect(drawn(0)).toContain(">nF</text>");
    expect(drawn(0)).not.toContain(">473<");
    for (const turn of [90, 180, 270] as const) {
      expect(drawn(turn)).toContain(`rotate(${-turn} `);
      expect(drawn(turn)).toContain(">nF</text></g>");
    }
  });

  it("prints a long number smaller, to cross the disc", () => {
    const sizeOf = (nanofarads: number): number => {
      const svg = drawBreadboard({
        orientation: 0,
        parts: [{ part: { ...disc, nanofarads } as Part, group: "step-1" }],
        tags: [],
        ledColour: () => "red",
        buttonColour: () => "red",
        title: "A capacitor",
        description: "A capacitor.",
      });
      return Number(svg.match(new RegExp(`font-size="([\\d.]+)"[^>]*>${nanofarads}<`))?.[1]);
    };
    expect(sizeOf(100)).toBe(1.55);
    expect(sizeOf(0.022)).toBeLessThan(1.55);
    expect(widthOf("0.022", sizeOf(0.022), 900)).toBeLessThanOrEqual(DISC_MM.number + 0.001);
  });

  it("stands over the rows above its legs, which a value tag keeps off", () => {
    expect(drawn(0)).toContain("var(--color-ceramic)");
    for (const turn of [0, 90, 180, 270] as const) {
      expect(crowdingProblems(parts, turn)).toEqual([]);
    }
  });
});

describe("a slide switch, standing on its three legs (ADR 0052)", () => {
  const parts = FIXTURES["lights-chosen-by-a-slide-switch"].layout.steps.flatMap((step) => [
    ...step.parts,
  ]);
  const slide = parts.find((part) => part.kind === "slideSwitch") as Extract<
    Part,
    { kind: "slideSwitch" }
  >;
  const drawn = (orientation: 0 | 90 | 180 | 270) =>
    drawBreadboard({
      orientation,
      parts: [{ part: slide, group: "step-1" }],
      tags: [],
      supply: { rails: "bottom", label: "3 V", group: "supply" },
      ledColour: () => "red",
      buttonColour: () => "red",
      title: "A slide switch",
      description: "A slide switch.",
    });

  it("draws its shell, its base and its slide, the slide towards its left leg", () => {
    const svg = drawn(0);
    for (const token of ["slide-switch", "slide-switch-base", "slide-switch-slide"]) {
      expect(svg).toContain(`var(--color-${token})`);
    }
    const at =
      /<rect x="([\d.-]+)" y="[\d.-]+" width="([\d.]+)" height="[\d.]+" rx="0.35" fill="var\(--color-slide-switch-slide\)"/.exec(
        svg,
      );
    const middle = Number(at?.[1]) + Number(at?.[2]) / 2;
    expect(middle).toBeLessThan(holeCentre(slide.middle).x);
    expect(middle).toBeGreaterThan(holeCentre(slide.left).x - 1);
  });

  it("stands over the rows above its legs, which a value tag keeps off at every quarter turn", () => {
    for (const turn of [0, 90, 180, 270] as const) {
      expect(crowdingProblems(parts, turn, formatOhms, false)).toEqual([]);
    }
  });
});

describe("a slide potentiometer, lying across both breadboards (ADR 0053)", () => {
  const parts = FIXTURES["slide-potentiometer-read-by-an-analogue-pin"].layout.steps.flatMap(
    (step) => [...step.parts],
  );
  const potentiometer = parts.find((part) => part.kind === "slidePotentiometer") as Extract<
    Part,
    { kind: "slidePotentiometer" }
  >;
  const drawn = (orientation: 0 | 90 | 180 | 270) =>
    drawBreadboard({
      orientation,
      parts: [{ part: potentiometer, group: "step-1" }],
      tags: [],
      ledColour: () => "red",
      buttonColour: () => "red",
      title: "A slide potentiometer",
      description: "A slide potentiometer.",
    });

  it("draws both breadboards, and its body, slot and knob between its legs", () => {
    expect(usesSecondBoard(parts)).toBe(true);
    const svg = drawn(0);
    for (const token of [
      "slide-potentiometer",
      "slide-potentiometer-slot",
      "slide-potentiometer-knob",
      "slide-potentiometer-ink",
    ]) {
      expect(svg).toContain(`var(--color-${token})`);
    }
  });

  it("prints its value as a resistor's tag writes it, upright at every quarter turn", () => {
    expect(drawn(0)).toContain(">10 kΩ</text>");
    for (const turn of [90, 180, 270] as const) {
      expect(drawn(turn)).toContain(`rotate(${-turn} `);
      expect(drawn(turn)).toContain(">10 kΩ</text></g>");
    }
  });

  it("covers the holes between its legs, across its three columns, and no others", () => {
    const covered = coveredBySlidePotentiometer(potentiometer);
    expect(covered).toContain("2:g10");
    expect(covered).toContain("top+10");
    expect(covered).toContain("2:bottom-9");
    expect(covered).not.toContain("a9");
    expect(covered).not.toContain("b9");
    expect(covered).not.toContain("2:e9");
    expect(covered).not.toContain("b8");
    expect(covered).not.toContain("b12");
  });
});

describe("a DHT20 temperature sensor standing in the board (ADR 0063)", () => {
  const parts = FIXTURES["sensor-on-i2c"].layout.steps.flatMap((step) => [...step.parts]);
  const sensor = parts.find((part) => part.kind === "temperatureSensor");
  if (sensor?.kind !== "temperatureSensor") throw new Error("The sensor's test circuit has none");
  const drawn = (orientation: 0 | 90 | 180 | 270) =>
    drawBreadboard({
      orientation,
      parts: [{ part: sensor, group: "step-1" }],
      tags: [],
      ledColour: () => "red",
      buttonColour: () => "red",
      title: "A temperature sensor",
      description: "A temperature sensor.",
    });

  it("stands over the rows above its legs, at its size, centred on them", () => {
    const box = sensorBoxOf(sensor);
    expect(box.w).toBe(SENSOR_MM.width);
    expect(box.h).toBe(SENSOR_MM.height);
    expect(box.x + box.w / 2).toBeCloseTo(
      (holeCentre(sensor.power).x + holeCentre(sensor.clock).x) / 2,
      6,
    );
    expect(box.y + box.h).toBeCloseTo(rowY("f") - SENSOR_MM.lift, 6);
    // Over the channel and rows e to b, and short of row a.
    expect(box.y).toBeLessThan(rowY("b"));
    expect(box.y).toBeGreaterThan(rowY("a"));
  });

  it("lays its face out upright at every quarter turn, every word and slot inside its case", () => {
    const box = sensorBoxOf(sensor);
    const centre = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    for (const turn of [0, 90, 180, 270] as const) {
      const svg = drawn(turn);
      const part = svg.slice(svg.indexOf('data-kind="temperatureSensor"'));
      const face =
        turn === 0
          ? part
          : part.slice(part.indexOf(`<g transform="rotate(${-turn} `), part.indexOf("</g></g>"));
      const across = turn % 180 !== 0;
      const [w, h] = across ? [box.h, box.w] : [box.w, box.h];
      const inside = (x: number, y: number) =>
        x > centre.x - w / 2 &&
        x < centre.x + w / 2 &&
        y > centre.y - h / 2 &&
        y < centre.y + h / 2;
      const words = [...face.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"[^>]*>([^<]+)<\/text>/g)];
      expect(words.map((m) => m[3])).toEqual(["DHT20", "VDD", "SDA", "GND", "SCL"]);
      for (const [, x, y] of words) expect(inside(Number(x), Number(y))).toBe(true);
      const slots = [
        ...face.matchAll(
          /<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)" rx="0.2" fill="var\(--color-temperature-sensor-grille\)"/g,
        ),
      ];
      expect(slots).toHaveLength(20);
      for (const [, x, y, sw, sh] of slots) {
        expect(inside(Number(x), Number(y))).toBe(true);
        expect(inside(Number(x) + Number(sw), Number(y) + Number(sh))).toBe(true);
      }
    }
  });
});

describe("a light sensor standing in the board (ADR 0064, ADR 0065)", () => {
  const partOf = (id: "light-dependent-resistor-read" | "phototransistor-read") =>
    FIXTURES[id].layout.steps.flatMap((step) => [...step.parts]);
  const ldr = partOf("light-dependent-resistor-read").find(
    (part) => part.kind === "lightDependentResistor",
  );
  const pt = partOf("phototransistor-read").find((part) => part.kind === "phototransistor");
  if (ldr?.kind !== "lightDependentResistor" || pt?.kind !== "phototransistor") {
    throw new Error("The light sensors' test circuits have none");
  }

  it("stands a light-dependent resistor's disc over the two rows above its legs, centred on them", () => {
    const box = ldrBoxOf(ldr);
    const { radius, lift } = LIGHT_DEPENDENT_RESISTOR_MM;
    expect(box.w).toBeCloseTo(2 * radius, 6);
    expect(box.x + box.w / 2).toBeCloseTo((holeCentre(ldr.from).x + holeCentre(ldr.to).x) / 2, 6);
    expect(box.y + box.h).toBeCloseTo(rowY("e") - lift, 6);
    // Over rows d and c, and short of row b, where the example's wire ends.
    expect(box.y).toBeLessThan(rowY("c"));
    expect(box.y).toBeGreaterThan(rowY("b") + 0.5);
  });

  it("stands a phototransistor's case over the two rows above its legs, short of the third", () => {
    const box = phototransistorBoxOf(pt);
    expect(box.w).toBe(PHOTOTRANSISTOR_MM.rim);
    expect(box.x + box.w / 2).toBeCloseTo(
      (holeCentre(pt.collector).x + holeCentre(pt.emitter).x) / 2,
      6,
    );
    expect(box.y + box.h).toBeCloseTo(rowY("e") - PHOTOTRANSISTOR_MM.lift, 6);
    expect(box.y).toBeLessThan(rowY("c"));
    expect(box.y).toBeGreaterThan(rowY("b") + 0.5);
  });

  it("prints nothing on either, so nothing on them needs turning upright", () => {
    for (const part of [ldr, pt]) {
      const svg = drawBreadboard({
        orientation: 90,
        parts: [{ part, group: "step-1" }],
        tags: [],
        ledColour: () => "red",
        buttonColour: () => "red",
        title: "A light sensor",
        description: "A light sensor.",
      });
      const drawn = svg.slice(svg.indexOf(`data-kind="${part.kind}"`));
      expect(drawn.slice(0, drawn.indexOf("</g>"))).not.toContain("<text");
    }
  });
});

describe("a DIP switch across the channel (ADR 0054)", () => {
  const parts = FIXTURES["switches-read-by-pull-ups"].layout.steps.flatMap((step) => [
    ...step.parts,
  ]);
  const dip = parts.find((part) => part.kind === "dipSwitch") as Part;
  const drawn = (orientation: 0 | 90 | 180 | 270) =>
    drawBreadboard({
      orientation,
      parts: [{ part: dip, group: "step-1" }],
      tags: [],
      ledColour: () => "red",
      buttonColour: () => "red",
      title: "A DIP switch",
      description: "A DIP switch.",
    });

  it("has its legs in rows e and f, switch by switch from its first column", () => {
    expect(legsOf(dip)).toEqual(["e22", "f22", "e23", "f23"]);
    expect(legsOf({ kind: "dipSwitch", switches: 2, column: 5, board: 2 })).toEqual([
      "2:e5",
      "2:f5",
      "2:e6",
      "2:f6",
    ]);
  });

  it("prints ON and each switch's number, upright at every quarter turn", () => {
    for (const word of ["ON", "1", "2"]) expect(drawn(0)).toContain(`>${word}</text>`);
    for (const turn of [90, 180, 270] as const) {
      for (const word of ["ON", "1", "2"]) expect(drawn(turn)).toContain(`>${word}</text></g>`);
    }
  });

  it("draws each slide off, at the end of its window away from ON", () => {
    const slides = [
      ...drawn(0).matchAll(
        /<rect x="[\d.-]+" y="([\d.-]+)" width="[\d.]+" height="[\d.]+" rx="0.15" fill="var\(--color-dip-switch-slide\)"/g,
      ),
    ];
    expect(slides).toHaveLength(2);
    for (const slide of slides) expect(Number(slide[1])).toBeGreaterThan(CHANNEL_Y_MM);
  });
});

describe("a motion sensor beside the board, on its jumpers (ADR 0056)", () => {
  type Pir = Extract<Part, { kind: "pir" }>;
  const top: Pir = {
    kind: "pir",
    name: "motion sensor",
    power: "a2",
    output: "a13",
    ground: "a14",
  };
  const bottom: Pir = {
    kind: "pir",
    name: "motion sensor",
    power: "j10",
    output: "bottom-13",
    ground: "i14",
  };
  const drawing = (parts: Part[]): Breadboard => ({
    parts: parts.map((part) => ({ part, group: "step-1" })),
    tags: [],
    ledColour: () => "red",
    buttonColour: () => "red",
    title: "A breadboard",
    description: "A breadboard.",
  });
  const near = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y);

  it("lies past the top edge for holes above the channel, its pins down, VCC, OUT and GND", () => {
    const layout = pirLayoutOf(top);
    expect(layout.side).toBe("top");
    expect(layout.box.y + layout.box.h).toBe(-PIR_MM.gap);
    expect(layout.edge).toBe(-PIR_MM.gap);
    expect(layout.pins.map((pin) => pin.label)).toEqual(["VCC", "OUT", "GND"]);
    // Its middle over its holes', and its header wider than life, so each name has room.
    const middle = (holeCentre("a2").x + holeCentre("a13").x + holeCentre("a14").x) / 3;
    expect(layout.box.x + layout.box.w / 2).toBeCloseTo(middle, 6);
    expect((layout.pins[1]?.x ?? 0) - (layout.pins[0]?.x ?? 0)).toBeCloseTo(PIR_MM.pitch, 6);
  });

  it("lies past the bottom edge for holes below it, turned round, so its pins read GND first", () => {
    const layout = pirLayoutOf(bottom);
    expect(layout.side).toBe("bottom");
    expect(layout.box.y).toBe(BREADBOARD_HEIGHT_MM + PIR_MM.gap);
    expect(layout.pins.map((pin) => pin.label)).toEqual(["GND", "OUT", "VCC"]);
  });

  it("stays within the board's length, clear of the Pico's cable and the labels", () => {
    const left = pirLayoutOf({ ...top, output: "a3", ground: "a4" }).box;
    expect(left.x).toBe(0);
    const right = pirLayoutOf({ ...top, power: "a28", output: "a29", ground: "a30" }).box;
    expect(right.x + right.w).toBeCloseTo(BREADBOARD_WIDTH_MM, 6);
  });

  it("runs each jumper from its pin's plug to its hole", () => {
    const layout = pirLayoutOf(top);
    const paths = pirJumperPaths(top);
    expect(paths.map((path) => path.at(-1))).toEqual(
      ["a2", "a13", "a14"].map((hole) => holeCentre(hole)),
    );
    for (const [index, pin] of layout.pins.entries()) {
      expect(paths[index]?.[0]).toEqual({ x: pin.x, y: layout.edge + PIR_MM.plug.length });
    }
  });

  it("is drawn with its pins' names, its jumpers in the colours of what they carry, inside the picture", () => {
    const svg = drawBreadboard(drawing([top]));
    for (const name of ["VCC", "OUT", "GND"]) expect(svg).toContain(`>${name}</text>`);
    for (const role of ["power", "signal", "ground"]) {
      expect(svg).toContain(`stroke="var(--color-wire-${role})"`);
    }
    const [, y] = (/viewBox="([^"]+)"/.exec(svg)?.[1] ?? "").split(" ").map(Number);
    expect(y).toBeLessThan(pirLayoutOf(top).box.y);
  });

  it("keeps a value tag off its jumpers", () => {
    // A resistor whose tag would first go below it, across the sensor's OUT jumper coming down to d25.
    const resistor: Part = { kind: "resistor", ohms: 330, from: "b22", to: "b30" };
    const sensor: Pir = {
      kind: "pir",
      name: "motion sensor",
      power: "a2",
      output: "d25",
      ground: "a3",
    };
    const alone = clearTagOf(resistor, [resistor]);
    const beside = clearTagOf(resistor, [resistor, sensor]);
    if (!alone || !beside) throw new Error("no clear place for the tag");
    const out = pirJumperPaths(sensor)[1] ?? [];
    const nearest = (at: { x: number; y: number }) =>
      Math.min(...out.map((point) => near(point, at)));
    // Half a tag's width, 330 Ω on one line, is more than 3 mm.
    expect(nearest(alone)).toBeLessThan(3);
    expect(beside).not.toEqual(alone);
    expect(nearest(beside)).toBeGreaterThan(3);
  });

  it("is refused lying on another past the same edge, at every quarter turn", () => {
    const other: Pir = {
      kind: "pir",
      name: "motion sensor",
      power: "a5",
      output: "a16",
      ground: "a19",
    };
    for (const orientation of [0, 90, 180, 270] as const) {
      expect(crowdingProblems([top, other], orientation)).toEqual([
        "the motion sensor with its OUT in a13 is on the motion sensor with its OUT in a16",
      ]);
    }
    expect(crowdingProblems([top, bottom], 0)).toEqual([]);
  });

  it("has its callout leave its own board, past the breadboard's edge, being named (ADR 0057)", () => {
    const leader = leaderOf(top, [top], [top]);
    const { box } = pirLayoutOf(top);
    expect(leader?.dot).toEqual({ x: box.x + box.w + 0.2, y: box.y + box.h / 2 });
    expect(leader?.end).toBe("far");
  });

  it("has its pins 2.54 mm apart, as they are, and each one's name clear of the next", () => {
    expect(PIR_MM.pitch).toBe(2.54);
    const gaps = ["VCC", "OUT", "GND"].map((name) => widthOf(name, PIR_MM.print, 800));
    for (const [a, b] of [
      [gaps[0], gaps[1]],
      [gaps[1], gaps[2]],
    ] as const) {
      expect(PIR_MM.pitch - ((a ?? 0) + (b ?? 0)) / 2).toBeGreaterThan(0.15);
    }
    // Upright on a standing board, the widest name fits across the strip it is printed on.
    expect(Math.max(...gaps)).toBeLessThan(PIR_MM.strip - 0.3);
  });
});

describe("a character LCD along the board, its jumpers round its end (ADR 0061)", () => {
  type Lcd = Extract<Part, { kind: "lcd" }>;
  const bottom: Lcd = {
    kind: "lcd",
    name: "LCD",
    ground: "j19",
    power: "j23",
    data: "j20",
    clock: "j21",
  };
  const top: Lcd = {
    kind: "lcd",
    name: "LCD",
    ground: "a19",
    power: "a2",
    data: "a16",
    clock: "a15",
  };
  const drawing = (parts: Part[]): Breadboard => ({
    parts: parts.map((part) => ({ part, group: "step-1" })),
    tags: [],
    ledColour: () => "red",
    buttonColour: () => "red",
    title: "A breadboard",
    description: "A breadboard.",
  });

  it("lies along the board past the edge its holes are on, its far end with the board's, never turned round", () => {
    const below = lcdLayoutOf(bottom);
    expect(below.side).toBe("bottom");
    expect(below.box).toEqual({
      x: BREADBOARD_WIDTH_MM - LCD_MM.width,
      y: BREADBOARD_HEIGHT_MM + LCD_MM.gap,
      w: LCD_MM.width,
      h: LCD_MM.height,
    });
    const above = lcdLayoutOf(top);
    expect(above.side).toBe("top");
    expect(above.box.y + above.box.h).toBe(-LCD_MM.gap);
    // Its backpack's pins read GND, VCC, SDA and SCL from the top, past either edge.
    for (const layout of [below, above]) {
      expect(layout.pins.map((pin) => pin.label)).toEqual(["GND", "VCC", "SDA", "SCL"]);
      const ys = layout.pins.map((pin) => pin.y);
      for (let i = 1; i < ys.length; i++) {
        expect((ys[i] ?? 0) - (ys[i - 1] ?? 0)).toBeCloseTo(LCD_MM.pitch, 6);
      }
    }
  });

  it("runs each jumper from its plug, past the left-hand end, to its hole", () => {
    const layout = lcdLayoutOf(bottom);
    const paths = lcdJumperPaths(bottom);
    expect(paths.map((path) => path.at(-1))).toEqual(
      ["j19", "j23", "j20", "j21"].map((hole) => holeCentre(hole)),
    );
    const end = layout.box.x - LCD_MM.header - LCD_MM.plug.length;
    for (const [index, pin] of layout.pins.entries()) {
      expect(paths[index]?.[0]).toEqual({ x: end, y: pin.y });
    }
    // Every turn is past the Pico's cable's end of the picture, which reaches 14 mm past the board.
    for (const path of paths) for (const point of path) expect(point.x).toBeGreaterThan(-12);
  });

  it("keeps its lanes in its holes' order, so that no jumper crosses another over the board", () => {
    const paths = lcdJumperPaths(bottom);
    // Each jumper's lane is the y it runs along, between the board and the LCD.
    const lanes = paths.map((path) => ({ lane: path[2]?.y ?? 0, hole: path.at(-1)?.x ?? 0 }));
    const byHole = [...lanes].sort((a, b) => a.hole - b.hole);
    for (let i = 1; i < byHole.length; i++) {
      // The nearer a jumper's hole to the near end, the nearer the board its lane.
      expect(byHole[i]?.lane ?? 0).toBeGreaterThan(byHole[i - 1]?.lane ?? 0);
    }
    for (const { lane } of lanes) {
      expect(lane).toBeGreaterThan(BREADBOARD_HEIGHT_MM);
      expect(lane).toBeLessThan(BREADBOARD_HEIGHT_MM + LCD_MM.gap - 1);
    }
  });

  it("is drawn with its pins' names, its SDA jumper blue, inside the picture", () => {
    const svg = drawBreadboard(drawing([bottom]));
    for (const name of ["GND", "VCC", "SDA", "SCL"]) expect(svg).toContain(`>${name}</text>`);
    for (const colour of ["wire-power", "wire-signal", "wire-ground", "wire-data"]) {
      expect(svg).toContain(`stroke="var(--color-${colour})"`);
    }
    const [x, y, w, h] = (/viewBox="([^"]+)"/.exec(svg)?.[1] ?? "").split(" ").map(Number);
    const { box } = lcdLayoutOf(bottom);
    expect((y ?? 0) + (h ?? 0)).toBeGreaterThan(box.y + box.h);
    expect(x).toBeLessThan(
      Math.min(
        ...lcdJumperPaths(bottom)
          .flat()
          .map((point) => point.x),
      ),
    );
    expect(w).toBeGreaterThan(0);
  });

  it("has its pins' names clear of each other at every quarter turn, and of its screen's frame", () => {
    const widths = ["GND", "VCC", "SDA", "SCL"].map((name) => widthOf(name, LCD_MM.print, 800));
    // Standing, the names sit side by side, a pitch apart.
    for (let i = 1; i < widths.length; i++) {
      expect(LCD_MM.pitch - ((widths[i] ?? 0) + (widths[i - 1] ?? 0)) / 2).toBeGreaterThan(0.15);
    }
    // Lying, each fits between its board's end and the frame.
    const margin = (LCD_MM.width - LCD_MM.bezel.width) / 2;
    expect(Math.max(...widths)).toBeLessThan(margin - 0.6);
  });

  it("is refused lying on a motion sensor past the same edge, at every quarter turn", () => {
    const sensor: Part = {
      kind: "pir",
      name: "motion sensor",
      power: "bottom+3",
      output: "j5",
      ground: "bottom-4",
    };
    for (const orientation of [0, 90, 180, 270] as const) {
      expect(crowdingProblems([bottom, sensor], orientation)).toEqual([
        "the LCD with its SDA in j20 is on the motion sensor with its OUT in j5",
      ]);
    }
    expect(crowdingProblems([bottom], 0)).toEqual([]);
  });

  it("has its callout leave its own board, being named (ADR 0057)", () => {
    const { box } = lcdLayoutOf(bottom);
    expect(leaderOf(bottom, [bottom], [bottom])?.dot).toEqual({
      x: box.x + box.w + 0.2,
      y: box.y + box.h / 2,
    });
  });
});

describe("a bar graph across the channel and a resistor array standing over its cathodes (ADR 0058, ADR 0059)", () => {
  const parts = FIXTURES["bar-graph-through-a-resistor-array"].layout.steps.flatMap((step) => [
    ...step.parts,
  ]);
  const graph = parts.find((part) => part.kind === "barGraph") as Part;
  const array = parts.find((part) => part.kind === "resistorArray") as Extract<
    Part,
    { kind: "resistorArray" }
  >;
  const drawn = (orientation: 0 | 90 | 180 | 270) =>
    drawBreadboard({
      orientation,
      parts: [
        { part: graph, group: "step-1" },
        { part: array, group: "step-2" },
      ],
      tags: [],
      ledColour: () => "red",
      buttonColour: () => "red",
      title: "A bar graph",
      description: "A bar graph.",
    });

  it("has the bar graph's anodes in row f and its cathodes in row e, segment by segment", () => {
    expect(legsOf(graph)).toEqual(["f25", "e25", "f26", "e26"]);
    expect(legsOf({ kind: "barGraph", segments: 2, colour: "red", column: 5, board: 2 })).toEqual([
      "2:f5",
      "2:e5",
      "2:f6",
      "2:e6",
    ]);
  });

  it("has the array's common leg first and its resistors' legs to its right, on its board", () => {
    expect(legsOf(array)).toEqual(["a24", "a25", "a26"]);
    expect(legsOf({ kind: "resistorArray", ohms: 330, resistors: 2, common: "2:d14" })).toEqual([
      "2:d14",
      "2:d15",
      "2:d16",
    ]);
  });

  it("cuts the corner of its body on its cathodes' side, as a real one's flat corner is", () => {
    const outline =
      /<path d="M([\d.-]+) ([\d.-]+)H[\d.-]+V[\d.-]+H([\d.-]+)V([\d.-]+)Z" fill="var\(--color-bar-graph\)"/.exec(
        drawn(0),
      );
    expect(outline).not.toBeNull();
    const [, startX, top, left, cutY] = (outline ?? []).map(Number) as number[];
    // The cut runs from the left edge, below the top, to the top edge, right of the left: by the
    // cathodes in row e, above the channel.
    expect(startX).toBeGreaterThan(left as number);
    expect(cutY).toBeGreaterThan(top as number);
    expect(top).toBeLessThan(CHANNEL_Y_MM);
  });

  it("draws each segment dark, lit only by the test step's glow", () => {
    expect([
      ...drawn(0).matchAll(/class="glow" rx="0.15" fill="var\(--color-led-red\)"/g),
    ]).toHaveLength(2);
  });

  it("prints the array's code upright at every quarter turn, across the narrower side of its body", () => {
    expect(drawn(0)).toContain(">A331</text>");
    for (const turn of [90, 180, 270] as const) expect(drawn(turn)).toContain(">A331</text></g>");
    const box = resistorArrayBoxOf(array);
    expect(widthOf("A331", RESISTOR_ARRAY_MM.print, 900)).toBeLessThan(Math.min(box.w, box.h) - 1);
  });

  it("stands the array over the two rows above its legs, and no further", () => {
    const box = resistorArrayBoxOf(array);
    const hole = holeCentre("a24");
    expect(box.y + box.h).toBeLessThan(hole.y);
    expect(box.y).toBeGreaterThan(hole.y - 3 * 2.54);
  });
});

describe("a buzzer standing in the board (ADR 0068)", () => {
  const buzzer: Part = { kind: "buzzer", buzzer: "buzzer", plus: "f5", minus: "f8" };
  if (buzzer.kind !== "buzzer") throw new Error("Not a buzzer");

  it("stands over the channel and the rows above its legs, centred on them", () => {
    const box = buzzerBoxOf(buzzer);
    expect(box.x + box.w / 2).toBeCloseTo(
      (holeCentre(buzzer.plus).x + holeCentre(buzzer.minus).x) / 2,
      6,
    );
    // Short of row f, its legs' row, and over the channel and row e, up to row d.
    expect(box.y + box.h).toBeLessThan(rowY("f"));
    expect(box.y).toBeLessThan(rowY("e"));
    expect(box.y).toBeGreaterThan(rowY("d"));
  });

  it("keeps a value tag off its body, even where that leaves the tag no room of its own", () => {
    // On a standing board, the 220 Ω resistor's tag fits only where the buzzer stands, or on the
    // 1 kΩ resistor's tag.
    const resistors: Part[] = [
      { kind: "resistor", ohms: 220, from: "h3", to: "h8" },
      { kind: "resistor", ohms: 1000, from: "j8", to: "bottom+8" },
    ];
    expect(crowdingProblems(resistors, 90, formatOhms, false)).toEqual([]);
    expect(crowdingProblems([buzzer, ...resistors], 90, formatOhms, false)).toEqual([
      "the 220 Ω resistor from h3 to h8's value tag is on the 1 kΩ resistor from j8 to bottom+8's value tag",
    ]);
  });

  it("has a light's leader rise over it, rather than run behind it (ADR 0050)", () => {
    // A light with the buzzer between it and the end its label is past.
    const light: Part = { kind: "led", led: "red", anode: "f20", cathode: "f21" };
    const beside: Part = { kind: "buzzer", buzzer: "buzzer", plus: "f24", minus: "f27" };
    if (beside.kind !== "buzzer") throw new Error("Not a buzzer");
    const top = buzzerBoxOf(beside).y;
    expect(leaderOf(light, [light, beside], [light])?.run.y).toBeGreaterThan(top);
    expect(leaderOf(light, [light, beside], [light, beside])?.run.y).toBeLessThan(top);
  });
});

describe("a full-size breadboard's holes (ADR 0069)", () => {
  it("run to column 63, and its rails' to 59, in the half-size board's groups of five", () => {
    expect(parseHole("j63", "full")).toEqual({ kind: "main", board: 1, row: "j", column: 63 });
    expect(parseHole("bottom+31", "full")).toEqual({
      kind: "rail",
      board: 1,
      rail: "bottom+",
      column: 31,
    });
    expect(parseHole("top-59", "full")).toEqual({
      kind: "rail",
      board: 1,
      rail: "top-",
      column: 59,
    });
    for (const nonsense of ["a64", "a0", "bottom+30", "bottom+36", "top-60", "top+63", "2:a5"]) {
      expect(parseHole(nonsense, "full"), nonsense).toBeUndefined();
    }
  });

  it("split each rail into two strips, between columns 29 and 31, and nothing else", () => {
    expect(stripOf("bottom+29")).toBe(stripOf("bottom+1"));
    expect(stripOf("bottom+31")).toBe(stripOf("bottom+59"));
    expect(stripOf("bottom+31")).not.toBe(stripOf("bottom+29"));
    expect(stripOf("top-31")).not.toBe(stripOf("top-29"));
    expect(stripOf("f45")).toBe(stripOf("j45"));
    expect(stripOf("e45")).not.toBe(stripOf("f45"));
  });
});

describe("a full-size breadboard, drawn (ADR 0069)", () => {
  const parts = FIXTURES["two-lights-flashing-on-a-full-size-board"].layout.steps.flatMap(
    (step) => [...step.parts],
  );
  const drawn = (
    orientation: 0 | 90 | 180 | 270,
    breadboard: "half" | "full" = "full",
    placed: readonly Part[] = parts,
  ) =>
    drawBreadboard({
      orientation,
      parts: placed.map((part) => ({ part, group: "step-1" })),
      tags: [],
      supply: { rails: "bottom", label: "4.5 V", group: "supply", breadboard },
      ledColour: () => "green",
      buttonColour: () => "red",
      title: "A full-size breadboard",
      description: "A full-size breadboard.",
    });
  const count = (svg: string, piece: string) => svg.split(piece).length - 1;
  const width = (svg: string) => Number(/viewBox="[^ ]+ [^ ]+ ([^ ]+)/.exec(svg)?.[1]);

  it("has the 830 holes its print says, and twice the half-size board's width", () => {
    const hole = 'fill="var(--color-breadboard-hole)"';
    expect(count(drawn(0, "full", []), hole)).toBe(830);
    expect(count(drawn(0, "half", []), hole)).toBe(400);
    expect(width(drawn(0)) - width(drawn(0, "half"))).toBeCloseTo(BREADBOARD_WIDTH_MM);
  });

  it("numbers its columns to 60, and breaks each rail's line halfway, as a board that splits them prints it", () => {
    const svg = drawn(0);
    for (const column of [35, 45, 60]) expect(svg).toContain(`>${column}</text>`);
    expect(svg).not.toContain(">65</text>");
    for (const rail of ["rail-plus", "rail-minus"]) {
      const strip = `stroke="var(--color-${rail})" stroke-width="0.4"`;
      expect(count(svg, strip)).toBe(4);
      expect(count(drawn(0, "half"), strip)).toBe(2);
    }
  });

  it("keeps every tag clear at every quarter turn, its labels past its far end", () => {
    for (const turn of [0, 90, 180, 270] as const) {
      expect(crowdingProblems(parts, turn, formatOhms, false, "full")).toEqual([]);
    }
  });
});
