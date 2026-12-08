import type { Layout, ShownCircuit } from "../circuit";
import { SKILL_CREDIT, SKILL_SUPPLY_CREDIT, SKILL_ZERO_CREDIT } from "./credit";

/** The test circuits' credit: ratsnest's, as the `circuit` skill gives it (ADR 0035). */
export const CREDIT = SKILL_CREDIT.en;

/** The credit of a test circuit with a supply, which has no Pico to begin with. */
export const SUPPLY_CREDIT = SKILL_SUPPLY_CREDIT.en;

/** The credit of a test circuit on a Zero, which ratsnest draws itself (ADR 0077). */
export const ZERO_CREDIT = SKILL_ZERO_CREDIT.en;

/**
 * The engine's own circuits, for its tests to build on and break on purpose. Seven are copies of
 * scratchpi's circuits and layouts (ADR 0001), renamed by what they hold, so that no test in `src/`
 * names a circuit that ships (ADR 0007): the ones that ship are `examples/`, from M3. The eighth has
 * a supply in the Pico's place (ADR 0032), with one light always on and one a button switches, the
 * ninth a capacitor that keeps a light lit once its button is let go (ADR 0043), the tenth a light
 * that a pin switches through an NPN transistor (ADR 0044), the eleventh one it switches through a
 * PNP transistor, on the high side (ADR 0045), the twelfth two lights that two transistors flash in
 * turn, on a supply (ADR 0046), the thirteenth two buttons that each light a light of their own and
 * one they share, two diodes keeping each from the other's light (ADR 0049), the fourteenth a
 * ceramic capacitor that one pin charges through a resistor while another reads it (ADR 0051), the
 * fifteenth a slide switch that lights one light or the other, on a supply (ADR 0052), the
 * sixteenth a slide potentiometer that the Pico reads on an analogue pin, across two breadboards
 * (ADR 0053), the seventeenth a DIP switch whose switches go from ground to pins the Pico pulls
 * up (ADR 0054), the eighteenth a motion sensor beside the board, on jumpers, that lights a
 * light (ADR 0055, ADR 0056), and the nineteenth an LED bar graph whose segments each go to a pin of
 * their own and to ground through a resistor array (ADR 0058, ADR 0059). Then two lights that two
 * transistors, crosswise, keep one or the other lit, each set by a button (ADR 0066), two lights
 * that two transistors flash, with an active buzzer beside one, which beeps as it lights (ADR 0068),
 * two flashing on the right half of a full-size breadboard (ADR 0069), and last, a latch and a
 * flasher with a buzzer side by side on one, the latch stopping the flasher through a Schottky
 * diode (ADR 0070). After them, on a Raspberry Pi Zero 2 W below the board, a light and a button,
 * and a motion sensor past the top edge and a light (ADR 0071 to ADR 0076).
 */
export const FIXTURE_IDS = [
  "two-lights",
  "light-and-button",
  "buzzer-and-button",
  "button-each-side",
  "d-pad",
  "rgb-led-and-d-pad",
  "ring-and-button",
  "two-lights-on-a-supply",
  "light-kept-lit-by-a-capacitor",
  "light-on-a-transistor",
  "light-under-a-pnp-transistor",
  "two-lights-flashing",
  "lights-kept-apart-by-diodes",
  "capacitor-timed-by-two-pins",
  "lights-chosen-by-a-slide-switch",
  "slide-potentiometer-read-by-an-analogue-pin",
  "switches-read-by-pull-ups",
  "motion-sensor-and-light",
  "screen-on-i2c",
  "bar-graph-through-a-resistor-array",
  "sensor-on-i2c",
  "light-dependent-resistor-read",
  "phototransistor-read",
  "two-lights-latched",
  "two-lights-flashing-with-a-buzzer",
  "two-lights-flashing-on-a-full-size-board",
  "flashing-stopped-by-a-latch",
  "light-and-button-on-a-zero",
  "motion-sensor-and-light-on-a-zero",
] as const;

export type FixtureId = (typeof FIXTURE_IDS)[number];

export interface Fixture {
  readonly circuit: ShownCircuit;
  readonly layout: Layout;
}

