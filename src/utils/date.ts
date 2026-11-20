import moment from "moment";

export const DATE_FORMAT = "DD/MM/YYYY";
export const TIME_FORMAT = "HH:mm";
export const DATE_TIME_FORMAT = `${DATE_FORMAT} ${TIME_FORMAT}`;

type DateKind = "date" | "time" | "datetime";

// Every format the backend currently returns, plus our own output formats so
// formatting an already formatted value is a no-op.
const API_FORMATS: { format: string; kind: DateKind }[] = [
  { format: "DD/MM/YY HH:mm", kind: "datetime" }, // flight, bags, history created_at / flight flight_time
  { format: "DD/MM/YYYY HH:mm", kind: "datetime" },
  { format: "YYYY-MM-DD HH:mm:ss", kind: "datetime" }, // scan_time, time_in, time_out
  { format: "YYYY-MM-DD HH:mm", kind: "datetime" }, // trips created_at
  { format: "DD MMMM YYYY HH:mm", kind: "datetime" },
  { format: "YYYY-MM-DD", kind: "date" }, // flight_date, from_date, to_date
  { format: "DD/MM/YYYY", kind: "date" },
  { format: "DD/MM/YY", kind: "date" },
  { format: "HH:mm:ss", kind: "time" },
  { format: "HH:mm", kind: "time" }, // trips flight_time
];

const OUTPUT_FORMATS: Record<DateKind, string> = {
  date: DATE_FORMAT,
  time: TIME_FORMAT,
  datetime: DATE_TIME_FORMAT,
};

export const parseApiDate = (
  value?: string | null,
): { date: moment.Moment; kind: DateKind } | null => {
  const input = value?.trim();
  if (!input) return null;

  // ISO timestamps (e.g. "2026-10-16T06:59:44.000000Z") are UTC, show them in local time.
  if (input.includes("T")) {
    const iso = moment(input, moment.ISO_8601, true);
    if (iso.isValid()) return { date: iso, kind: "datetime" };
  }

  for (const { format, kind } of API_FORMATS) {
    const parsed = moment(input, format, "en", true);
    if (parsed.isValid()) return { date: parsed, kind };
  }
  return null;
};

/**
 * Formats any API date/time value to the app's unified format based on what it holds:
 * date → DD/MM/YYYY, time → HH:mm, datetime → DD/MM/YYYY HH:mm.
 * Unrecognized values are returned unchanged so nothing is hidden from the user.
 */
export const formatApiDate = (value?: string | null): string => {
  const parsed = parseApiDate(value);
  if (!parsed) return value ?? "";
  return parsed.date.locale("en").format(OUTPUT_FORMATS[parsed.kind]);
};

/** Date part only (DD/MM/YYYY), e.g. a flight date taken from a datetime field. */
export const formatApiDateOnly = (value?: string | null): string => {
  const parsed = parseApiDate(value);
  if (!parsed || parsed.kind === "time") return formatApiDate(value);
  return parsed.date.locale("en").format(DATE_FORMAT);
};

/** Time part only (HH:mm), e.g. an arrival time taken from a datetime field. */
export const formatApiTimeOnly = (value?: string | null): string => {
  const parsed = parseApiDate(value);
  if (!parsed || parsed.kind === "date") return formatApiDate(value);
  return parsed.date.locale("en").format(TIME_FORMAT);
};

/** Milliseconds timestamp of an API date value, for sorting. NaN when unparseable. */
export const apiDateToTimestamp = (value?: string | null): number =>
  parseApiDate(value)?.date.valueOf() ?? NaN;
