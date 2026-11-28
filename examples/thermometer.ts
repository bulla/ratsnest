// ratsnest's first example with a temperature sensor (ADR 0063): a DHT20 standing in the board on
// I2C, and a script that prints the temperature and the humidity through a library the circuit names
// (ADR 0062). Not one of scratchpi's (ADR 0014).
import type { Circuit } from "ratsnest";

export default {
  format: 2,
  setup: { kind: "pico" },
  name: { en: "Thermometer", fr: "Thermomètre" },
  description: {
    en: "A DHT20 temperature and humidity sensor in the board, read over I2C by GP14 and GP15. It takes its power from 3V3. The script prints the temperature and the humidity in Thonny's shell every two seconds.",
    fr: "Un capteur de température et d’humidité DHT20 sur la plaque, lu en I2C par GP14 et GP15. Il prend son alimentation sur le 3V3. Le script affiche la température et l’humidité dans la console de Thonny toutes les deux secondes.",
  },
  credit: {
    en: "The Pico 2 W is drawn from its datasheet, adapting the Raspberry Pi Pico 2 W pinout, © Raspberry Pi Ltd, under CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0). This drawing is shared under the same licence. Set in Nunito, under the SIL Open Font License 1.1.",
    fr: "Le Pico 2 W est dessiné d’après sa fiche technique, en adaptant le brochage du Raspberry Pi Pico 2 W, © Raspberry Pi Ltd, sous licence CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0). Ce dessin est partagé sous la même licence. Composé en Nunito, sous la licence SIL Open Font 1.1.",
  },
  steps: [
    {
      title: { en: "Bring 3V3 past the Pico's end", fr: "Amenez le 3V3 au-delà du bout du Pico" },
      note: {
        en: "Take it from 3V3(OUT), along the row above the Pico, then across the channel. The sensor runs on 3V3, as the Pico's pins do.",
        fr: "Prenez-le sur 3V3(OUT), le long de la rangée au-dessus du Pico, puis de l’autre côté de la rainure. Le capteur fonctionne sur le 3V3, comme les broches du Pico.",
      },
      parts: [
        { kind: "wire", from: "b6", to: "b22", role: "power" },
        { kind: "wire", from: "e22", to: "f22", role: "power" },
      ],
    },
    {
      title: {
        en: "Connect the bottom − rail to ground",
        fr: "Reliez le rail − du bas à la masse",
      },
      parts: [{ kind: "wire", from: "j19", to: "bottom-19", role: "ground" }],
    },
    {
      title: { en: "DHT20 on GP14 and GP15", fr: "DHT20 sur GP14 et GP15" },
      note: {
        en: "Its grille faces you, and its legs go in the row just below the channel. It needs no resistor: MicroPython holds SDA and SCL up with the Pico's own pull-ups.",
        fr: "Sa grille est tournée vers vous, et ses pattes vont dans la rangée juste sous la rainure. Il n’a besoin d’aucune résistance : MicroPython maintient SDA et SCL au niveau haut avec les résistances de rappel du Pico.",
      },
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
  libraries: [
    {
      name: "pico-dht20",
      url: "https://github.com/flrrth/pico-dht20",
      files: ["https://raw.githubusercontent.com/flrrth/pico-dht20/main/dht20/dht20.py"],
    },
  ],
  script: {
    en: `from machine import I2C, Pin
from time import sleep
from dht20 import DHT20

i2c = I2C(1, sda=Pin(14), scl=Pin(15))
sensor = DHT20(i2c)

while True:
    measurements = sensor.measure()
    print(f"Temperature: {round(measurements['t'], 1)}°C")
    print(f"Humidity:    {round(measurements['rh'], 1)}%")
    print()
    sleep(2)`,
    fr: `from machine import I2C, Pin
from time import sleep
from dht20 import DHT20

i2c = I2C(1, sda=Pin(14), scl=Pin(15))
capteur = DHT20(i2c)

while True:
    mesures = capteur.measure()
    print(f"Température : {round(mesures['t'], 1)} °C")
    print(f"Humidité :    {round(mesures['rh'], 1)} %")
    print()
    sleep(2)`,
  },
  test: {
    en: "Thonny's shell shows the temperature and the humidity every two seconds. Hold the sensor between your fingers, or breathe on its grille, and watch both rise. Press Stop in Thonny to end the script.",
    fr: "La console de Thonny affiche la température et l’humidité toutes les deux secondes. Tenez le capteur entre vos doigts, ou soufflez sur sa grille, et regardez les deux monter. Appuyez sur Arrêter dans Thonny pour terminer le script.",
  },
} satisfies Circuit;
