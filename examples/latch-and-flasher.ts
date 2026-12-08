// The SR latch and the flasher with a buzzer, joined (ADR 0066, ADR 0068, ADR 0070), after the video
// the owner brought: on a full-size breadboard (ADR 0069), the latch on the left half and the flasher
// on the right, as the video has them, and a Schottky diode from the flasher's left base to the
// collector under the latch's red light. RESET stops the flasher and silences its buzzer; SET starts
// it again. The latch's crosswise resistors are smaller than its own example's, so that the half that
// stops the flasher holds its collector down with any 2N3904. RESET stands inside the latch, beside
// its transistor, and the flasher's buzzer one column further left than in its own example, so that
// the diode lies clear of every value tag; a long jumper arches from it to the flasher's base.
import type { Circuit } from "ratsnest";

export default {
  format: 2,
  setup: { kind: "supply", volts: 4.5, rails: "bottom", breadboard: "full" },
  name: { en: "SR latch and flasher", fr: "Bascule RS et clignotant" },
  description: {
    en: "The SR latch and the flasher with a buzzer, side by side on a full-size breadboard and three AA batteries, joined by one Schottky diode. While the latch holds its red LED lit, the diode holds the flasher's left transistor off: the flasher stops, its right LED lit and its buzzer silent. Press SET and the latch lights its green LED instead, the diode lets nothing through, and the two blue LEDs flash in turn, the buzzer beeping with the left one.",
    fr: "La bascule RS et le clignotant avec buzzer, côte à côte sur une plaque d’essai pleine taille et trois piles AA, reliés par une diode Schottky. Tant que la bascule garde sa LED rouge allumée, la diode bloque le transistor de gauche du clignotant : le clignotant s’arrête, sa LED de droite allumée et son buzzer muet. Appuyez sur SET et la bascule allume plutôt sa LED verte, la diode ne laisse plus rien passer, et les deux LED bleues clignotent tour à tour, le buzzer bipant avec celle de gauche.",
  },
  credit: {
    en: "This drawing comes from the one ratsnest makes of the Pico 2 W, adapting the Raspberry Pi Pico 2 W pinout, © Raspberry Pi Ltd, under CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), and is shared under the same licence. Set in Nunito, under the SIL Open Font License 1.1.",
    fr: "Ce dessin vient de celui que ratsnest fait du Pico 2 W, en adaptant le brochage du Raspberry Pi Pico 2 W, © Raspberry Pi Ltd, sous licence CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), et il est partagé sous la même licence. Composé en Nunito, sous la licence SIL Open Font 1.1.",
  },
  leds: [
    { id: "green", name: { en: "green LED", fr: "LED verte" }, colour: "green" },
    { id: "red", name: { en: "red LED", fr: "LED rouge" }, colour: "red" },
    { id: "flashLeft", name: { en: "left blue LED", fr: "LED bleue de gauche" }, colour: "blue" },
    { id: "flashRight", name: { en: "right blue LED", fr: "LED bleue de droite" }, colour: "blue" },
  ],
  buttons: [
    { id: "set", name: { en: "SET", fr: "SET" }, colour: "green" },
    { id: "reset", name: { en: "RESET", fr: "RESET" }, colour: "red" },
  ],
  buzzers: [{ id: "buzzer", name: { en: "buzzer", fr: "buzzer" } }],
  steps: [
    {
      title: {
        en: "Join each bottom rail's two halves",
        fr: "Relier les deux moitiés de chaque rail du bas",
      },
      note: {
        en: "Many full-size breadboards split each rail in the middle, and the right halves would carry nothing. On a board whose rails run through, these two wires do no harm.",
        fr: "Beaucoup de plaques d’essai pleine taille coupent chaque rail en son milieu, et les moitiés de droite ne porteraient rien. Sur une plaque dont les rails sont continus, ces deux fils ne gênent pas.",
      },
      parts: [
        { kind: "wire", from: "bottom+29", to: "bottom+32", role: "power" },
        { kind: "wire", from: "bottom-29", to: "bottom-31", role: "ground" },
      ],
    },
    {
      title: {
        en: "The left transistor, its emitter on −",
        fr: "Le transistor de gauche, son émetteur au −",
      },
      note: {
        en: "Its flat face, where its type and model are printed, faces you. Every part stands in row f, and its legs are reached from the rows below.",
        fr: "Sa face plate, où sont imprimés son type et son modèle, est tournée vers vous. Chaque composant est planté dans la rangée f, et on rejoint ses pattes par les rangées du dessous.",
      },
      parts: [
        { kind: "transistor", model: "2N3904", emitter: "f7", base: "f8", collector: "f9" },
        { kind: "wire", from: "j7", to: "bottom-7", role: "ground" },
      ],
    },
    {
      title: {
        en: "The green LED, from + to its collector",
        fr: "La LED verte, du + à son collecteur",
      },
      parts: [
        { kind: "led", led: "green", anode: "f11", cathode: "f10" },
        { kind: "wire", from: "j9", to: "j10", role: "signal" },
        { kind: "resistor", ohms: 1000, from: "j11", to: "bottom+11" },
      ],
    },
    {
      title: {
        en: "The right transistor, its emitter on −",
        fr: "Le transistor de droite, son émetteur au −",
      },
      parts: [
        { kind: "transistor", model: "2N3904", emitter: "f21", base: "f22", collector: "f23" },
        { kind: "wire", from: "j21", to: "bottom-21", role: "ground" },
      ],
    },
    {
      title: {
        en: "The red LED, from + to its collector",
        fr: "La LED rouge, du + à son collecteur",
      },
      parts: [
        { kind: "led", led: "red", anode: "f25", cathode: "f24" },
        { kind: "wire", from: "j23", to: "j24", role: "signal" },
        { kind: "resistor", ohms: 1000, from: "j25", to: "bottom+25" },
      ],
    },
    {
      title: {
        en: "Two resistors crosswise, each from one collector to the other base",
        fr: "Deux résistances en croix, chacune d’un collecteur à l’autre base",
      },
      note: {
        en: "Whichever transistor is on holds its collector near −, so the other's base gets nothing and it stays off, while the one that is off feeds the other's base through its LED and keeps it on.",
        fr: "Le transistor qui conduit tient son collecteur près du −, si bien que la base de l’autre ne reçoit rien et qu’il reste bloqué, tandis que celui qui est bloqué alimente la base de l’autre à travers sa LED et le garde passant.",
      },
      parts: [
        { kind: "resistor", ohms: 22000, from: "h9", to: "h22" },
        { kind: "resistor", ohms: 22000, from: "i23", to: "i8" },
      ],
    },
    {
      title: {
        en: "SET, from + to the left base",
        fr: "SET, du + à la base de gauche",
      },
      note: {
        en: "The button's legs across the channel are always joined. Pressing it joins its right-hand legs, on +, to its left-hand ones, which feed the left base through the resistor.",
        fr: "Les pattes du bouton de part et d’autre de la rainure sont toujours reliées. Appuyer relie ses pattes de droite, sur le +, à ses pattes de gauche, qui alimentent la base de gauche à travers la résistance.",
      },
      parts: [
        { kind: "button", button: "set", columns: [3, 5] },
        { kind: "wire", from: "j5", to: "bottom+5", role: "power" },
        { kind: "resistor", ohms: 47000, from: "g3", to: "g8" },
      ],
    },
    {
      title: {
        en: "RESET, from + to the right base",
        fr: "RESET, du + à la base de droite",
      },
      note: {
        en: "It stands between the two halves of the latch, and the other way round from SET: its left-hand legs are on +, and its right-hand ones feed the right base through the resistor.",
        fr: "Il se place entre les deux moitiés de la bascule, et dans l’autre sens que SET : ses pattes de gauche sont sur le +, et ses pattes de droite alimentent la base de droite à travers la résistance.",
      },
      parts: [
        { kind: "button", button: "reset", columns: [15, 17] },
        { kind: "wire", from: "j15", to: "bottom+15", role: "power" },
        { kind: "resistor", ohms: 47000, from: "g17", to: "g22" },
      ],
    },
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
        { kind: "transistor", model: "2N3904", emitter: "f40", base: "f41", collector: "f42" },
        { kind: "wire", from: "j40", to: "bottom-40", role: "ground" },
        { kind: "resistor", ohms: 10000, from: "j41", to: "bottom+41" },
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
        { kind: "buzzer", buzzer: "buzzer", plus: "f31", minus: "f34" },
        { kind: "wire", from: "j31", to: "bottom+31", role: "power" },
        { kind: "wire", from: "g34", to: "g42", role: "signal" },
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
        { kind: "led", led: "flashLeft", anode: "f38", cathode: "f37" },
        { kind: "wire", from: "j38", to: "bottom+38", role: "power" },
        { kind: "resistor", ohms: 220, from: "h37", to: "h34" },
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
      parts: [{ kind: "resistor", ohms: 1000, from: "j34", to: "bottom+34" }],
    },
    {
      title: {
        en: "The right transistor, its emitter on −",
        fr: "Le transistor de droite, son émetteur au −",
      },
      parts: [
        { kind: "transistor", model: "2N3904", emitter: "f51", base: "f52", collector: "f53" },
        { kind: "wire", from: "j51", to: "bottom-51", role: "ground" },
        { kind: "resistor", ohms: 47000, from: "j52", to: "bottom+52" },
      ],
    },
    {
      title: {
        en: "The right LED, from + to its collector",
        fr: "La LED de droite, du + à son collecteur",
      },
      parts: [
        { kind: "led", led: "flashRight", anode: "f58", cathode: "f57" },
        { kind: "wire", from: "j58", to: "bottom+58", role: "power" },
        { kind: "resistor", ohms: 220, from: "h53", to: "h57" },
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
        { kind: "electrolytic", microfarads: 10, plus: "f47", minus: "f48" },
        { kind: "wire", from: "i47", to: "i42", role: "signal" },
        { kind: "wire", from: "h48", to: "h52", role: "signal" },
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
        { kind: "electrolytic", microfarads: 220, plus: "f45", minus: "f44" },
        { kind: "wire", from: "g53", to: "g45", role: "signal" },
        { kind: "wire", from: "h44", to: "h41", role: "signal" },
      ],
    },
    {
      title: {
        en: "The Schottky diode, from the flasher's left base to the latch's red collector",
        fr: "La diode Schottky, de la base de gauche du clignotant au collecteur rouge de la bascule",
      },
      note: {
        en: "Its band goes towards the latch, in the column of the red LED's short leg, which the latch's short jumper joins to its collector. The arching jumper ends in the column of the larger capacitor's − leg, which is joined to the flasher's left base.",
        fr: "Sa bande va du côté de la bascule, dans la colonne de la patte courte de la LED rouge, que le petit cavalier de la bascule relie à son collecteur. Le cavalier en arc arrive dans la colonne de la patte − du plus grand condensateur, reliée à la base de gauche du clignotant.",
      },
      parts: [
        { kind: "diode", model: "1N5819", anode: "h29", cathode: "h24" },
        { kind: "wire", from: "j29", to: "j44", role: "signal", arch: true },
      ],
    },
  ],
  test: {
    en: "Connect the supply: the latch lights one of its LEDs, whichever its transistors settle on. Press RESET and let it go: the red LED lights, the flasher stops with its right blue LED lit, and the buzzer is silent. Press SET and let it go: the green LED lights, and the blue LEDs flash in turn, about once a second, the buzzer beeping each time the left one lights. If the flasher never stops and the latch works, the diode is not a Schottky one; if the green LED also goes out as soon as SET is let go, the diode is in backwards.",
    fr: "Branchez l’alimentation : la bascule allume l’une de ses LED, celle que ses transistors choisissent. Appuyez sur RESET puis lâchez-le : la LED rouge s’allume, le clignotant s’arrête, sa LED bleue de droite allumée, et le buzzer se tait. Appuyez sur SET puis lâchez-le : la LED verte s’allume, et les LED bleues clignotent tour à tour, à peu près une fois par seconde, le buzzer bipant chaque fois que celle de gauche s’allume. Si le clignotant ne s’arrête jamais et que la bascule fonctionne, la diode n’est pas une diode Schottky ; si la LED verte s’éteint aussi dès qu’on lâche SET, la diode est à l’envers.",
  },
} satisfies Circuit;
