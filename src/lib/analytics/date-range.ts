export type DatePreset = "today" | "7d" | "30d" | "custom";

const day = 86_400_000;

function parseDay(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

export function parseDateRange(params: URLSearchParams, now = new Date()) {
  const preset = params.get("range") || "7d";
  if (!["today", "7d", "30d", "custom"].includes(preset)) return null;
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  let from: Date;
  let to = now;
  if (preset === "custom") {
    const start = parseDay(params.get("from"));
    const end = parseDay(params.get("to"));
    if (!start || !end) return null;
    from = start;
    to = new Date(end.valueOf() + day);
    if (from >= to || to > new Date(today.valueOf() + day) || to.valueOf() - from.valueOf() > 366 * day) return null;
  } else {
    from = new Date(today.valueOf() - (preset === "30d" ? 29 : preset === "7d" ? 6 : 0) * day);
  }
  return { preset: preset as DatePreset, from: from.toISOString(), to: to.toISOString() };
}
