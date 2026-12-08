import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FIXTURES } from "./__fixtures__/circuits";
import { zeroFileOf } from "./__fixtures__/files";
import { pinOfGpio, ZERO, ZERO_HEADER } from "./boards";
import type { Layout } from "./circuit";
import type { Part } from "./drawing/breadboard";
import { fieldProblems } from "./fields";
import { wiringProblems } from "./netlist";
import { type PageFiles, wiringPage } from "./page/page";

/**
 * A circuit on a Raspberry Pi Zero 2 W below the board (ADR 0071 to ADR 0076): what its fields may
 * be, what its wiring check asks of its header, and what its page says. Every rule a Zero circuit can
 * meet is held here on the Zero's test circuits, beside the Pico's (ADR 0075).
 */

const BUTTON = FIXTURES["light-and-button-on-a-zero"];
const SENSOR = FIXTURES["motion-sensor-and-light-on-a-zero"];

/** The button's test circuit as a file, with some of its data changed. */
const changed = (change: (data: Record<string, unknown>) => void, fixture = BUTTON) => {
  const data = structuredClone(zeroFileOf(fixture)) as unknown as Record<string, unknown>;
  change(data);
  return data;
};

const said = (data: unknown) =>
  fieldProblems(data).map(({ path, message }) => `${path || "the circuit"} ${message}`);

/** The steps' parts of some data, to change. */
const partsOf = (data: Record<string, unknown>, step: number) =>
  ((data.steps as Record<string, unknown>[])[step] as { parts: unknown[] }).parts;

/** A layout with one part put in another's place. */
const swapped = (layout: Layout, from: Part, to: Part): Layout => ({
  ...layout,
  steps: layout.steps.map((step) => ({
    ...step,
    parts: step.parts.map((part) => (JSON.stringify(part) === JSON.stringify(from) ? to : part)),
  })),
});

describe("the Zero's header (ADR 0073)", () => {
  it("has forty pins, two 3V3, two 5V and eight ground, and every GPIO from 0 to 27 once", () => {
    expect(ZERO_HEADER.map((pin) => pin.number)).toEqual(
      Array.from({ length: 40 }, (_, i) => i + 1),
    );
    const labelled = (label: string) =>
      ZERO_HEADER.filter((pin) => pin.label === label).map((pin) => pin.number);
    expect(labelled("3V3")).toEqual([1, 17]);
    expect(labelled("5V")).toEqual([2, 4]);
    expect(labelled("GND")).toEqual([6, 9, 14, 20, 25, 30, 34, 39]);
    const gpios = ZERO_HEADER.flatMap((pin) => (pin.gpio === undefined ? [] : [pin.gpio]));
    expect(gpios.toSorted((a, b) => a - b)).toEqual(Array.from({ length: 28 }, (_, i) => i));
  });

  it("puts each GPIO on the pin Raspberry Pi's pinout does", () => {
    expect(pinOfGpio(ZERO, 17)?.number).toBe(11);
    expect(pinOfGpio(ZERO, 27)?.number).toBe(13);
    expect(pinOfGpio(ZERO, 2)?.number).toBe(3);
    expect(pinOfGpio(ZERO, 21)?.number).toBe(40);
  });
});

