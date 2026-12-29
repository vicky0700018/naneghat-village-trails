/** Helpers for route validateSearch: keep only well-formed optional values. */
export function strs<K extends string>(s: Record<string, unknown>, keys: readonly K[]): { [P in K]?: string } {
  const out: { [P in K]?: string } = {};
  for (const k of keys) {
    const v = s[k];
    if (typeof v === "string" && v) out[k] = v;
    else if (typeof v === "number") out[k] = String(v);
  }
  return out;
}
export function nums<K extends string>(s: Record<string, unknown>, keys: readonly K[]): { [P in K]?: number } {
  const out: { [P in K]?: number } = {};
  for (const k of keys) {
    const v = Number(s[k]);
    if (s[k] !== undefined && s[k] !== "" && Number.isFinite(v)) out[k] = v;
  }
  return out;
}