export const FIXTURES: Record<FixtureId, Fixture> = {
  "two-lights": {
    circuit: {
      name: "Two lights",
      description:
        "A red light and a green one, each wired from its own pin through a resistor to ground.",
      credit: CREDIT,
      leds: [
        { id: "red", name: "red LED", pin: { kind: "gpio", gpio: 15 }, colour: "red" },
        { id: "green", name: "green LED", pin: { kind: "gpio", gpio: 16 }, colour: "green" },
      ],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect both − rails to ground",
          parts: [
            { kind: "wire", from: "a19", to: "top-19", role: "ground" },
            { kind: "wire", from: "j19", to: "bottom-19", role: "ground" },
          ],
        },
        {
          title: "Green LED on GP16",
          parts: [
            { kind: "resistor", ohms: 330, from: "a21", to: "a26" },
            { kind: "led", led: "green", anode: "e26", cathode: "e27" },
            { kind: "wire", from: "a27", to: "top-27", role: "ground" },
          ],
        },
        {
          title: "Red LED on GP15",
          parts: [
            { kind: "resistor", ohms: 330, from: "j21", to: "j26" },
            { kind: "led", led: "red", anode: "i26", cathode: "i27" },
            { kind: "wire", from: "j27", to: "bottom-27", role: "ground" },
          ],
          note: "The same as the green one, mirrored below the channel.",
        },
      ],
      script:
        "from machine import Pin\nfrom time import sleep\n\nred_led = Pin(15, Pin.OUT)\ngreen_led = Pin(16, Pin.OUT)\n\nfor i in range(5):\n    red_led.on()\n    green_led.off()\n    sleep(0.5)\n    red_led.off()\n    green_led.on()\n    sleep(0.5)\ngreen_led.off()",
      test: "The two lights take turns five times, then both go off.",
    },
  },
  "light-and-button": {
    circuit: {
      name: "A light and a button",
      description:
        "A red light, and a push button pulled down so its pin reads low until it is held.",
      credit: CREDIT,
      leds: [{ id: "red", name: "red LED", pin: { kind: "gpio", gpio: 15 }, colour: "red" }],
      buttons: [{ id: "button", name: "BTN1", pin: { kind: "gpio", gpio: 16 }, colour: "red" }],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect both − rails to ground",
          parts: [
            { kind: "wire", from: "a19", to: "top-19", role: "ground" },
            { kind: "wire", from: "j19", to: "bottom-19", role: "ground" },
          ],
        },
        {
          title: "Connect 3V3 to the top + rail",
          note: "Take it from 3V3(OUT). VBUS and VSYS, at the same end of the Pico, carry the USB's full voltage, which a GPIO pin must never see.",
          parts: [{ kind: "wire", from: "a6", to: "top+7", role: "power" }],
        },
        {
          title: "BTN1 on GP16",
          note: "The button's legs across the channel are always joined. Pressing it joins its left-hand legs to its right-hand ones, which is why it has to sit across the channel.",
          parts: [
            { kind: "wire", from: "a21", to: "a23", role: "signal" },
            { kind: "button", button: "button", columns: [23, 25] },
            { kind: "wire", from: "a25", to: "top+26", role: "power" },
          ],
        },
        {
          title: "Hold GP16 low with a resistor",
          note: "Without it the pin floats while the button is up, and reads a press nobody made.",
          parts: [
            { kind: "resistor", ohms: 4700, from: "b23", to: "b27" },
            { kind: "wire", from: "a27", to: "top-27", role: "ground" },
          ],
        },
        {
          title: "Red LED on GP15",
          parts: [
            { kind: "resistor", ohms: 330, from: "j21", to: "j26" },
            { kind: "led", led: "red", anode: "i26", cathode: "i27" },
            { kind: "wire", from: "j27", to: "bottom-27", role: "ground" },
          ],
        },
      ],
      script:
        "from machine import Pin\nfrom time import sleep\n\nred_led = Pin(15, Pin.OUT)\nbtn1 = Pin(16, Pin.IN)\n\nwhile True:\n    red_led.value(btn1.value())\n    sleep(0.02)",
      test: "Hold the button down and the red LED lights. Let go and it goes out. Press Stop in Thonny to end the script.",
    },
  },
  "buzzer-and-button": {
    circuit: {
      name: "A buzzer and a button",
      description: "A passive buzzer wired from its pin to ground, and a push button.",
      credit: CREDIT,
      leds: [],
      buttons: [{ id: "button", name: "BTN1", pin: { kind: "gpio", gpio: 16 }, colour: "red" }],
      buzzers: [{ id: "buzzer", name: "buzzer", pin: { kind: "gpio", gpio: 15 } }],
    },
    layout: {
      steps: [
        {
          title: "Connect both − rails to ground",
          parts: [
            { kind: "wire", from: "a19", to: "top-19", role: "ground" },
            { kind: "wire", from: "j19", to: "bottom-19", role: "ground" },
          ],
        },
        {
          title: "Connect 3V3 to the top + rail",
          note: "Take it from 3V3(OUT). VBUS and VSYS, at the same end of the Pico, carry the USB's full voltage, which a GPIO pin must never see.",
          parts: [{ kind: "wire", from: "a6", to: "top+7", role: "power" }],
        },
        {
          title: "BTN1 on GP16",
          note: "The button's legs across the channel are always joined. Pressing it joins its left-hand legs to its right-hand ones, which is why it has to sit across the channel.",
          parts: [
            { kind: "wire", from: "a21", to: "a23", role: "signal" },
            { kind: "button", button: "button", columns: [23, 25] },
            { kind: "wire", from: "a25", to: "top+26", role: "power" },
          ],
        },
        {
          title: "Hold GP16 low with a resistor",
          note: "Without it the pin floats while the button is up, and reads a press nobody made.",
          parts: [
            { kind: "resistor", ohms: 4700, from: "b23", to: "b27" },
            { kind: "wire", from: "a27", to: "top-27", role: "ground" },
          ],
        },
        {
          title: "Buzzer on GP15",
          note: "It has to be a passive buzzer. An active one plays its own note whatever the program asks for.",
          parts: [
            { kind: "wire", from: "j21", to: "j26", role: "signal" },
            { kind: "buzzer", buzzer: "buzzer", plus: "i26", minus: "i29" },
            { kind: "wire", from: "j29", to: "bottom-29", role: "ground" },
          ],
        },
      ],
      script:
        "from machine import Pin, PWM\nfrom time import sleep\n\nbuzzer = PWM(Pin(15))\nbtn1 = Pin(16, Pin.IN)\n\ntry:\n    while True:\n        if btn1.value():\n            buzzer.freq(880)\n            buzzer.duty_u16(32768)\n        else:\n            buzzer.duty_u16(0)\n        sleep(0.02)\nfinally:\n    buzzer.duty_u16(0)",
      test: "Hold the button down and the buzzer plays a high A. Let go and it stops. Press Stop in Thonny to end the script.",
    },
  },
  "button-each-side": {
    circuit: {
      name: "A button each side",
      description: "Two push buttons, one on each side of the Pico, each pulled down.",
      credit: CREDIT,
      leds: [],
      buttons: [
        { id: "right", name: "BTN1", pin: { kind: "gpio", gpio: 16 }, colour: "red" },
        { id: "left", name: "BTN2", pin: { kind: "gpio", gpio: 15 }, colour: "green" },
      ],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect the bottom − rail to ground",
          parts: [{ kind: "wire", from: "j19", to: "bottom-19", role: "ground" }],
        },
        {
          title: "Connect 3V3 to the top + rail",
          note: "Take it from 3V3(OUT). VBUS and VSYS, at the same end of the Pico, carry the USB's full voltage, which a GPIO pin must never see.",
          parts: [{ kind: "wire", from: "a6", to: "top+7", role: "power" }],
        },
        {
          title: "BTN2 on GP15",
          note: "Its pin is reached below the channel and its supply comes in above. The button sits across the channel, and its legs join the two halves.",
          parts: [
            { kind: "wire", from: "j21", to: "j23", role: "signal" },
            { kind: "button", button: "left", columns: [23, 25] },
            { kind: "wire", from: "a25", to: "top+26", role: "power" },
          ],
        },
        {
          title: "Hold GP15 low with a resistor",
          note: "Without it the pin floats while the button is up, and reads a press nobody made.",
          parts: [{ kind: "resistor", ohms: 4700, from: "i23", to: "bottom-22" }],
        },
        {
          title: "BTN1 on GP16",
          note: "Further along the channel than BTN2, so each hand has a button of its own.",
          parts: [
            { kind: "wire", from: "b21", to: "b27", role: "signal" },
            { kind: "button", button: "right", columns: [27, 29] },
            { kind: "wire", from: "a29", to: "top+28", role: "power" },
          ],
        },
        {
          title: "Hold GP16 low with a resistor",
          note: "It goes in below the channel, beside BTN2's. The button's legs join GP16's column to the holes under it.",
          parts: [
            { kind: "resistor", ohms: 4700, from: "i27", to: "i30" },
            { kind: "wire", from: "j30", to: "bottom-28", role: "ground" },
          ],
        },
      ],
      script:
        'from machine import Pin\nfrom time import sleep\n\nbtn1 = Pin(16, Pin.IN)\nbtn2 = Pin(15, Pin.IN)\n\nshown = None\nwhile True:\n    now = (btn1.value(), btn2.value())\n    if now != shown:\n        print("btn1:", now[0], "btn2:", now[1])\n        shown = now\n    sleep(0.02)',
      test: "Thonny's Shell shows 1 beside a button while it is held down, and 0 once it is let go. Press Stop in Thonny to end the script.",
    },
  },
  "d-pad": {
    circuit: {
      name: "A d-pad",
      description:
        "Four push buttons in a cross, each pulled down, two of them reached by jumpers that arch over the board.",
      credit: CREDIT,
      leds: [],
      buttons: [
        { id: "right", name: "BTN1", pin: { kind: "gpio", gpio: 16 }, colour: "red" },
        { id: "left", name: "BTN2", pin: { kind: "gpio", gpio: 15 }, colour: "green" },
        { id: "up", name: "BTN3", pin: { kind: "gpio", gpio: 18 }, colour: "blue" },
        { id: "down", name: "BTN4", pin: { kind: "gpio", gpio: 13 }, colour: "yellow" },
      ],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect 3V3 to the top + rail",
          note: "Take it from 3V3(OUT). VBUS and VSYS, at the same end of the Pico, carry the USB's full voltage, which a GPIO pin must never see.",
          parts: [{ kind: "wire", from: "a6", to: "top+7", role: "power" }],
        },
        {
          title: "Connect the bottom − rail to ground",
          parts: [{ kind: "wire", from: "j14", to: "bottom-14", role: "ground" }],
        },
        {
          title: "Bring 3V3 through the middle of the cross",
          note: "The middle of the d-pad is the one place the channel is not under a button. 3V3 crosses it there, and goes on to the bottom + rail.",
          parts: [
            { kind: "wire", from: "a26", to: "top+27", role: "power" },
            { kind: "wire", from: "e26", to: "f26", role: "power" },
            { kind: "wire", from: "j26", to: "bottom+27", role: "power" },
          ],
        },
        {
          title: "BTN3 on GP18",
          note: "It sits above the channel, not across it. Its two legs in a column are always joined, and pressing it joins its left-hand column to its right-hand one.",
          parts: [
            { kind: "wire", from: "a18", to: "a25", role: "signal" },
            { kind: "button", button: "up", columns: [25, 27], rows: ["b", "e"] },
            { kind: "wire", from: "a27", to: "top+28", role: "power" },
          ],
        },
        {
          title: "Hold GP18 low with a resistor",
          note: "The button has no hole to spare beside it, so the resistor goes by the pin instead, into the strip of one of the Pico's GND pins.",
          parts: [{ kind: "resistor", ohms: 4700, from: "b18", to: "b14" }],
        },
        {
          title: "BTN4 on GP13",
          note: "Below the channel, under BTN3. Its jumper is a long one that arches over the bottom of the board, because every hole a flat one could run along is taken. Its 3V3 comes from the middle of the cross.",
          parts: [
            { kind: "wire", from: "j18", to: "j25", role: "signal", arch: true },
            { kind: "button", button: "down", columns: [25, 27], rows: ["f", "i"] },
            { kind: "wire", from: "i26", to: "j27", role: "power" },
          ],
        },
        {
          title: "Hold GP13 low with a resistor",
          note: "Straight from the pin to the − rail: between the Pico and the rail there is no room for it to lie flat.",
          parts: [{ kind: "resistor", ohms: 4700, from: "i18", to: "bottom-17" }],
        },
        {
          title: "BTN2 on GP15",
          note: "Across the channel, its 3V3 from the bottom + rail.",
          parts: [
            { kind: "wire", from: "i21", to: "i22", role: "signal" },
            { kind: "button", button: "left", columns: [22, 24] },
            { kind: "wire", from: "j24", to: "bottom+23", role: "power" },
          ],
        },
        {
          title: "Hold GP15 low with a resistor",
          note: "By the pin, into the bottom − rail.",
          parts: [{ kind: "resistor", ohms: 4700, from: "j21", to: "bottom-22" }],
        },
        {
          title: "BTN1 on GP16",
          note: "The far side of the cross. BTN3 and BTN4 take the only free hole in each of their columns, so no flat jumper can get past them: GP16's is a long one that arches over the top of the board.",
          parts: [
            { kind: "wire", from: "b21", to: "b28", role: "signal", arch: true },
            { kind: "button", button: "right", columns: [28, 30] },
            { kind: "wire", from: "a30", to: "top+29", role: "power" },
          ],
        },
        {
          title: "Hold GP16 low with a resistor",
          note: "Below the channel, where the button's legs carry GP16, down to the bottom − rail.",
          parts: [{ kind: "resistor", ohms: 4700, from: "h28", to: "bottom-28" }],
        },
      ],
      script:
        'from machine import Pin\nfrom time import sleep\n\nbtn1 = Pin(16, Pin.IN)\nbtn2 = Pin(15, Pin.IN)\nbtn3 = Pin(18, Pin.IN)\nbtn4 = Pin(13, Pin.IN)\n\nbuttons = {\n    "btn1": btn1,\n    "btn2": btn2,\n    "btn3": btn3,\n    "btn4": btn4,\n}\n\nshown = {}\nwhile True:\n    for name, button in buttons.items():\n        level = button.value()\n        if shown.get(name) != level:\n            print(name + ":", level)\n            shown[name] = level\n    sleep(0.02)',
      test: "Thonny's Shell shows 1 beside a button while it is held down, and 0 once it is let go. Press Stop in Thonny to end the script.",
    },
  },
  "rgb-led-and-d-pad": {
    circuit: {
      name: "An RGB LED and a d-pad",
      description:
        "Four buttons in a cross, and an addressable RGB LED on a second breadboard above the first.",
      credit: CREDIT,
      leds: [
        { id: "rgb", name: "RGB LED", pin: { kind: "rgb", gpio: 28, count: 1 }, colour: "rgb" },
      ],
      buttons: [
        { id: "right", name: "BTN1", pin: { kind: "gpio", gpio: 16 }, colour: "red" },
        { id: "left", name: "BTN2", pin: { kind: "gpio", gpio: 15 }, colour: "green" },
        { id: "up", name: "BTN3", pin: { kind: "gpio", gpio: 18 }, colour: "blue" },
        { id: "down", name: "BTN4", pin: { kind: "gpio", gpio: 13 }, colour: "yellow" },
      ],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect 3V3 to the top + rail",
          note: "Take it from 3V3(OUT). VBUS and VSYS, at the same end of the Pico, carry the USB's full voltage, which a GPIO pin must never see.",
          parts: [{ kind: "wire", from: "a6", to: "top+7", role: "power" }],
        },
        {
          title: "Connect the bottom − rail to ground",
          parts: [{ kind: "wire", from: "j14", to: "bottom-14", role: "ground" }],
        },
        {
          title: "Bring 3V3 through the middle of the cross",
          note: "The middle of the d-pad is the one place the channel is not under a button. 3V3 crosses it there, and goes on to the bottom + rail.",
          parts: [
            { kind: "wire", from: "a26", to: "top+27", role: "power" },
            { kind: "wire", from: "e26", to: "f26", role: "power" },
            { kind: "wire", from: "j26", to: "bottom+27", role: "power" },
          ],
        },
        {
          title: "BTN3 on GP18",
          note: "It sits above the channel, not across it. Its two legs in a column are always joined, and pressing it joins its left-hand column to its right-hand one.",
          parts: [
            { kind: "wire", from: "a18", to: "a25", role: "signal" },
            { kind: "button", button: "up", columns: [25, 27], rows: ["b", "e"] },
            { kind: "wire", from: "a27", to: "top+28", role: "power" },
          ],
        },
        {
          title: "Hold GP18 low with a resistor",
          note: "The button has no hole to spare beside it, so the resistor goes by the pin instead, into the strip of one of the Pico's GND pins.",
          parts: [{ kind: "resistor", ohms: 4700, from: "b18", to: "b14" }],
        },
        {
          title: "BTN4 on GP13",
          note: "Below the channel, under BTN3. Its jumper is a long one that arches over the bottom of the board, because every hole a flat one could run along is taken. Its 3V3 comes from the middle of the cross.",
          parts: [
            { kind: "wire", from: "j18", to: "j25", role: "signal", arch: true },
            { kind: "button", button: "down", columns: [25, 27], rows: ["f", "i"] },
            { kind: "wire", from: "i26", to: "j27", role: "power" },
          ],
        },
        {
          title: "Hold GP13 low with a resistor",
          note: "Straight from the pin to the − rail: between the Pico and the rail there is no room for it to lie flat.",
          parts: [{ kind: "resistor", ohms: 4700, from: "i18", to: "bottom-17" }],
        },
        {
          title: "BTN2 on GP15",
          note: "Across the channel, its 3V3 from the bottom + rail.",
          parts: [
            { kind: "wire", from: "i21", to: "i22", role: "signal" },
            { kind: "button", button: "left", columns: [22, 24] },
            { kind: "wire", from: "j24", to: "bottom+23", role: "power" },
          ],
        },
        {
          title: "Hold GP15 low with a resistor",
          note: "By the pin, into the bottom − rail.",
          parts: [{ kind: "resistor", ohms: 4700, from: "j21", to: "bottom-22" }],
        },
        {
          title: "BTN1 on GP16",
          note: "The far side of the cross. BTN3 and BTN4 take the only free hole in each of their columns, so no flat jumper can get past them: GP16's is a long one that arches over the top of the board.",
          parts: [
            { kind: "wire", from: "b21", to: "b28", role: "signal", arch: true },
            { kind: "button", button: "right", columns: [28, 30] },
            { kind: "wire", from: "a30", to: "top+29", role: "power" },
          ],
        },
        {
          title: "Hold GP16 low with a resistor",
          note: "Below the channel, where the button's legs carry GP16, down to the bottom − rail.",
          parts: [{ kind: "resistor", ohms: 4700, from: "h28", to: "bottom-28" }],
        },
        {
          title: "Take VBUS, ground and GP28 up to a second breadboard",
          note: "Snap a second half-size breadboard onto the top edge of the first, column 1 over column 1: they are made to join along their long sides. The LED takes its power from VBUS rather than 3V3, and VBUS must never reach a GPIO pin.",
          parts: [
            { kind: "wire", from: "a2", to: "2:j2", role: "power" },
            { kind: "wire", from: "a4", to: "2:j4", role: "ground" },
            { kind: "wire", from: "a8", to: "2:j8", role: "signal" },
          ],
        },
        {
          title: "RGB LED on GP28",
          note: "Its longest leg is data out, which joins nothing while there is only one LED. It needs no resistor: it has a controller of its own, which sets its current.",
          parts: [
            {
              kind: "rgbLed",
              led: "rgb",
              power: "2:f2",
              dataOut: "2:f3",
              ground: "2:f4",
              dataIn: "2:f5",
            },
            { kind: "wire", from: "2:h8", to: "2:h5", role: "signal" },
          ],
        },
      ],
      script:
        "from machine import Pin\nfrom neopixel import NeoPixel\nfrom time import sleep\n\nrgb_led = NeoPixel(Pin(28), 1)\nbtn1 = Pin(16, Pin.IN)\nbtn2 = Pin(15, Pin.IN)\nbtn3 = Pin(18, Pin.IN)\nbtn4 = Pin(13, Pin.IN)\n\ncaps = (\n    (btn1, (255, 0, 0)),\n    (btn2, (0, 255, 0)),\n    (btn3, (0, 0, 255)),\n    (btn4, (255, 150, 0)),\n)\n\nwhile True:\n    colour = (0, 0, 0)\n    for button, cap in caps:\n        if button.value():\n            colour = cap\n    rgb_led[0] = colour\n    rgb_led.write()\n    sleep(0.02)",
      test: "Hold a button down and the LED lights in its cap's colour: BTN1 red, BTN2 green, BTN3 blue and BTN4 yellow. Let go and it goes out. Press Stop in Thonny to end the script.",
    },
  },
  "ring-and-button": {
    circuit: {
      name: "A ring and a button",
      description: "A ring of twelve addressable RGB LEDs standing in row j, and a push button.",
      credit: CREDIT,
      leds: [
        { id: "ring", name: "LED ring", pin: { kind: "rgb", gpio: 15, count: 12 }, colour: "rgb" },
      ],
      buttons: [{ id: "button", name: "BTN1", pin: { kind: "gpio", gpio: 16 }, colour: "red" }],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect the top − rail to ground",
          parts: [{ kind: "wire", from: "a19", to: "top-19", role: "ground" }],
        },
        {
          title: "Connect 3V3 to the top + rail",
          note: "Take it from 3V3(OUT). VBUS and VSYS, at the same end of the Pico, carry the USB's full voltage, which a GPIO pin must never see.",
          parts: [{ kind: "wire", from: "a6", to: "top+7", role: "power" }],
        },
        {
          title: "BTN1 on GP16",
          note: "The button's legs across the channel are always joined. Pressing it joins its left-hand legs to its right-hand ones, which is why it has to sit across the channel.",
          parts: [
            { kind: "wire", from: "a21", to: "a23", role: "signal" },
            { kind: "button", button: "button", columns: [23, 25] },
            { kind: "wire", from: "a25", to: "top+26", role: "power" },
          ],
        },
        {
          title: "Hold GP16 low with a resistor",
          note: "Without it the pin floats while the button is up, and reads a press nobody made.",
          parts: [
            { kind: "resistor", ohms: 4700, from: "b23", to: "b27" },
            { kind: "wire", from: "a27", to: "top-27", role: "ground" },
          ],
        },
        {
          title: "Take VBUS over the board",
          note: "A long jumper that arches over the top of the board, since everything along the top rows is taken. The ring takes its power from VBUS rather than 3V3, and VBUS must never reach a GPIO pin or the button.",
          parts: [{ kind: "wire", from: "a2", to: "a28", role: "power", arch: true }],
        },
        {
          title: "Bring VBUS and ground across the channel",
          note: "Ground comes from the strip BTN1's pull-down already joins to the − rail.",
          parts: [
            { kind: "wire", from: "e27", to: "f27", role: "ground" },
            { kind: "wire", from: "e28", to: "f28", role: "power" },
          ],
        },
        {
          title: "LED ring on GP15",
          note: "Stand it up in the bottom row with its LEDs facing the Pico, so that its back, where its pins are named, faces you. The drawing lays it down below the board so that its LEDs show. LED 0 is the one by the pins. It needs no resistor: each LED has a controller of its own.",
          parts: [
            {
              kind: "ring",
              led: "ring",
              dataOut: "j26",
              ground: "j27",
              power: "j28",
              dataIn: "j29",
            },
            { kind: "wire", from: "i21", to: "i29", role: "signal" },
          ],
        },
      ],
      script:
        "from machine import Pin\nfrom neopixel import NeoPixel\nfrom time import sleep\n\nled_ring = NeoPixel(Pin(15), 12)\nbtn1 = Pin(16, Pin.IN)\n\nled = 0\ntry:\n    while True:\n        if btn1.value():\n            colour = (0, 0, 255)\n        else:\n            colour = (255, 0, 0)\n        led_ring.fill((0, 0, 0))\n        led_ring[led] = colour\n        led_ring.write()\n        led = (led + 1) % 12\n        sleep(0.2)\nfinally:\n    led_ring.fill((0, 0, 0))\n    led_ring.write()",
      test: "A red light goes round the ring, one LED at a time, from LED 0, the one by the pins: it shows which way the numbers go. Hold the button down and it goes round blue. Press Stop in Thonny to end the script, and the ring goes out.",
    },
  },
  "two-lights-on-a-supply": {
    circuit: {
      name: "Two lights on a supply",
      description:
        "A red light, always on, and a yellow one that BTN1 lights while it is held, on two AA batteries and no Pico.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 3, rails: "top" },
      leds: [
        { id: "red", name: "red LED", colour: "red" },
        { id: "yellow", name: "yellow LED", colour: "yellow" },
      ],
      buttons: [{ id: "button", name: "BTN1", colour: "yellow" }],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "The red LED, always on",
          parts: [
            { kind: "wire", from: "a5", to: "top+5", role: "power" },
            { kind: "resistor", ohms: 1000, from: "b5", to: "b9" },
            { kind: "led", led: "red", anode: "c9", cathode: "c10" },
            { kind: "wire", from: "a10", to: "top-10", role: "ground" },
          ],
        },
        {
          title: "BTN1 between + and the yellow LED",
          note: "Pressing it joins its left-hand legs to its right-hand ones.",
          parts: [
            { kind: "wire", from: "a14", to: "top+14", role: "power" },
            { kind: "button", button: "button", columns: [14, 16] },
            { kind: "resistor", ohms: 330, from: "b16", to: "b20" },
            { kind: "led", led: "yellow", anode: "c20", cathode: "c21" },
            { kind: "wire", from: "a21", to: "top-21", role: "ground" },
          ],
        },
      ],
      test: "The red LED lights once the supply is connected. Hold BTN1 down and the yellow one lights too.",
    },
  },
  "light-kept-lit-by-a-capacitor": {
    circuit: {
      name: "A light kept lit",
      description:
        "A red light that BTN1 lights, and a capacitor that keeps it lit, dimming, once BTN1 is let go, on two AA batteries.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 3, rails: "bottom" },
      leds: [{ id: "red", name: "red LED", colour: "red" }],
      buttons: [{ id: "button", name: "BTN1", colour: "red" }],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "BTN1 between + and the capacitor",
          parts: [
            { kind: "wire", from: "j13", to: "bottom+13", role: "power" },
            { kind: "button", button: "button", columns: [13, 15] },
          ],
        },
        {
          title: "The capacitor",
          parts: [
            { kind: "electrolytic", microfarads: 1000, plus: "i15", minus: "i14" },
            { kind: "wire", from: "j14", to: "bottom-14", role: "ground" },
          ],
        },
        {
          title: "The red LED and its resistor",
          parts: [
            { kind: "resistor", ohms: 470, from: "j15", to: "j20" },
            { kind: "led", led: "red", anode: "h20", cathode: "h21" },
            { kind: "wire", from: "j21", to: "bottom-21", role: "ground" },
          ],
        },
      ],
      test: "Hold BTN1 down and the red LED lights. Let go and it dims for a second or so before it goes out.",
    },
  },
  "light-on-a-transistor": {
    circuit: {
      name: "A light on a transistor",
      description:
        "A green light that GP17 switches through a 2N3904, the light's current from 3V3.",
      credit: CREDIT,
      leds: [{ id: "green", name: "green LED", pin: { kind: "gpio", gpio: 17 }, colour: "green" }],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Ground and 3V3 on the top rails",
          parts: [
            { kind: "wire", from: "a19", to: "top-19", role: "ground" },
            { kind: "wire", from: "a6", to: "top+7", role: "power" },
          ],
        },
        {
          title: "The transistor, its emitter on ground",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "e24", base: "e25", collector: "e26" },
            { kind: "wire", from: "a24", to: "top-25", role: "ground" },
          ],
        },
        {
          title: "Its base resistor, from GP17",
          parts: [{ kind: "resistor", ohms: 4700, from: "b20", to: "b25" }],
        },
        {
          title: "The green LED, from + to the collector",
          parts: [
            { kind: "led", led: "green", anode: "e30", cathode: "e29" },
            { kind: "wire", from: "a30", to: "top+29", role: "power" },
            { kind: "resistor", ohms: 220, from: "a26", to: "a29" },
          ],
        },
      ],
      script: "from machine import Pin\n\nPin(17, Pin.OUT).on()",
      test: "The green LED lights, and stays lit until the Pico is unplugged.",
    },
  },
  "light-under-a-pnp-transistor": {
    circuit: {
      name: "A light under a PNP transistor",
      description:
        "A yellow light that GP17 switches through a 2N3906 on the high side, lit while the pin is low.",
      credit: CREDIT,
      leds: [
        { id: "yellow", name: "yellow LED", pin: { kind: "gpio", gpio: 17 }, colour: "yellow" },
      ],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Ground and 3V3 on the top rails",
          parts: [
            { kind: "wire", from: "a19", to: "top-19", role: "ground" },
            { kind: "wire", from: "a6", to: "top+7", role: "power" },
          ],
        },
        {
          title: "The transistor, its emitter on 3V3",
          parts: [
            { kind: "transistor", model: "2N3906", emitter: "e24", base: "e25", collector: "e26" },
            { kind: "wire", from: "a24", to: "top+25", role: "power" },
          ],
        },
        {
          title: "Its base resistor, from GP17",
          parts: [{ kind: "resistor", ohms: 4700, from: "b20", to: "b25" }],
        },
        {
          title: "The yellow LED, from the collector to ground",
          parts: [
            { kind: "resistor", ohms: 470, from: "a26", to: "a29" },
            { kind: "led", led: "yellow", anode: "e29", cathode: "e30" },
            { kind: "wire", from: "a30", to: "top-29", role: "ground" },
          ],
        },
      ],
      script: "from machine import Pin\n\nPin(17, Pin.OUT).off()",
      test: "The yellow LED lights, since GP17 is low, and stays lit until the Pico is unplugged.",
    },
  },
  "two-lights-flashing": {
    circuit: {
      name: "Two lights flashing",
      description:
        "A green light and a blue one, which two 2N3904s, crosswise, flash in turn, on three AA batteries.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 4.5, rails: "bottom" },
      leds: [
        { id: "green", name: "green LED", colour: "green" },
        { id: "blue", name: "blue LED", colour: "blue" },
      ],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "The left transistor and its base resistor",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f9", base: "f10", collector: "f11" },
            { kind: "wire", from: "j9", to: "bottom-9", role: "ground" },
            { kind: "resistor", ohms: 33000, from: "j10", to: "bottom+10" },
          ],
        },
        {
          title: "The green LED",
          parts: [
            { kind: "led", led: "green", anode: "f5", cathode: "f6" },
            { kind: "wire", from: "j5", to: "bottom+5", role: "power" },
            { kind: "resistor", ohms: 330, from: "h6", to: "h11" },
          ],
        },
        {
          title: "The right transistor and its base resistor",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f20", base: "f21", collector: "f22" },
            { kind: "wire", from: "j20", to: "bottom-20", role: "ground" },
            { kind: "resistor", ohms: 33000, from: "j21", to: "bottom+21" },
          ],
        },
        {
          title: "The blue LED",
          parts: [
            { kind: "led", led: "blue", anode: "f27", cathode: "f26" },
            { kind: "wire", from: "j27", to: "bottom+27", role: "power" },
            { kind: "resistor", ohms: 330, from: "h22", to: "h26" },
          ],
        },
        {
          title: "A capacitor from the left collector to the right base",
          parts: [
            { kind: "electrolytic", microfarads: 47, plus: "f14", minus: "f15" },
            { kind: "wire", from: "g11", to: "g14", role: "signal" },
            { kind: "wire", from: "h15", to: "h21", role: "signal" },
          ],
        },
        {
          title: "A capacitor from the right collector to the left base",
          parts: [
            { kind: "electrolytic", microfarads: 4.7, plus: "f18", minus: "f17" },
            { kind: "wire", from: "g22", to: "g18", role: "signal" },
            { kind: "wire", from: "i17", to: "i10", role: "signal" },
          ],
        },
      ],
      test: "The green LED and the blue one flash in turn, the green one dark only for a moment.",
    },
  },
  "two-lights-latched": {
    circuit: {
      name: "Two lights latched",
      description:
        "A blue light and a yellow one, which two 2N3904s, crosswise, keep one or the other lit, BTN1 lighting the blue one and BTN2 the yellow, on three AA batteries.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 4.5, rails: "bottom" },
      leds: [
        { id: "blue", name: "blue LED", colour: "blue" },
        { id: "yellow", name: "yellow LED", colour: "yellow" },
      ],
      buttons: [
        { id: "left", name: "BTN1", colour: "blue" },
        { id: "right", name: "BTN2", colour: "yellow" },
      ],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "The left transistor",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f7", base: "f8", collector: "f9" },
            { kind: "wire", from: "j7", to: "bottom-7", role: "ground" },
          ],
        },
        {
          title: "The blue LED",
          parts: [
            { kind: "led", led: "blue", anode: "f11", cathode: "f10" },
            { kind: "wire", from: "j9", to: "j10", role: "signal" },
            { kind: "resistor", ohms: 1000, from: "j11", to: "bottom+11" },
          ],
        },
        {
          title: "The right transistor",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f21", base: "f22", collector: "f23" },
            { kind: "wire", from: "j21", to: "bottom-21", role: "ground" },
          ],
        },
        {
          title: "The yellow LED",
          parts: [
            { kind: "led", led: "yellow", anode: "f25", cathode: "f24" },
            { kind: "wire", from: "j23", to: "j24", role: "signal" },
            { kind: "resistor", ohms: 1000, from: "j25", to: "bottom+25" },
          ],
        },
        {
          title: "Two resistors crosswise",
          parts: [
            { kind: "resistor", ohms: 22000, from: "h9", to: "h22" },
            { kind: "resistor", ohms: 22000, from: "i23", to: "i8" },
          ],
        },
        {
          title: "BTN1, from + to the left base",
          parts: [
            { kind: "button", button: "left", columns: [3, 5] },
            { kind: "wire", from: "j5", to: "bottom+5", role: "power" },
            { kind: "resistor", ohms: 22000, from: "g3", to: "g8" },
          ],
        },
        {
          title: "BTN2, from + to the right base",
          parts: [
            { kind: "button", button: "right", columns: [27, 29] },
            { kind: "wire", from: "j27", to: "bottom+27", role: "power" },
            { kind: "resistor", ohms: 22000, from: "g29", to: "g22" },
          ],
        },
      ],
      test: "Press BTN1 and let it go: the blue LED lights and stays lit, until BTN2 lights the yellow one instead.",
    },
  },
  "two-lights-flashing-with-a-buzzer": {
    circuit: {
      name: "Two lights flashing, with a buzzer",
      description:
        "A green light and a blue one, which two 2N3904s, crosswise, flash in turn, and an active buzzer beside the green one, which beeps each time it lights, on three AA batteries.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 4.5, rails: "bottom" },
      leds: [
        { id: "green", name: "green LED", colour: "green" },
        { id: "blue", name: "blue LED", colour: "blue" },
      ],
      buttons: [],
      buzzers: [{ id: "buzzer", name: "buzzer" }],
    },
    layout: {
      steps: [
        {
          title: "The left transistor and its base resistor",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f10", base: "f11", collector: "f12" },
            { kind: "wire", from: "j10", to: "bottom-10", role: "ground" },
            { kind: "resistor", ohms: 10000, from: "j11", to: "bottom+11" },
          ],
        },
        {
          title: "The buzzer",
          parts: [
            { kind: "buzzer", buzzer: "buzzer", plus: "f2", minus: "f5" },
            { kind: "wire", from: "j2", to: "bottom+2", role: "power" },
            { kind: "wire", from: "g5", to: "g12", role: "signal" },
          ],
        },
        {
          title: "The green LED",
          parts: [
            { kind: "led", led: "green", anode: "f7", cathode: "f8" },
            { kind: "wire", from: "j7", to: "bottom+7", role: "power" },
            { kind: "resistor", ohms: 220, from: "h8", to: "h5" },
          ],
        },
        {
          title: "The buzzer's pull-up",
          parts: [{ kind: "resistor", ohms: 1000, from: "j5", to: "bottom+5" }],
        },
        {
          title: "The right transistor and its base resistor",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f21", base: "f22", collector: "f23" },
            { kind: "wire", from: "j21", to: "bottom-21", role: "ground" },
            { kind: "resistor", ohms: 47000, from: "j22", to: "bottom+22" },
          ],
        },
        {
          title: "The blue LED",
          parts: [
            { kind: "led", led: "blue", anode: "f28", cathode: "f27" },
            { kind: "wire", from: "j28", to: "bottom+28", role: "power" },
            { kind: "resistor", ohms: 220, from: "h23", to: "h27" },
          ],
        },
        {
          title: "A capacitor from the left collector to the right base",
          parts: [
            { kind: "electrolytic", microfarads: 10, plus: "f17", minus: "f18" },
            { kind: "wire", from: "i17", to: "i12", role: "signal" },
            { kind: "wire", from: "h18", to: "h22", role: "signal" },
          ],
        },
        {
          title: "A capacitor from the right collector to the left base",
          parts: [
            { kind: "electrolytic", microfarads: 220, plus: "f15", minus: "f14" },
            { kind: "wire", from: "g23", to: "g15", role: "signal" },
            { kind: "wire", from: "h14", to: "h11", role: "signal" },
          ],
        },
      ],
      test: "The green LED and the blue one flash in turn, and the buzzer beeps each time the green one lights.",
    },
  },
  "lights-kept-apart-by-diodes": {
    circuit: {
      name: "Three lights, two diodes",
      description:
        "BTN1 lights a red light and an orange one, and BTN2 a blue light and the same orange one, two diodes keeping each button from the other's own light, on three AA batteries.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 4.5, rails: "bottom" },
      leds: [
        { id: "red", name: "red LED", colour: "red" },
        { id: "blue", name: "blue LED", colour: "blue" },
        { id: "orange", name: "orange LED", colour: "orange" },
      ],
      buttons: [
        { id: "left", name: "BTN1", colour: "blue" },
        { id: "right", name: "BTN2", colour: "yellow" },
      ],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "BTN1 and BTN2, from +",
          parts: [
            { kind: "wire", from: "j16", to: "bottom+16", role: "power" },
            { kind: "button", button: "left", columns: [14, 16] },
            { kind: "wire", from: "j25", to: "bottom+25", role: "power" },
            { kind: "button", button: "right", columns: [23, 25] },
          ],
        },
        {
          title: "The red LED, from BTN1",
          parts: [
            { kind: "resistor", ohms: 330, from: "h14", to: "h8" },
            { kind: "led", led: "red", anode: "f8", cathode: "f7" },
            { kind: "wire", from: "j7", to: "bottom-7", role: "ground" },
          ],
        },
        {
          title: "The blue LED, from BTN2",
          parts: [
            { kind: "resistor", ohms: 220, from: "i23", to: "i28" },
            { kind: "led", led: "blue", anode: "h28", cathode: "h29" },
            { kind: "wire", from: "j29", to: "bottom-29", role: "ground" },
          ],
        },
        {
          title: "The orange LED, its resistor under its short leg",
          parts: [
            { kind: "led", led: "orange", anode: "f11", cathode: "f10" },
            { kind: "resistor", ohms: 470, from: "j10", to: "bottom-10" },
            { kind: "wire", from: "g18", to: "g11", role: "signal" },
          ],
        },
        {
          title: "A diode from each button to the orange LED",
          parts: [
            { kind: "diode", model: "1N4007", anode: "i14", cathode: "i18" },
            { kind: "diode", model: "1N4148", anode: "j23", cathode: "j18" },
          ],
        },
      ],
      test: "Hold BTN1 down and the red LED and the orange one light; hold BTN2 down and the blue one and the orange one do.",
    },
  },
  "capacitor-timed-by-two-pins": {
    circuit: {
      name: "A capacitor and two pins",
      description:
        "A ceramic capacitor that GP14 charges through a resistor while GP13 reads it, and the Pico counts how long that takes.",
      credit: CREDIT,
      leds: [],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Ground on the bottom − rail",
          parts: [{ kind: "wire", from: "j14", to: "bottom-14", role: "ground" }],
        },
        {
          title: "The capacitor, one leg on ground",
          parts: [
            { kind: "ceramic", nanofarads: 47, from: "f26", to: "f27" },
            { kind: "wire", from: "j27", to: "bottom-27", role: "ground" },
          ],
        },
        {
          title: "Its resistor from GP14, and GP13 to read it",
          parts: [
            { kind: "resistor", ohms: 6800, from: "i20", to: "i26" },
            { kind: "wire", from: "j18", to: "j26", role: "signal" },
          ],
        },
      ],
      script:
        "from machine import Pin\nfrom time import sleep, ticks_diff, ticks_us\n\ncharge = Pin(14, Pin.OUT, value=0)\nsense = Pin(13, Pin.IN)\nsleep(0.1)\nstart = ticks_us()\ncharge.on()\nwhile not sense.value():\n    pass\nprint(ticks_diff(ticks_us(), start))",
      test: "The script prints how long the capacitor took to charge, in microseconds.",
    },
  },
  "lights-chosen-by-a-slide-switch": {
    circuit: {
      name: "A light each way",
      description:
        "A slide switch lights a yellow light one way and a red one the other, on two AA batteries.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 3, rails: "bottom" },
      leds: [
        { id: "yellow", name: "yellow LED", colour: "yellow" },
        { id: "red", name: "red LED", colour: "red" },
      ],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "The slide switch, its middle leg on +",
          parts: [
            { kind: "slideSwitch", left: "f19", middle: "f20", right: "f21" },
            { kind: "wire", from: "j20", to: "bottom+20", role: "power" },
          ],
        },
        {
          title: "The yellow LED, from its left leg",
          parts: [
            { kind: "resistor", ohms: 220, from: "i19", to: "i14" },
            { kind: "led", led: "yellow", anode: "g14", cathode: "g13" },
            { kind: "wire", from: "j13", to: "bottom-13", role: "ground" },
          ],
        },
        {
          title: "The red LED, from its right leg",
          parts: [
            { kind: "resistor", ohms: 220, from: "h21", to: "h26" },
            { kind: "led", led: "red", anode: "f26", cathode: "f27" },
            { kind: "wire", from: "j27", to: "bottom-27", role: "ground" },
          ],
        },
      ],
      test: "Slide the switch one way and the yellow LED lights; slide it the other way and the red one does instead.",
    },
  },
  "slide-potentiometer-read-by-an-analogue-pin": {
    circuit: {
      name: "A potentiometer on GP26",
      description:
        "A slide potentiometer that the Pico reads on GP26, lying across two breadboards.",
      credit: CREDIT,
      leds: [],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "The slide potentiometer, across both breadboards",
          parts: [
            { kind: "slidePotentiometer", ohms: 10000, wiper: "a11", end: "a9", otherEnd: "2:e9" },
          ],
        },
        {
          title: "3V3 to its other end",
          parts: [
            { kind: "wire", from: "a6", to: "2:e6", role: "power" },
            { kind: "wire", from: "2:d6", to: "2:d9", role: "power" },
          ],
        },
      ],
      script:
        "from machine import ADC, Pin\nfrom time import sleep\n\npotentiometer = ADC(Pin(26))\n\nwhile True:\n    print(potentiometer.read_u16())\n    sleep(0.2)",
      test: "The script prints the potentiometer's reading, which follows the knob from one end of its travel to the other.",
    },
  },
  "switches-read-by-pull-ups": {
    circuit: {
      name: "Two switches on GP16 and GP17",
      description:
        "A DIP switch of two switches, each from ground to a pin the Pico pulls up, GP16 and GP17.",
      credit: CREDIT,
      leds: [],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Ground on the bottom − rail",
          parts: [{ kind: "wire", from: "j19", to: "bottom-19", role: "ground" }],
        },
        {
          title: "The DIP switch, across the channel",
          parts: [{ kind: "dipSwitch", switches: 2, column: 22 }],
        },
        {
          title: "Each switch's bottom leg to ground",
          parts: [
            { kind: "wire", from: "j22", to: "bottom-22", role: "ground" },
            { kind: "wire", from: "j23", to: "bottom-23", role: "ground" },
          ],
        },
        {
          title: "Each switch's top leg to its pin",
          parts: [
            { kind: "wire", from: "a22", to: "a21", role: "signal" },
            { kind: "wire", from: "b23", to: "b20", role: "signal" },
          ],
        },
      ],
      script:
        "from machine import Pin\nfrom time import sleep\n\nfirst = Pin(16, Pin.IN, Pin.PULL_UP)\nsecond = Pin(17, Pin.IN, Pin.PULL_UP)\n\nwhile True:\n    print(first.value() == 0, second.value() == 0)\n    sleep(0.5)",
      test: "The script prints whether each switch is on, twice a second.",
    },
  },
  "motion-sensor-and-light": {
    circuit: {
      name: "A motion sensor and a light",
      description:
        "A PIR motion sensor beside the board, read on GP22, and a red light on GP15 that lights for two seconds when the sensor sees movement.",
      credit: CREDIT,
      leds: [{ id: "red", name: "red LED", pin: { kind: "gpio", gpio: 15 }, colour: "red" }],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect the bottom − rail to ground",
          parts: [{ kind: "wire", from: "j19", to: "bottom-19", role: "ground" }],
        },
        {
          title: "Motion sensor on GP22",
          note: "It takes its power from VBUS, the USB's own, rather than 3V3, and holds its pin high while it sees movement.",
          parts: [
            { kind: "pir", name: "motion sensor", power: "a2", output: "a13", ground: "a14" },
          ],
        },
        {
          title: "Red LED on GP15",
          parts: [
            { kind: "resistor", ohms: 330, from: "j21", to: "j26" },
            { kind: "led", led: "red", anode: "i26", cathode: "i27" },
            { kind: "wire", from: "j27", to: "bottom-27", role: "ground" },
          ],
        },
      ],
      script:
        "from machine import Pin\nfrom time import sleep\n\nred_led = Pin(15, Pin.OUT)\nmotion_sensor = Pin(22, Pin.IN)\n\ntry:\n    while True:\n        if motion_sensor.value():\n            red_led.value(1)\n            sleep(2)\n            red_led.value(0)\n            while motion_sensor.value():\n                sleep(0.05)\n        sleep(0.05)\nfinally:\n    red_led.value(0)",
      test: "Wait a minute for the sensor to settle, then wave a hand over its dome: the red LED lights for two seconds. Press Stop in Thonny to end the script.",
    },
  },
  "screen-on-i2c": {
    circuit: {
      name: "A screen on I2C",
      description:
        "A character LCD beside the board, written to over I2C1 on GP14 and GP15, its power from VBUS.",
      credit: CREDIT,
      leds: [],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Take VBUS over the board",
          parts: [{ kind: "wire", from: "a2", to: "a23", role: "power", arch: true }],
        },
        {
          title: "Bring VBUS across the channel",
          parts: [{ kind: "wire", from: "e23", to: "f23", role: "power" }],
        },
        {
          title: "LCD on GP14 and GP15",
          parts: [
            {
              kind: "lcd",
              name: "LCD",
              ground: "j19",
              power: "j23",
              data: "j20",
              clock: "j21",
            },
          ],
        },
      ],
      script:
        'from machine import I2C, Pin\nfrom pico_i2c_lcd import I2cLcd\n\ni2c = I2C(1, sda=Pin(14), scl=Pin(15), freq=400000)\nlcd = I2cLcd(i2c, 0x27, 2, 16)\nlcd.putstr("Hello, world!")',
      libraries: [
        {
          name: "RPI-PICO-I2C-LCD",
          url: "https://github.com/T-622/RPI-PICO-I2C-LCD",
          files: [
            "https://raw.githubusercontent.com/T-622/RPI-PICO-I2C-LCD/main/lcd_api.py",
            "https://raw.githubusercontent.com/T-622/RPI-PICO-I2C-LCD/main/pico_i2c_lcd.py",
          ],
        },
      ],
      test: "The screen writes Hello, world! on its top row.",
    },
  },
  "bar-graph-through-a-resistor-array": {
    circuit: {
      name: "A bar graph on GP14 and GP15",
      description:
        "An LED bar graph of two red segments, each lit by a pin of its own, GP15 and GP14, through a resistor array to ground.",
      credit: CREDIT,
      leds: [],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "The bar graph, across the channel",
          parts: [{ kind: "barGraph", segments: 2, colour: "red", column: 25 }],
        },
        {
          title: "The resistor array, above its cathodes",
          parts: [{ kind: "resistorArray", ohms: 330, resistors: 2, common: "a24" }],
        },
        {
          title: "Its common leg to ground",
          parts: [{ kind: "wire", from: "b19", to: "b24", role: "ground" }],
        },
        {
          title: "Each anode to its pin",
          parts: [
            { kind: "wire", from: "j21", to: "j25", role: "signal" },
            { kind: "wire", from: "i20", to: "i26", role: "signal" },
          ],
        },
      ],
      script:
        "from machine import Pin\nfrom time import sleep\n\nsegments = [Pin(15, Pin.OUT), Pin(14, Pin.OUT)]\n\nwhile True:\n    for segment in segments:\n        segment.toggle()\n        sleep(0.5)",
      test: "The bar graph's two segments light and go out in turn.",
    },
  },
  "sensor-on-i2c": {
    circuit: {
      name: "A temperature sensor on I2C",
      description:
        "A DHT20 temperature and humidity sensor in the board, read over I2C1 on GP14 and GP15, its power from 3V3.",
      credit: CREDIT,
      leds: [],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Bring 3V3 past the Pico's end",
          parts: [
            { kind: "wire", from: "b6", to: "b22", role: "power" },
            { kind: "wire", from: "e22", to: "f22", role: "power" },
          ],
        },
        {
          title: "Connect the bottom − rail to ground",
          parts: [{ kind: "wire", from: "j19", to: "bottom-19", role: "ground" }],
        },
        {
          title: "DHT20 on GP14 and GP15",
          parts: [
            {
              kind: "temperatureSensor",
              model: "DHT20",
              power: "f24",
              data: "f25",
              ground: "f26",
              clock: "f27",
            },
            { kind: "wire", from: "h22", to: "h24", role: "power" },
            { kind: "wire", from: "j20", to: "j25", role: "signal" },
            { kind: "wire", from: "j26", to: "bottom-26", role: "ground" },
            { kind: "wire", from: "i21", to: "i27", role: "signal" },
          ],
        },
      ],
      script:
        "from machine import I2C, Pin\nfrom dht20 import DHT20\n\ni2c = I2C(1, sda=Pin(14), scl=Pin(15))\nsensor = DHT20(i2c)\nprint(sensor.measure()['t'])",
      libraries: [
        {
          name: "pico-dht20",
          url: "https://github.com/flrrth/pico-dht20",
          files: ["https://raw.githubusercontent.com/flrrth/pico-dht20/main/dht20/dht20.py"],
        },
      ],
      test: "Thonny's shell shows the temperature.",
    },
  },
  "light-dependent-resistor-read": {
    circuit: {
      name: "A light sensor",
      description:
        "A light-dependent resistor from 3V3 to GP27, and a resistor from GP27 to ground, which GP27 reads.",
      credit: CREDIT,
      leds: [],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect the top − rail to ground",
          parts: [{ kind: "wire", from: "a4", to: "top-4", role: "ground" }],
        },
        {
          title: "Bring 3V3 past the Pico's end",
          parts: [{ kind: "wire", from: "a6", to: "a24", role: "power" }],
        },
        {
          title: "The light-dependent resistor, on GP27",
          parts: [
            { kind: "lightDependentResistor", from: "e24", to: "e25" },
            { kind: "wire", from: "b10", to: "b25", role: "signal" },
            { kind: "resistor", ohms: 10000, from: "a25", to: "top-25" },
          ],
        },
      ],
      script:
        "from machine import ADC\n\nsensor = ADC(27)\nprint(sensor.read_u16() * 100 // 65535)",
      test: "Thonny's shell shows the light, which falls when the sensor is covered.",
    },
  },
  "phototransistor-read": {
    circuit: {
      name: "A phototransistor light sensor",
      description:
        "A phototransistor from 3V3 to GP27, and a resistor from GP27 to ground, which GP27 reads.",
      credit: CREDIT,
      leds: [],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect the top − rail to ground",
          parts: [{ kind: "wire", from: "a4", to: "top-4", role: "ground" }],
        },
        {
          title: "Bring 3V3 past the Pico's end",
          parts: [{ kind: "wire", from: "a6", to: "a24", role: "power" }],
        },
        {
          title: "The phototransistor, on GP27",
          parts: [
            { kind: "phototransistor", collector: "e24", emitter: "e25" },
            { kind: "wire", from: "b10", to: "b25", role: "signal" },
            { kind: "resistor", ohms: 10000, from: "a25", to: "top-25" },
          ],
        },
      ],
      script:
        "from machine import ADC\n\nsensor = ADC(27)\nprint(sensor.read_u16() * 100 // 65535)",
      test: "Thonny's shell shows the light, which falls when the sensor is covered.",
    },
  },
  "two-lights-flashing-on-a-full-size-board": {
    circuit: {
      name: "Two lights flashing on a full-size board",
      description:
        "The two lights flashing, on the right half of a full-size breadboard, its bottom rails joined across their middle.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 4.5, rails: "bottom", breadboard: "full" },
      leds: [
        { id: "green", name: "green LED", colour: "green" },
        { id: "blue", name: "blue LED", colour: "blue" },
      ],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Join each bottom rail's two halves",
          note: "Some full-size boards split their rails in the middle, and these wires join the halves.",
          parts: [
            { kind: "wire", from: "bottom+29", to: "bottom+31", role: "power" },
            { kind: "wire", from: "bottom-29", to: "bottom-31", role: "ground" },
          ],
        },
        {
          title: "The left transistor and its base resistor",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f39", base: "f40", collector: "f41" },
            { kind: "wire", from: "j39", to: "bottom-39", role: "ground" },
            { kind: "resistor", ohms: 33000, from: "j40", to: "bottom+40" },
          ],
        },
        {
          title: "The green LED",
          parts: [
            { kind: "led", led: "green", anode: "f35", cathode: "f36" },
            { kind: "wire", from: "j35", to: "bottom+35", role: "power" },
            { kind: "resistor", ohms: 330, from: "h36", to: "h41" },
          ],
        },
        {
          title: "The right transistor and its base resistor",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f50", base: "f51", collector: "f52" },
            { kind: "wire", from: "j50", to: "bottom-50", role: "ground" },
            { kind: "resistor", ohms: 33000, from: "j51", to: "bottom+51" },
          ],
        },
        {
          title: "The blue LED",
          parts: [
            { kind: "led", led: "blue", anode: "f57", cathode: "f56" },
            { kind: "wire", from: "j57", to: "bottom+57", role: "power" },
            { kind: "resistor", ohms: 330, from: "h52", to: "h56" },
          ],
        },
        {
          title: "A capacitor from the left collector to the right base",
          parts: [
            { kind: "electrolytic", microfarads: 47, plus: "f44", minus: "f45" },
            { kind: "wire", from: "g41", to: "g44", role: "signal" },
            { kind: "wire", from: "h45", to: "h51", role: "signal" },
          ],
        },
        {
          title: "A capacitor from the right collector to the left base",
          parts: [
            { kind: "electrolytic", microfarads: 4.7, plus: "f48", minus: "f47" },
            { kind: "wire", from: "g52", to: "g48", role: "signal" },
            { kind: "wire", from: "i47", to: "i40", role: "signal" },
          ],
        },
      ],
      test: "The green LED and the blue one flash in turn, the green one dark only for a moment.",
    },
  },
  "flashing-stopped-by-a-latch": {
    circuit: {
      name: "Flashing stopped by a latch",
      description:
        "Two lights latched on the left half of a full-size breadboard, and two flashing on the right with a buzzer, which a Schottky diode stops while the yellow light is lit.",
      credit: SUPPLY_CREDIT,
      supply: { volts: 4.5, rails: "bottom", breadboard: "full" },
      leds: [
        { id: "blue", name: "blue LED", colour: "blue" },
        { id: "yellow", name: "yellow LED", colour: "yellow" },
        { id: "green", name: "green LED", colour: "green" },
        { id: "white", name: "white LED", colour: "white" },
      ],
      buttons: [
        { id: "left", name: "BTN1", colour: "blue" },
        { id: "right", name: "BTN2", colour: "yellow" },
      ],
      buzzers: [{ id: "buzzer", name: "buzzer" }],
    },
    layout: {
      steps: [
        {
          title: "Join each bottom rail's two halves",
          parts: [
            { kind: "wire", from: "bottom+29", to: "bottom+32", role: "power" },
            { kind: "wire", from: "bottom-29", to: "bottom-31", role: "ground" },
          ],
        },
        {
          title: "The latch's left transistor and the blue LED",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f7", base: "f8", collector: "f9" },
            { kind: "wire", from: "j7", to: "bottom-7", role: "ground" },
            { kind: "led", led: "blue", anode: "f11", cathode: "f10" },
            { kind: "wire", from: "j9", to: "j10", role: "signal" },
            { kind: "resistor", ohms: 1000, from: "j11", to: "bottom+11" },
          ],
        },
        {
          title: "The latch's right transistor and the yellow LED",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f21", base: "f22", collector: "f23" },
            { kind: "wire", from: "j21", to: "bottom-21", role: "ground" },
            { kind: "led", led: "yellow", anode: "f25", cathode: "f24" },
            { kind: "wire", from: "j23", to: "j24", role: "signal" },
            { kind: "resistor", ohms: 1000, from: "j25", to: "bottom+25" },
          ],
        },
        {
          title: "Two resistors crosswise",
          parts: [
            { kind: "resistor", ohms: 22000, from: "h9", to: "h22" },
            { kind: "resistor", ohms: 22000, from: "i23", to: "i8" },
          ],
        },
        {
          title: "BTN1 and BTN2",
          parts: [
            { kind: "button", button: "left", columns: [3, 5] },
            { kind: "wire", from: "j5", to: "bottom+5", role: "power" },
            { kind: "resistor", ohms: 47000, from: "g3", to: "g8" },
            { kind: "button", button: "right", columns: [15, 17] },
            { kind: "wire", from: "j15", to: "bottom+15", role: "power" },
            { kind: "resistor", ohms: 47000, from: "g17", to: "g22" },
          ],
        },
        {
          title: "The flasher's left transistor, the buzzer and the green LED",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f40", base: "f41", collector: "f42" },
            { kind: "wire", from: "j40", to: "bottom-40", role: "ground" },
            { kind: "resistor", ohms: 10000, from: "j41", to: "bottom+41" },
            { kind: "buzzer", buzzer: "buzzer", plus: "f31", minus: "f34" },
            { kind: "wire", from: "j31", to: "bottom+31", role: "power" },
            { kind: "wire", from: "g34", to: "g42", role: "signal" },
            { kind: "led", led: "green", anode: "f38", cathode: "f37" },
            { kind: "wire", from: "j38", to: "bottom+38", role: "power" },
            { kind: "resistor", ohms: 220, from: "h37", to: "h34" },
            { kind: "resistor", ohms: 1000, from: "j34", to: "bottom+34" },
          ],
        },
        {
          title: "The flasher's right transistor and the white LED",
          parts: [
            { kind: "transistor", model: "2N3904", emitter: "f51", base: "f52", collector: "f53" },
            { kind: "wire", from: "j51", to: "bottom-51", role: "ground" },
            { kind: "resistor", ohms: 47000, from: "j52", to: "bottom+52" },
            { kind: "led", led: "white", anode: "f58", cathode: "f57" },
            { kind: "wire", from: "j58", to: "bottom+58", role: "power" },
            { kind: "resistor", ohms: 220, from: "h53", to: "h57" },
          ],
        },
        {
          title: "The two capacitors",
          parts: [
            { kind: "electrolytic", microfarads: 10, plus: "f47", minus: "f48" },
            { kind: "wire", from: "i47", to: "i42", role: "signal" },
            { kind: "wire", from: "h48", to: "h52", role: "signal" },
            { kind: "electrolytic", microfarads: 220, plus: "f45", minus: "f44" },
            { kind: "wire", from: "g53", to: "g45", role: "signal" },
            { kind: "wire", from: "h44", to: "h41", role: "signal" },
          ],
        },
        {
          title: "The diode from the flasher to the latch",
          parts: [
            { kind: "diode", model: "1N5819", anode: "h29", cathode: "h24" },
            { kind: "wire", from: "j29", to: "j44", role: "signal", arch: true },
          ],
        },
      ],
      test: "Press BTN2: the yellow LED lights and the flasher stops, silent. Press BTN1: the blue LED lights, and the green LED and the white one flash in turn, the buzzer beeping with the green one.",
    },
  },
  "light-and-button-on-a-zero": {
    circuit: {
      name: "A light and a button on a Zero",
      description:
        "A Zero below the board, a red light, and a push button pulled down so its pin reads low until it is held.",
      credit: ZERO_CREDIT,
      zero: true,
      leds: [{ id: "red", name: "red LED", pin: { kind: "gpio", gpio: 25 }, colour: "red" }],
      buttons: [{ id: "button", name: "BTN1", pin: { kind: "gpio", gpio: 27 }, colour: "red" }],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Connect the bottom − rail to ground",
          parts: [{ kind: "jumper", pin: 20, to: "bottom-15" }],
        },
        {
          title: "BTN1 on GPIO27",
          parts: [
            { kind: "jumper", pin: 13, to: "j12" },
            { kind: "button", button: "button", columns: [12, 14] },
            { kind: "jumper", pin: 17, to: "j14" },
          ],
        },
        {
          title: "Hold GPIO27 low with a resistor",
          parts: [
            { kind: "resistor", ohms: 4700, from: "h12", to: "h8" },
            { kind: "wire", from: "j8", to: "bottom-8", role: "ground" },
          ],
        },
        {
          title: "Red LED on GPIO25",
          parts: [
            { kind: "jumper", pin: 22, to: "j16" },
            { kind: "resistor", ohms: 330, from: "i16", to: "i21" },
            { kind: "led", led: "red", anode: "h21", cathode: "h22" },
            { kind: "wire", from: "j22", to: "bottom-22", role: "ground" },
          ],
        },
      ],
      script:
        "from gpiozero import LED, Button\nfrom signal import pause\n\nred_led = LED(25)\nbtn1 = Button(27, pull_up=False)\n\nbtn1.when_pressed = red_led.on\nbtn1.when_released = red_led.off\n\npause()",
      test: "Hold the button down and the red LED lights. Let go and it goes out. Press Ctrl+C to end the script.",
    },
  },
  "motion-sensor-and-light-on-a-zero": {
    circuit: {
      name: "A motion sensor and a light on a Zero",
      description:
        "A PIR motion sensor past the top edge, powered from the Zero's 5V and read on GPIO22, and a red light on GPIO25.",
      credit: ZERO_CREDIT,
      zero: true,
      leds: [{ id: "red", name: "red LED", pin: { kind: "gpio", gpio: 25 }, colour: "red" }],
      buttons: [],
      buzzers: [],
    },
    layout: {
      steps: [
        {
          title: "Bring 5V, ground and GPIO22 across the channel",
          parts: [
            { kind: "jumper", pin: 4, to: "j7" },
            { kind: "wire", from: "g7", to: "d7", role: "power" },
            { kind: "jumper", pin: 9, to: "j10" },
            { kind: "wire", from: "g10", to: "d10", role: "ground" },
            { kind: "jumper", pin: 15, to: "j13" },
            { kind: "wire", from: "g13", to: "d13", role: "signal" },
          ],
        },
        {
          title: "Motion sensor on GPIO22",
          parts: [
            { kind: "pir", name: "motion sensor", power: "a7", output: "a13", ground: "a10" },
          ],
        },
        {
          title: "Red LED on GPIO25",
          parts: [
            { kind: "jumper", pin: 20, to: "bottom-15" },
            { kind: "jumper", pin: 22, to: "j16" },
            { kind: "resistor", ohms: 330, from: "i16", to: "i21" },
            { kind: "led", led: "red", anode: "h21", cathode: "h22" },
            { kind: "wire", from: "j22", to: "bottom-22", role: "ground" },
          ],
        },
      ],
      script:
        "from gpiozero import LED, MotionSensor\nfrom time import sleep\n\nred_led = LED(25)\nmotion_sensor = MotionSensor(22)\n\nwhile True:\n    motion_sensor.wait_for_motion()\n    red_led.on()\n    sleep(2)\n    red_led.off()\n    motion_sensor.wait_for_no_motion()",
      test: "Wait a minute for the sensor to settle, then wave a hand over its dome: the red LED lights for two seconds. Press Ctrl+C to end the script.",
    },
  },
};
