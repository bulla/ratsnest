// ratsnest's first example with a phototransistor (ADR 0065): the light sensor's circuit with a
// phototransistor in the light-dependent resistor's place, its collector on 3V3 and its emitter on
// GP27, an analogue pin. Not one of scratchpi's (ADR 0014).
import type { Circuit } from "ratsnest";

export default {
  format: 2,
  setup: { kind: "pico" },
  name: { en: "Phototransistor light sensor", fr: "Capteur de lumière à phototransistor" },
  description: {
    en: "A phototransistor from 3V3 to GP27, and a resistor from GP27 to ground. The brighter the light, the higher the voltage GP27 reads, and the script prints it, from 0 to 100, every second.",
    fr: "Un phototransistor du 3V3 à GP27, et une résistance de GP27 à la masse. Plus la lumière est vive, plus la tension que lit GP27 est haute, et le script l’affiche, de 0 à 100, chaque seconde.",
  },
  credit: {
    en: "The Pico 2 W is drawn from its datasheet, adapting the Raspberry Pi Pico 2 W pinout, © Raspberry Pi Ltd, under CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0). This drawing is shared under the same licence. Set in Nunito, under the SIL Open Font License 1.1.",
    fr: "Le Pico 2 W est dessiné d’après sa fiche technique, en adaptant le brochage du Raspberry Pi Pico 2 W, © Raspberry Pi Ltd, sous licence CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0). Ce dessin est partagé sous la même licence. Composé en Nunito, sous la licence SIL Open Font 1.1.",
  },
  steps: [
    {
      title: {
        en: "Connect the top − rail to ground",
        fr: "Reliez le rail − du haut à la masse",
      },
      parts: [{ kind: "wire", from: "a4", to: "top-4", role: "ground" }],
    },
    {
      title: { en: "Bring 3V3 past the Pico's end", fr: "Amenez le 3V3 au-delà du bout du Pico" },
      note: {
        en: "Take it from 3V3(OUT), along the row above the Pico.",
        fr: "Prenez-le sur 3V3(OUT), le long de la rangée au-dessus du Pico.",
      },
      parts: [{ kind: "wire", from: "a6", to: "a24", role: "power" }],
    },
    {
      title: {
        en: "The phototransistor, on GP27",
        fr: "Le phototransistor, sur GP27",
      },
      note: {
        en: "Its longer leg, the collector, goes on the left, towards 3V3. With the resistor to ground, it makes a voltage that rises with the light, and GP27 reads it.",
        fr: "Sa patte la plus longue, le collecteur, va à gauche, du côté du 3V3. Avec la résistance vers la masse, il donne une tension qui monte avec la lumière, et GP27 la lit.",
      },
      parts: [
        { kind: "phototransistor", collector: "e24", emitter: "e25" },
        { kind: "wire", from: "b10", to: "b25", role: "signal" },
        { kind: "resistor", ohms: 10000, from: "a25", to: "top-25" },
      ],
    },
  ],
  script: {
    en: `from machine import ADC
from time import sleep

sensor = ADC(27)

while True:
    light = sensor.read_u16() * 100 // 65535
    print("Light:", light)
    sleep(1)`,
    fr: `from machine import ADC
from time import sleep

capteur = ADC(27)

while True:
    lumiere = capteur.read_u16() * 100 // 65535
    print("Lumière :", lumiere)
    sleep(1)`,
  },
  test: {
    en: "Thonny's shell shows the light, from 0 to 100, every second. Cover the sensor with your hand and watch it fall, then shine a torch on it and watch it rise. Press Stop in Thonny to end the script.",
    fr: "La console de Thonny affiche la lumière, de 0 à 100, chaque seconde. Couvrez le capteur de la main et regardez-la baisser, puis éclairez-le avec une lampe de poche et regardez-la monter. Appuyez sur Arrêter dans Thonny pour terminer le script.",
  },
} satisfies Circuit;
