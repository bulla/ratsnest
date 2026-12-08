// The motion light on a Raspberry Pi Zero 2 W (ADR 0071): a PIR motion sensor past the board's top
// edge, the Zero past its bottom edge, and a light the script lights for two seconds when the sensor
// sees movement (ADR 0072). Not one of scratchpi's (ADR 0014).
import type { Circuit } from "ratsnest";

export default {
  format: 2,
  setup: { kind: "zero" },
  name: { en: "Motion light on a Zero", fr: "Lumière à détection de mouvement sur un Zero" },
  description: {
    en: "A PIR motion sensor above the board, a Raspberry Pi Zero 2 W below it, and a red LED. The sensor takes its power from the Zero's 5V pin and holds GPIO22 high while it sees someone move, and each time it does, the script lights the LED for two seconds.",
    fr: "Un détecteur de mouvement PIR au-dessus de la plaque, un Raspberry Pi Zero 2 W en dessous, et une LED rouge. Le détecteur prend son alimentation sur la broche 5V du Zero et met GPIO22 au niveau haut tant qu’il voit quelqu’un bouger, et chaque fois, le script allume la LED pendant deux secondes.",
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
  steps: [
    {
      title: {
        en: "Bring 5V, ground and GPIO22 across the channel",
        fr: "Amenez le 5V, la masse et GPIO22 de l’autre côté de la rainure",
      },
      note: {
        en: "The sensor lies past the top edge, so its pins are brought up to the top half, each by its own wire across the channel.",
        fr: "Le détecteur est au-delà du bord du haut, alors ses broches sont amenées dans la moitié du haut, chacune par son propre fil à travers la rainure.",
      },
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
      title: { en: "Motion sensor on GPIO22", fr: "Détecteur de mouvement sur GPIO22" },
      note: {
        en: "Push a female-to-male jumper onto each of its pins. It takes its power from 5V rather than 3V3, and holds its pin high while it sees movement. Turn its time dial fully anticlockwise, for the shortest time, and its sensitivity dial to the middle.",
        fr: "Enfoncez un fil femelle-mâle sur chacune de ses broches. Il prend son alimentation sur le 5V plutôt que sur le 3V3, et met sa broche au niveau haut tant qu’il voit du mouvement. Tournez son réglage de durée à fond dans le sens inverse des aiguilles d’une montre, pour la durée la plus courte, et son réglage de sensibilité à mi-course.",
      },
      parts: [
        {
          kind: "pir",
          name: { en: "motion sensor", fr: "détecteur de mouvement" },
          power: "a7",
          output: "a13",
          ground: "a10",
        },
      ],
    },
    {
      title: { en: "Red LED on GPIO25", fr: "LED rouge sur GPIO25" },
      parts: [
        { kind: "jumper", pin: 20, to: "bottom-15" },
        { kind: "jumper", pin: 22, to: "j16" },
        { kind: "resistor", ohms: 330, from: "i16", to: "i21" },
        { kind: "led", led: "red", anode: "h21", cathode: "h22" },
        { kind: "wire", from: "j22", to: "bottom-22", role: "ground" },
      ],
    },
  ],
  script: {
    en: `from gpiozero import LED, MotionSensor
from time import sleep

red_led = LED(25)
motion_sensor = MotionSensor(22)

while True:
    motion_sensor.wait_for_motion()
    red_led.on()
    sleep(2)
    red_led.off()
    motion_sensor.wait_for_no_motion()`,
    fr: `from gpiozero import LED, MotionSensor
from time import sleep

led_rouge = LED(25)
detecteur = MotionSensor(22)

while True:
    detecteur.wait_for_motion()
    led_rouge.on()
    sleep(2)
    led_rouge.off()
    detecteur.wait_for_no_motion()`,
  },
  test: {
    en: "Wait a minute for the sensor to settle. Then wave a hand in front of its dome, and the red LED lights for two seconds. Once the sensor has seen nothing for a few seconds, the next movement lights it again. Press Ctrl+C to end the script.",
    fr: "Attendez une minute que le détecteur se stabilise. Passez ensuite la main devant son dôme, et la LED rouge s’allume pendant deux secondes. Quand le détecteur n’a rien vu pendant quelques secondes, le mouvement suivant la rallume. Appuyez sur Ctrl+C pour terminer le script.",
  },
} satisfies Circuit;
