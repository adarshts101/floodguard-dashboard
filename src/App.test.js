import React from "react";
import { act, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { onValue } from "firebase/database";
import App from "./App";

jest.mock("./firebase", () => ({ db: {} }), { virtual: true });
jest.mock("firebase/database", () => ({
  ref: (_, path) => path,
  onValue: jest.fn(),
}), { virtual: true });
jest.mock("leaflet", () => ({ Icon: class {} }), { virtual: true });
jest.mock("react-leaflet", () => ({
  MapContainer: ({ children }) => children,
  TileLayer: () => null,
  Marker: ({ children }) => children,
  Popup: ({ children }) => children,
}), { virtual: true });

function mount() {
  const listeners = {};
  onValue.mockImplementation((path, next, fail) => {
    const stop = jest.fn();
    listeners[path] = {
      send: value => act(() => {
        next({ exists: () => value != null, val: () => value });
      }),
      fail: () => act(() => { fail(new Error("Access denied")); }),
      stop,
    };
    return stop;
  });
  const { unmount } = render(<App />);
  return { sensor: listeners.FloodGuard, logs: listeners["FloodGuard/logs"], unmount };
}

test("shows the dashboard while waiting for the first reading", () => {
  mount();
  expect(screen.getByRole("heading", { name: /FloodGuard Dashboard/ })).toBeVisible();
  expect(screen.getByText("Loading...")).toBeVisible();
  expect(screen.getByText(/Map unavailable/)).toBeVisible();
});

test("removes the previous sensor location when a reading disappears", () => {
  const { sensor } = mount();
  sensor.send({ alert: "Safe", location: { lat: 10, lng: 76 } });
  expect(screen.getByText(/Sensor location/)).toBeVisible();
  sensor.send(null);
  expect(screen.queryByText(/Sensor location/)).toBeNull();
  expect(screen.getByText("No data")).toBeVisible();
});

test("clears a previously safe reading after a database error", () => {
  const { sensor } = mount();
  sensor.send({ alert: "Safe", distance: 35 });
  expect(screen.getByText("35 cm")).toBeVisible();
  sensor.fail();
  expect(screen.getByText("Read failed")).toBeVisible();
  expect(screen.queryByText("Safe")).toBeNull();
  expect(screen.queryByText("35 cm")).toBeNull();
});

test("filters malformed log entries and clears deleted logs", () => {
  const { logs } = mount();
  logs.send({ a: null, b: { message: {} }, c: { message: "Water rising" } });
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  expect(screen.getByText("Water rising")).toBeVisible();
  logs.send(null);
  expect(screen.queryByRole("listitem")).toBeNull();
});

test("unsubscribes both Firebase listeners on unmount", () => {
  const { sensor, logs, unmount } = mount();
  unmount();
  expect(sensor.stop).toHaveBeenCalledTimes(1);
  expect(logs.stop).toHaveBeenCalledTimes(1);
});
