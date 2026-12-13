const CHARSETS = [
  "abcdefghijklmnopqrstuvwxyz",
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "0123456789",
  "!@#$%^&*()-_=+[]{};:,.?",
];

/** Unbiased random integer in [0, max), from the browser's secure generator. */
const randomInt = (max: number) => {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return buffer[0] % max;
};

const pick = (chars: string) => chars[randomInt(chars.length)];

export const generatePassword = (length = 20) => {
  const all = CHARSETS.join("");
  // One character from each set, the rest from any set.
  const chars = CHARSETS.map(pick);
  while (chars.length < length) chars.push(pick(all));
  // Fisher-Yates shuffle, so the guaranteed characters are not always first.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
};

export interface PasswordStrength {
  percent: number;
  label: string;
  color: string;
}

/** Rough estimate from length and variety. It does not detect common words. */
export const getPasswordStrength = (password: string): PasswordStrength => {
  if (!password) return { percent: 0, label: "", color: "gray" };

  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;

  // Repeated characters add little, so "aaaaaaaaaaaa" stays weak.
  const effectiveLength = Math.min(password.length, new Set(password).size * 2);
  const bits = effectiveLength * Math.log2(pool);
  const percent = Math.min(100, Math.round(bits));

  if (bits < 40) return { percent, label: "Weak", color: "red" };
  if (bits < 60) return { percent, label: "Fair", color: "orange" };
  if (bits < 80) return { percent, label: "Good", color: "yellow" };
  return { percent, label: "Strong", color: "green" };
};
