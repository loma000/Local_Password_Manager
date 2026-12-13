import type { secret } from "../props/types";

export interface VaultEntry extends secret {
  id: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Turns the fetch_password response into flat table rows.
 *
 * The backend sends [{ id, ciphertext: { site, username, password } }], which
 * differs from the `plaintext` type, so the data is checked here at runtime.
 * Flat rows ({ id, site, username, password }) are accepted as well.
 */
export const toVaultEntries = (data: unknown): VaultEntry[] => {
  if (!Array.isArray(data)) throw new Error("Unexpected vault data format");

  return data.map((row: unknown) => {
    const fields = isRecord(row) && isRecord(row.ciphertext) ? row.ciphertext : row;
    if (
      !isRecord(row) ||
      !isRecord(fields) ||
      typeof row.id !== "number" ||
      typeof fields.site !== "string" ||
      typeof fields.username !== "string" ||
      typeof fields.password !== "string"
    ) {
      throw new Error("Unexpected vault data format");
    }
    return {
      id: row.id,
      site: fields.site,
      username: fields.username,
      password: fields.password,
    };
  });
};
