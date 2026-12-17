import crypto from "crypto";

/**
 * Generate a random cryptographic salt.
 */
export function generateSalt(length = 16): string {
  return crypto.randomBytes(length).toString("hex");
}

/**
 * Hash a password using PBKDF2-SHA512.
 */
export function hashPassword(
  password: string,
  salt: string,
  iterations = 100000,
  keyLength = 64,
  digest = "sha512"
): string {
  const hash = crypto.pbkdf2Sync(password, salt, iterations, keyLength, digest);
  return hash.toString("hex");
}

/**
 * Constant-time verification against a stored PBKDF2 hash and salt.
 */
export function verifyPassword(
  enteredPassword: string,
  salt: string,
  storedHash: string
): boolean {
  const computed = hashPassword(enteredPassword, salt);
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
