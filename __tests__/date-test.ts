import moment from "moment";
import {
  apiDateToTimestamp,
  formatApiDate,
  formatApiDateOnly,
  formatApiTimeOnly,
} from "../src/utils/date";

// Samples are real values returned by the API.
describe("formatApiDate", () => {
  it.each([
    ["16/03/25 18:52", "16/03/2025 18:52"], // flight/bags/history created_at, flight flight_time
    ["2026-10-21 15:52:31", "21/10/2026 15:52"], // scan_time, time_in, time_out
    ["2026-10-10 12:58", "10/10/2026 12:58"], // trips created_at
    ["2026-10-10", "10/10/2026"], // flight_date, from_date, to_date
    ["14:58", "14:58"], // trips flight_time
  ])("formats %s as %s", (input, expected) => {
    expect(formatApiDate(input)).toBe(expected);
  });

  it("converts UTC ISO timestamps to local datetime", () => {
    const iso = "2026-10-16T06:59:44.000000Z";
    expect(formatApiDate(iso)).toBe(moment(iso).format("DD/MM/YYYY HH:mm"));
  });

  it("is idempotent for already formatted values", () => {
    expect(formatApiDate("16/03/2025 18:52")).toBe("16/03/2025 18:52");
    expect(formatApiDate("10/10/2026")).toBe("10/10/2026");
  });

  it("returns empty or unknown values unchanged", () => {
    expect(formatApiDate(undefined)).toBe("");
    expect(formatApiDate(null)).toBe("");
    expect(formatApiDate("N/A")).toBe("N/A");
  });
});

describe("date/time parts", () => {
  it("extracts the date and time parts of a datetime", () => {
    expect(formatApiDateOnly("22/10/26 14:11")).toBe("22/10/2026");
    expect(formatApiTimeOnly("22/10/26 14:11")).toBe("14:11");
  });

  it("keeps values that lack the requested part", () => {
    expect(formatApiDateOnly("14:58")).toBe("14:58");
    expect(formatApiTimeOnly("2026-10-10")).toBe("10/10/2026");
  });
});

describe("apiDateToTimestamp", () => {
  it("orders day-first dates correctly", () => {
    expect(apiDateToTimestamp("19/03/25 19:24")).toBeLessThan(
      apiDateToTimestamp("26/06/26 05:43"),
    );
  });

  it("returns NaN for unparseable values", () => {
    expect(apiDateToTimestamp("garbage")).toBeNaN();
  });
});
