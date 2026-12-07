// The SR latch (ADR 0038, ADR 0066), after a video the owner brought: two NPN transistors, crosswise,
// each holding the other off through a resistor, keep one light or the other lit. SET, on the left,
// lights the green light beside it, and RESET, on the right, the red one. The video's lights are
// under the emitters, and its resistors all 1 kΩ; here the lights are on the collectors, so that a
// red one and a green one latch alike, and the base resistors are 47 kΩ, so that the dark one stays
// dark.
import type { Circuit } from "ratsnest";

export default {
  format: 2,
  setup: { kind: "supply", volts: 4.5, rails: "bottom" },
  name: { en: "SR latch", fr: "Bascule RS" },
  description: {
    en: "Two NPN transistors, 2N3904s, wired crosswise on three AA batteries, keep one of two LEDs lit: a memory of one bit. Press SET and the green LED lights, and stays lit once it is let go; press RESET and the red one takes over. Each transistor's base is fed from the other's collector through a resistor, so that whichever is on holds the other off.",
    fr: "Deux transistors NPN, des 2N3904, câblés en croix sur trois piles AA, gardent allumée l’une de deux LED : une mémoire d’un bit. Appuyez sur SET et la LED verte s’allume, et reste allumée une fois le bouton lâché ; appuyez sur RESET et la rouge prend le relais. La base de chaque transistor est alimentée par le collecteur de l’autre à travers une résistance, si bien que celui qui conduit bloque l’autre.",
  },
  credit: {
    en: "This drawing comes from the one ratsnest makes of the Pico 2 W, adapting the Raspberry Pi Pico 2 W pinout, © Raspberry Pi Ltd, under CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), and is shared under the same licence. Set in Nunito, under the SIL Open Font License 1.1.",
    fr: "Ce dessin vient de celui que ratsnest fait du Pico 2 W, en adaptant le brochage du Raspberry Pi Pico 2 W, © Raspberry Pi Ltd, sous licence CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), et il est partagé sous la même licence. Composé en Nunito, sous la licence SIL Open Font 1.1.",
  },
  leds: [
    { id: "green", name: { en: "green LED", fr: "LED verte" }, colour: "green" },
    { id: "red", name: { en: "red LED", fr: "LED rouge" }, colour: "red" },
  ],
  buttons: [
    { id: "set", name: { en: "SET", fr: "SET" }, colour: "green" },
    { id: "reset", name: { en: "RESET", fr: "RESET" }, colour: "red" },
  ],
  steps: [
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
        { kind: "resistor", ohms: 47000, from: "h9", to: "h22" },
        { kind: "resistor", ohms: 47000, from: "i23", to: "i8" },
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
      parts: [
        { kind: "button", button: "reset", columns: [27, 29] },
        { kind: "wire", from: "j27", to: "bottom+27", role: "power" },
        { kind: "resistor", ohms: 47000, from: "g29", to: "g22" },
      ],
    },
  ],
  test: {
    en: "Connect the supply: one LED lights, whichever the transistors settle on. Press SET and let it go: the green LED lights and stays lit. Press RESET and let it go: the red one lights instead, and stays lit. The dark LED may glimmer faintly in a dark room, from the other transistor's base current. Holding both buttons lights both, and which one stays lit when they are let go is chance.",
    fr: "Branchez l’alimentation : une LED s’allume, celle que les transistors choisissent. Appuyez sur SET puis lâchez-le : la LED verte s’allume et reste allumée. Appuyez sur RESET puis lâchez-le : c’est la rouge qui s’allume, et elle reste allumée. La LED éteinte peut luire faiblement dans une pièce sombre, sous le courant de base de l’autre transistor. Maintenir les deux boutons allume les deux LED, et celle qui reste allumée quand on les lâche est due au hasard.",
  },
} satisfies Circuit;
