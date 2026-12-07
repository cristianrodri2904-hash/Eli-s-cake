import { randomInt } from "node:crypto";
import { todayHN } from "./pricing";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O/1/I para evitar confusiones

/** Ej.: EC-261207-K7QM2X */
export function generateOrderNumber() {
  const d = todayHN().replace(/-/g, "").slice(2);
  let r = "";
  for (let i = 0; i < 6; i++) r += ALPHABET[randomInt(ALPHABET.length)];
  return `EC-${d}-${r}`;
}
