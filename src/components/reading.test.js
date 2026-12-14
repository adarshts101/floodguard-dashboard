import { alertLevel, validLocation } from "./reading";

test("handles firmware labels and whitespace", () => {
  expect(alertLevel(" Safe ")).toBe("safe");
  expect(alertLevel("WARNING")).toBe("warning");
  expect(alertLevel("Flood Detected")).toBe("danger");
  expect(alertLevel("Flood")).toBe("danger");
});

test("missing and ambiguous statuses never imply safety", () => {
  for (const value of [null, undefined, {}, 0, "", "Unknown", "Not Safe", "Unsafe"]) {
    expect(alertLevel(value)).toBe("neutral");
  }
});

test("accepts zero and geographic boundaries", () => {
  expect(validLocation({ lat: 0, lng: 0 })).toBe(true);
  expect(validLocation({ lat: -90, lng: 180 })).toBe(true);
});

test("rejects missing, malformed or out-of-range coordinates", () => {
  for (const point of [null, {}, { lat: 1 }, { lat: "1", lng: 2 },
    { lat: 91, lng: 1 }, { lat: 0, lng: -181 }, { lat: NaN, lng: 1 }]) {
    expect(validLocation(point)).toBe(false);
  }
});
