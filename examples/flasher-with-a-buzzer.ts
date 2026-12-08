// The flasher with a buzzer (ADR 0038, ADR 0068), after a video the owner brought: two NPN
// transistors, crosswise, each holding the other off through a capacitor, flash two blue lights in
// turn, and an active buzzer beside the left one beeps each time it lights. The video shows one
// capacitor between the two halves, and a resistor beside it; a flasher needs two, one holding each
// side off, and the resistor is the pull-up from + to the buzzer's collector, which keeps the beat
// regular. The buzzer stands at the board's left end, as in the video, and a long jumper takes its
// other leg to the left collector, the left light's resistor and the pull-up meeting it on the way.
import type { Circuit } from "ratsnest";

export default {
  format: 2,
  setup: { kind: "supply", volts: 4.5, rails: "bottom" },
  name: { en: "Flasher with a buzzer", fr: "Clignotant avec buzzer" },
  description: {
    en: "Two NPN transistors, 2N3904s, wired crosswise on three AA batteries, flash two blue LEDs in turn, and an active buzzer beeps each time the left one lights, about once a second. Each transistor's base is fed from + through a resistor, and held off for a while by a capacitor from the other's collector each time the other turns on: the left one's capacitor, the larger, holds it off for about two thirds of a second, and the right one's for about a third.",
    fr: "Deux transistors NPN, des 2N3904, câblés en croix sur trois piles AA, font clignoter tour à tour deux LED bleues, et un buzzer actif bipe chaque fois que celle de gauche s’allume, à peu près une fois par seconde. La base de chaque transistor est alimentée depuis le + à travers une résistance, et bloquée un moment par un condensateur venu du collecteur de l’autre, chaque fois que l’autre devient passant : le condensateur de celui de gauche, le plus grand, le bloque environ deux tiers de seconde, et le condensateur de celui de droite, environ un tiers.",
  },
  credit: {
    en: "This drawing comes from the one ratsnest makes of the Pico 2 W, adapting the Raspberry Pi Pico 2 W pinout, © Raspberry Pi Ltd, under CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), and is shared under the same licence. Set in Nunito, under the SIL Open Font License 1.1.",
    fr: "Ce dessin vient de celui que ratsnest fait du Pico 2 W, en adaptant le brochage du Raspberry Pi Pico 2 W, © Raspberry Pi Ltd, sous licence CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), et il est partagé sous la même licence. Composé en Nunito, sous la licence SIL Open Font 1.1.",
  },
  leds: [
    { id: "left", name: { en: "left LED", fr: "LED de gauche" }, colour: "blue" },
    { id: "right", name: { en: "right LED", fr: "LED de droite" }, colour: "blue" },
  ],
  buzzers: [{ id: "buzzer", name: { en: "buzzer", fr: "buzzer" } }],
  steps: [
    {
      title: {
        en: "The left transistor, its emitter on −",
        fr: "Le transistor de gauche, son émetteur au −",
      },
      note: {
        en: "Its flat face, where its type and model are printed, faces you. Every part stands in row f, and its legs are reached from the rows below. Its base resistor is the smaller of the two, so that it can carry the buzzer as well as its LED.",
        fr: "Sa face plate, où sont imprimés son type et son modèle, est tournée vers vous. Chaque composant est planté dans la rangée f, et on rejoint ses pattes par les rangées du dessous. Sa résistance de base est la plus petite des deux, pour qu’il puisse porter le buzzer en plus de sa LED.",
      },
      parts: [
        { kind: "transistor", model: "2N3904", emitter: "f10", base: "f11", collector: "f12" },
        { kind: "wire", from: "j10", to: "bottom-10", role: "ground" },
        { kind: "resistor", ohms: 10000, from: "j11", to: "bottom+11" },
      ],
    },
    {
      title: {
        en: "The buzzer, from + to the left collector",
        fr: "Le buzzer, du + au collecteur de gauche",
      },
      note: {
        en: "Its + leg, marked on its top or the longer one, goes on the left. A long jumper takes its other leg to the collector.",
        fr: "Sa patte +, marquée sur le dessus ou la plus longue, va à gauche. Un long cavalier emmène son autre patte jusqu’au collecteur.",
      },
      parts: [
        { kind: "buzzer", buzzer: "buzzer", plus: "f2", minus: "f5" },
        { kind: "wire", from: "j2", to: "bottom+2", role: "power" },
        { kind: "wire", from: "g5", to: "g12", role: "signal" },
      ],
    },
    {
      title: {
        en: "The left LED, from + to the left collector",
        fr: "La LED de gauche, du + au collecteur de gauche",
      },
      note: {
        en: "Its resistor goes back to the buzzer's other leg, which the jumper joins to the collector, so that the LED lights while the buzzer beeps.",
        fr: "Sa résistance revient à l’autre patte du buzzer, que le cavalier relie au collecteur, pour que la LED s’allume pendant que le buzzer bipe.",
      },
      parts: [
        { kind: "led", led: "left", anode: "f7", cathode: "f8" },
        { kind: "wire", from: "j7", to: "bottom+7", role: "power" },
        { kind: "resistor", ohms: 220, from: "h8", to: "h5" },
      ],
    },
    {
      title: {
        en: "A resistor, from + to the left collector",
        fr: "Une résistance, du + au collecteur de gauche",
      },
      note: {
        en: "It also goes to the buzzer's other leg. It charges the capacitor of the next steps while the left transistor is off, so that the buzzer stays silent then, and every beat is the same.",
        fr: "Elle aussi va à l’autre patte du buzzer. Elle charge le condensateur des étapes suivantes pendant que le transistor de gauche est bloqué, pour que le buzzer reste muet pendant ce temps, et que chaque battement soit le même.",
      },
      parts: [{ kind: "resistor", ohms: 1000, from: "j5", to: "bottom+5" }],
    },
    {
      title: {
        en: "The right transistor, its emitter on −",
        fr: "Le transistor de droite, son émetteur au −",
      },
      parts: [
        { kind: "transistor", model: "2N3904", emitter: "f21", base: "f22", collector: "f23" },
        { kind: "wire", from: "j21", to: "bottom-21", role: "ground" },
        { kind: "resistor", ohms: 47000, from: "j22", to: "bottom+22" },
      ],
    },
    {
      title: {
        en: "The right LED, from + to its collector",
        fr: "La LED de droite, du + à son collecteur",
      },
      parts: [
        { kind: "led", led: "right", anode: "f28", cathode: "f27" },
        { kind: "wire", from: "j28", to: "bottom+28", role: "power" },
        { kind: "resistor", ohms: 220, from: "h23", to: "h27" },
      ],
    },
    {
      title: {
        en: "A capacitor, from the left collector to the right base",
        fr: "Un condensateur, du collecteur de gauche à la base de droite",
      },
      note: {
        en: "Its + leg goes towards the collector, and its stripe towards the base. It holds the right transistor off, and lets the buzzer beep, for about a third of a second.",
        fr: "Sa patte + va du côté du collecteur, et sa bande du côté de la base. Il bloque le transistor de droite, et laisse le buzzer biper, environ un tiers de seconde.",
      },
      parts: [
        { kind: "electrolytic", microfarads: 10, plus: "f17", minus: "f18" },
        { kind: "wire", from: "i17", to: "i12", role: "signal" },
        { kind: "wire", from: "h18", to: "h22", role: "signal" },
      ],
    },
    {
      title: {
        en: "A capacitor, from the right collector to the left base",
        fr: "Un condensateur, du collecteur de droite à la base de gauche",
      },
      note: {
        en: "The larger one, its + leg towards the collector, on the right this time. It holds the left transistor off, and the buzzer silent, for about two thirds of a second.",
        fr: "Le plus grand, sa patte + du côté du collecteur, à droite cette fois. Il bloque le transistor de gauche, et fait taire le buzzer, environ deux tiers de seconde.",
      },
      parts: [
        { kind: "electrolytic", microfarads: 220, plus: "f15", minus: "f14" },
        { kind: "wire", from: "g23", to: "g15", role: "signal" },
        { kind: "wire", from: "h14", to: "h11", role: "signal" },
      ],
    },
  ],
  test: {
    en: "The two blue LEDs flash in turn, about once a second, and the buzzer beeps each time the left one lights. If the buzzer only clicks, it is a passive one: take an active one, which usually has a sticker on top.",
    fr: "Les deux LED bleues clignotent tour à tour, à peu près une fois par seconde, et le buzzer bipe chaque fois que celle de gauche s’allume. Si le buzzer ne fait que cliquer, c’est un buzzer passif : prenez-en un actif, qui a souvent un autocollant sur le dessus.",
  },
} satisfies Circuit;
