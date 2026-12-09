import { CITIES } from "./signup-options";

export const POST_CITIES = CITIES.filter((city) => /\([A-Z]{2}\)$/.test(city));

/** "Salvador (BA)" -> { city: "Salvador", uf: "BA" } */
export function splitCity(value: (typeof POST_CITIES)[number]) {
  return {
    city: value.slice(0, -5),
    uf: value.slice(-3, -1),
  };
}
