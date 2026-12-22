export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function initials(name: string, max = 2) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export function truncate(input: string, length: number) {
  return input.length > length ? `${input.slice(0, Math.max(0, length - 1))}…` : input;
}

/**
 * Fill `{name}` placeholders in a (translated) message: `interpolate("Sent to {email}", { email })`.
 * Placeholders without a value are left as they are, so a missing value is easy to spot.
 */
export function interpolate(message: string, values: Record<string, string | number>) {
  return message.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
