import moment from "moment-timezone";

export const APP_TIMEZONE = "Africa/Cairo";
export const DATE_FORMAT = "DD/MM/YYYY";
export const TIME_FORMAT = "HH:mm";
export const DATE_TIME_FORMAT = `${DATE_FORMAT} ${TIME_FORMAT}`;

moment.tz.setDefault(APP_TIMEZONE);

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

/** Current time in Egypt timezone. */
export const nowInAppTz = () => moment.tz(APP_TIMEZONE);

/** Parse any Date / moment / string into Egypt timezone. */
export const toAppTz = (value?: Date | string | moment.Moment | null) => {
  if (!value) return nowInAppTz();
  return moment.tz(value, APP_TIMEZONE);
};

/**
 * Noon on the given calendar day in Egypt, as ISO UTC for API filters
 * so the calendar day does not shift across timezone conversion.
 */
export const dateFilterForApi = (value?: Date | string | null) => {
  const day = value
    ? moment.tz(value, APP_TIMEZONE).startOf("day")
    : nowInAppTz().startOf("day");
  return day.hour(12).minute(0).second(0).millisecond(0).toISOString();
};

export const parseApiDate = (
  value?: string | null,
): { date: moment.Moment; kind: DateKind } | null => {
  const input = value?.trim();
  if (!input) return null;

  // ISO timestamps (e.g. "2026-10-16T06:59:44.000000Z") are UTC → Egypt time.
  if (input.includes("T")) {
    const iso = moment.utc(input, moment.ISO_8601, true);
    if (iso.isValid()) return { date: iso.tz(APP_TIMEZONE), kind: "datetime" };
  }

  for (const { format, kind } of API_FORMATS) {
    // Backend strings without zone are treated as Egypt local time.
    const parsed = moment.tz(input, format, "en", true, APP_TIMEZONE);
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
