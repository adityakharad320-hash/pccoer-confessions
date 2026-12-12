import "server-only";
import { createHmac } from "node:crypto";

// PEPPER has no NEXT_PUBLIC_ prefix, so it never reaches the browser.
function hmac(value: string) {
  const pepper = process.env.PEPPER;
  if (!pepper || pepper.length < 32) throw new Error("PEPPER is not set");
  return createHmac("sha256", pepper).update(value).digest("hex");
}

// Dots only mean nothing at Gmail. At other domains they can be two people.
export function normaliseEmail(email: string) {
  const [name = "", ...rest] = email.trim().toLowerCase().split("@");
  const domain = rest.join("@");
  let local = name.split("+")[0];
  if (domain === "gmail.com" || domain === "googlemail.com") {
    local = local.replaceAll(".", "");
  }
  return `${local}@${domain}`;
}

export function personHash(email: string) {
  return hmac(normaliseEmail(email));
}

export function pairHashes(pickerHash: string, targetHash: string) {
  return {
    pair: hmac(`${pickerHash}>${targetHash}`),
    reverse: hmac(`${targetHash}>${pickerHash}`),
  };
}