describe("a Zero circuit's fields (ADR 0071, ADR 0074, ADR 0075)", () => {
  it("passes as its test circuits are", () => {
    expect(said(zeroFileOf(BUTTON))).toEqual([]);
    expect(said(zeroFileOf(SENSOR))).toEqual([]);
  });

  it("names nothing else in its setup", () => {
    expect(said(changed((data) => (data.setup = { kind: "zero", breadboard: "full" })))).toEqual([
      "setup.breadboard is a supply's alone: a circuit on a Zero stands on a half-size breadboard, the Zero below it (ADR 0072)",
    ]);
  });

  it("has no libraries", () => {
    const named = changed((data) => {
      data.libraries = [
        { name: "x", url: "https://example.org", files: ["https://example.org/x.py"] },
      ];
    });
    expect(said(named)).toEqual([
      "libraries is not a field of a circuit on a Zero: its script runs on Raspberry Pi OS, which gets a library another way, and none is needed yet (ADR 0074)",
    ]);
  });

  it("refuses a part read on an analogue pin, or one that needs a library", () => {
    const holding = (part: Record<string, unknown>) =>
      said(changed((data) => partsOf(data, 3).push(part)));
    expect(holding({ kind: "lightDependentResistor", from: "a2", to: "a4" })[0]).toBe(
      "steps[3].parts[4].kind is `lightDependentResistor`, which is read on an analogue pin, and the Zero 2 W has none: a circuit on a Zero holds every other part (ADR 0075)",
    );
    expect(
      holding({
        kind: "temperatureSensor",
        model: "DHT20",
        power: "a2",
        data: "a3",
        ground: "a4",
        clock: "a5",
      })[0],
    ).toBe(
      "steps[3].parts[4].kind is `temperatureSensor`, which needs a library, which a circuit on a Zero cannot name yet (ADR 0074): a circuit on a Zero holds every other part (ADR 0075)",
    );
  });

  it("refuses a jumper on a Pico, which has its pins in the board", () => {
    const data = structuredClone(zeroFileOf(BUTTON)) as unknown as Record<string, unknown>;
    data.setup = { kind: "pico" };
    expect(said(data)).toContain(
      "steps[0].parts[0].kind is `jumper`, from a Zero's header pin to a hole, which only a circuit on a Zero has: join two holes with a `wire` (ADR 0073)",
    );
  });

  it("puts a jumper on a header pin, 1 to 40, but never GPIO 0 or 1", () => {
    const on = (pin: unknown) =>
      said(changed((data) => (partsOf(data, 0)[0] = { kind: "jumper", pin, to: "bottom-15" })));
    expect(on(41)).toEqual(["steps[0].parts[0].pin is not a whole number from 1 to 40"]);
    expect(on(27)).toEqual([
      "steps[0].parts[0].pin is pin 27, GPIO0, which is kept for a HAT's memory: take another pin (ADR 0073)",
    ]);
    expect(on(28)[0]).toStartWith("steps[0].parts[0].pin is pin 28, GPIO1,");
  });

  it("names its parts' GPIO as the Zero does, and only those it breaks out to the circuit", () => {
    const pinned = (gpio: number) =>
      said(
        changed((data) => {
          const [led] = data.leds as { pin: { gpio: number } }[];
          if (led) led.pin.gpio = gpio;
        }),
      );
    expect(pinned(1)).toContain("leds[0].pin.gpio is GPIO1, which the Zero 2 W does not break out");
    expect(pinned(28)).toContain(
      "leds[0].pin.gpio is GPIO28, which the Zero 2 W does not break out",
    );
  });

  it("refuses a button on GPIO 2 or 3, which the Zero pulls up for I2C", () => {
    const pinned = changed((data) => {
      const [button] = data.buttons as { pin: { gpio: number } }[];
      if (button) button.pin.gpio = 3;
    });
    expect(said(pinned)).toContain(
      "buttons[0].pin.gpio is GPIO3, which the Zero 2 W pulls up to 3V3 through 1.8 kΩ, for I2C: a button pressed to 3V3 there would read pressed for good, so take another GPIO (ADR 0073)",
    );
  });

  it("may write its 5V pin's name, but no GPIO no part is on", () => {
    const titled = (title: string) =>
      said(
        changed((data) => {
          const [first] = data.steps as { title: Record<string, string> }[];
          if (first) first.title = { en: title };
        }),
      );
    expect(titled("Bring 5V across")).toEqual([]);
    expect(titled("Bring 5 V across")[0]).toContain("writes a value, `5 V`");
    expect(titled("Leave GPIO5 alone")).toEqual([
      "steps[0].title.en names GPIO5, which no part of the circuit is on",
    ]);
  });
});

describe("a Zero circuit's wiring (ADR 0073)", () => {
  it("passes as its test circuits are", () => {
    expect(wiringProblems(BUTTON.circuit, BUTTON.layout)).toEqual([]);
    expect(wiringProblems(SENSOR.circuit, SENSOR.layout)).toEqual([]);
  });

  it("refuses a light whose GPIO no jumper brings, naming the pin it comes from", () => {
    const moved = swapped(
      BUTTON.layout,
      { kind: "jumper", pin: 22, to: "j16" },
      { kind: "jumper", pin: 18, to: "j16" },
    );
    expect(wiringProblems(BUTTON.circuit, moved)[0]).toBe(
      "the red LED is on GPIO25, which is pin 22, and no jumper comes from pin 22",
    );
  });

  it("presses a button against 3V3, never 5V", () => {
    const moved = swapped(
      BUTTON.layout,
      { kind: "jumper", pin: 17, to: "j14" },
      { kind: "jumper", pin: 2, to: "j14" },
    );
    expect(wiringProblems(BUTTON.circuit, moved)).toContain("BTN1 is not between GPIO27 and 3V3");
  });

  it("puts a motion sensor's VCC on 5V", () => {
    const moved = swapped(
      SENSOR.layout,
      { kind: "jumper", pin: 4, to: "j7" },
      { kind: "jumper", pin: 1, to: "j7" },
    );
    expect(wiringProblems(SENSOR.circuit, moved)).toEqual([
      "the motion sensor has its VCC on 3V3: it goes on 5V, the 5 V it runs on",
    ]);
  });
});

const read = (file: string) => readFileSync(join(import.meta.dir, "page", file), "utf8");
const FILES: PageFiles = {
  tokens: read("tokens.css"),
  drawing: read("drawing.css"),
  css: read("page.css"),
  script: read("steps.js"),
};

