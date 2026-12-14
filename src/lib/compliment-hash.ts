import "server-only";
import { createHmac } from "node:crypto";

// A salted hash of an email. The purpose is mixed in, so the same person gets
// an unrelated code for posting, and for each compliment they react to.
export function complimentHash(purpose: string, email: string): string {
  const salt = process.env.EMAIL_HASH_SALT;
  if (!salt) throw new Error("EMAIL_HASH_SALT is not set");
  return createHmac("sha256", salt)
    .update(`compliment:${purpose}:${email.toLowerCase()}`)
    .digest("hex");
}
