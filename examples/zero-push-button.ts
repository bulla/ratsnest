// ratsnest's first example on a Raspberry Pi Zero 2 W (ADR 0071): the push button, on a Zero below
// the board, each of its pins brought up by a jumper, and tested by a gpiozero script over SSH
// (ADR 0073, ADR 0074). Not one of scratchpi's (ADR 0014).
import type { Circuit } from "ratsnest";

export default {
  format: 2,
  setup: { kind: "zero" },
  name: { en: "Push button on a Zero", fr: "Bouton poussoir sur un Zero" },
  description: {
    en: "A Raspberry Pi Zero 2 W below the board, a red LED and a push button, BTN1. The button joins GPIO27 to 3V3 while it is held, and a pull-down resistor holds the pin low the rest of the time.",
    fr: "Un Raspberry Pi Zero 2 W sous la plaque, une LED rouge et un bouton poussoir, BTN1. Le bouton relie GPIO27 au 3V3 tant qu’on le tient, et une résistance de rappel à la masse maintient la broche au niveau bas le reste du temps.",
  },
  credit: {
    en: "The Zero 2 W is drawn from the dimensions Raspberry Pi Ltd publishes for it. The rest comes from the drawing ratsnest makes of the Pico 2 W, adapting the Raspberry Pi Pico 2 W pinout, © Raspberry Pi Ltd, under CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), and this drawing is shared under the same licence. Set in Nunito, under the SIL Open Font License 1.1.",
    fr: "Le Zero 2 W est dessiné d’après les dimensions que Raspberry Pi Ltd en publie. Le reste vient du dessin que ratsnest fait du Pico 2 W, en adaptant le brochage du Raspberry Pi Pico 2 W, © Raspberry Pi Ltd, sous licence CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), et ce dessin est partagé sous la même licence. Composé en Nunito, sous la licence SIL Open Font 1.1.",
  },
  leds: [
    {
      id: "red",
      name: { en: "red LED", fr: "LED rouge" },
      pin: { kind: "gpio", gpio: 25 },
      colour: "red",
    },
  ],
  buttons: [
    {
      id: "button",
      name: { en: "BTN1", fr: "BTN1" },
      pin: { kind: "gpio", gpio: 27 },
      colour: "red",
    },
  ],
  steps: [
    {
      title: {
        en: "Connect the bottom − rail to ground",
        fr: "Reliez le rail − du bas à la masse",
      },
      parts: [{ kind: "jumper", pin: 20, to: "bottom-15" }],
    },
    {
      title: { en: "BTN1 on GPIO27", fr: "BTN1 sur GPIO27" },
      note: {
        en: "The button's legs across the channel are always joined. Pressing it joins its left-hand legs to its right-hand ones, which is why it has to sit across the channel.",
        fr: "Les pattes du bouton de part et d’autre de la rainure sont toujours reliées. Appuyer relie ses pattes de gauche à ses pattes de droite ; c’est pourquoi il doit être à cheval sur la rainure.",
      },
      parts: [
        { kind: "jumper", pin: 13, to: "j12" },
        { kind: "button", button: "button", columns: [12, 14] },
        { kind: "jumper", pin: 17, to: "j14" },
      ],
    },
    {
      title: {
        en: "Hold GPIO27 low with a resistor",
        fr: "Maintenez GPIO27 au niveau bas avec une résistance",
      },
      note: {
        en: "Without it the pin floats while the button is up, and reads a press nobody made.",
        fr: "Sans elle, la broche flotte tant que le bouton est relâché, et lit un appui que personne n’a fait.",
      },
      parts: [
        { kind: "resistor", ohms: 4700, from: "h12", to: "h8" },
        { kind: "wire", from: "j8", to: "bottom-8", role: "ground" },
      ],
    },
    {
      title: { en: "Red LED on GPIO25", fr: "LED rouge sur GPIO25" },
      parts: [
        { kind: "jumper", pin: 22, to: "j16" },
        { kind: "resistor", ohms: 330, from: "i16", to: "i21" },
        { kind: "led", led: "red", anode: "h21", cathode: "h22" },
        { kind: "wire", from: "j22", to: "bottom-22", role: "ground" },
      ],
    },
  ],
  script: {
    en: `from gpiozero import LED, Button
from signal import pause

red_led = LED(25)
btn1 = Button(27, pull_up=False)

btn1.when_pressed = red_led.on
btn1.when_released = red_led.off

pause()`,
    fr: `from gpiozero import LED, Button
from signal import pause

led_rouge = LED(25)
btn1 = Button(27, pull_up=False)

btn1.when_pressed = led_rouge.on
btn1.when_released = led_rouge.off

pause()`,
  },
  test: {
    en: "Hold the button down and the red LED lights. Let go and it goes out. Press Ctrl+C to end the script.",
    fr: "Maintenez le bouton enfoncé et la LED rouge s’allume. Relâchez-le et elle s’éteint. Appuyez sur Ctrl+C pour terminer le script.",
  },
} satisfies Circuit;