describe("a Zero circuit's page (ADR 0076)", () => {
  const html = wiringPage(BUTTON.circuit, BUTTON.layout, FILES, { circuit: "a-zero-circuit" });
  const steps = html.slice(html.indexOf('<ol class="steps">'));

  it("lays the Zero below the board first, pin 1 by the microSD slot, turned with the drawing", () => {
    expect(steps).toContain("<strong>Lay the Zero below the breadboard</strong>");
    expect(steps).toContain(
      "Pin 1 is the square pad at the header's end by the microSD slot, on the left",
    );
    const turned = wiringPage(BUTTON.circuit, BUTTON.layout, FILES, { orientation: 90 });
    expect(turned).toContain("<strong>Lay the Zero to the left of the breadboard</strong>");
    expect(turned).toContain("by the microSD slot, at the top");
    expect(html).toContain("A Raspberry Pi Zero 2 W below the breadboard.");
  });

  it("says each jumper's pin by its number and its name", () => {
    expect(steps).toContain(
      'A yellow jumper from pin 13, GPIO27, to <span class="hole">j12</span>.',
    );
    expect(steps).toContain('A red jumper from pin 17, 3V3, to <span class="hole">j14</span>.');
    expect(steps).toContain("A black jumper from pin 20, GND, to the bottom − rail.");
  });

  it("names no Pico pin beside a hole, since none is in the board", () => {
    expect(steps).not.toContain("(GP");
    // The credit names the Pico whose drawing the rest comes from; nothing else does.
    expect(steps.slice(0, steps.indexOf("</ol>"))).not.toContain("Pico");
    expect(html).not.toContain("Raspberry Pi Pico 2 W, with");
    expect(html).not.toContain("Thonny");
  });

  it("lists the Zero, its card, its supply and its jumpers in the Pico's place", () => {
    expect(html).toContain(
      "Raspberry Pi Zero 2 W, with its header soldered on. A Zero 2 WH comes with it.",
    );
    expect(html).toContain(
      'MicroSD card with Raspberry Pi OS on it, set up for SSH on your network: <a href="https://www.raspberrypi.com/documentation/computers/getting-started.html" rel="noreferrer">Raspberry Pi&#39;s guide</a> shows how.'.replace(
        "&#39;",
        "'",
      ),
    );
    expect(html).toContain("into the port marked PWR IN.");
    expect(html).toContain(
      '<span class="count">4</span><span>Female-to-male jumper wires, about 20 cm, from the Zero&#39;s header to the breadboard.</span>'.replace(
        "&#39;",
        "'",
      ),
    );
    expect(html).not.toContain("Micro-USB cable");
  });

  it("ends by running the script over SSH, saved under the circuit's name", () => {
    expect(steps).toContain("<strong>Test it over SSH</strong>");
    expect(steps).toContain("<code>python3 a_zero_circuit.py</code>");
    expect(html).toContain('<h2 id="script-title">Run it on the Zero</h2>');
  });

  it("says to shut the Zero down, rather than only unplug it", () => {
    expect(html).toContain(
      "<li>Shut the Zero down with <code>sudo shutdown now</code>, and unplug its power, while you change the wiring.</li>",
    );
    expect(html).not.toContain("Unplug the USB cable");
  });

  it("says 3V3 is on the + rail only where a jumper brings it there", () => {
    expect(html).toContain("+ rail: not used");
  });

  it("is written in French and Russian too", () => {
    const french = wiringPage(BUTTON.circuit, BUTTON.layout, FILES, { language: "fr" });
    expect(french).toContain("Posez le Zero sous la plaque d’essai");
    expect(french).toContain("Éteignez le Zero avec <code>sudo shutdown now</code>");
    const russian = wiringPage(BUTTON.circuit, BUTTON.layout, FILES, { language: "ru" });
    expect(russian).toContain("Положите Zero под макетной платой");
    expect(russian).toContain("Выключайте Zero командой <code>sudo shutdown now</code>");
  });
});

describe("a Zero circuit's drawing (ADR 0072, ADR 0077)", () => {
  const html = wiringPage(SENSOR.circuit, SENSOR.layout, FILES);
  const svg = html.slice(html.indexOf("<svg"), html.indexOf("</svg>"));

  it("draws the Zero in the first step's group, and names only the pins its jumpers are on", () => {
    expect(svg).toContain('<g class="part" data-g="pico">');
    const named = [...svg.matchAll(/>(GPIO\d+|3V3|5V|GND)<\/text>/g)].map((match) => match[1]);
    // Pins 4, 9, 15, 20 and 22, and the motion sensor's own GND, printed on its board.
    expect(named.toSorted()).toEqual(["5V", "GND", "GND", "GND", "GPIO22", "GPIO25"].toSorted());
  });

  it("tags no Pico pin, since there is none", () => {
    expect(svg).not.toContain(">GP22<");
    expect(svg).not.toContain("VBUS");
  });
});
