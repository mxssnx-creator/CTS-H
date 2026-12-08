import assert from "node:assert/strict";
import test from "node:test";
import { INDICATIONS } from "./constants.ts";
import { useDesk } from "./store.ts";

test("new and previously saved scopes process all intraday candidates with paper entries on", () => {
  const original = useDesk.getState();
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const stored = new Map<string, string>([
    [
      "cts-h-settings:bingx-public",
      JSON.stringify({
        toggles: { autoEntries: false },
        strategies: { interval: "1m", enabledIndications: [], marketCount: 32 },
        intervalProfiles: { "5m": { interval: "5m", enabledIndications: [], marketCount: 60 } },
      }),
    ],
  ]);
  const localStorage = {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  };
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage },
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: localStorage });

  try {
    useDesk.setState({ ...original, hydrated: false, connection: "bingx-public" }, true);
    useDesk.getState().hydrate();
    assert.equal(useDesk.getState().toggles.autoEntries, true);
    assert.deepEqual(useDesk.getState().strategies.enabledIndications, INDICATIONS);

    useDesk.getState().setStrategies({ interval: "5m" });
    assert.deepEqual(useDesk.getState().strategies.enabledIndications, INDICATIONS);
    useDesk.getState().toggleStrat("autoEntries");
    assert.equal(useDesk.getState().toggles.autoEntries, false);

    const saved = JSON.parse(stored.get("cts-h-settings:bingx-public") ?? "{}") as {
      paperAutoEntriesVersion?: number;
      processingDefaultsVersion?: number;
    };
    assert.equal(saved.paperAutoEntriesVersion, 1);
    assert.equal(saved.processingDefaultsVersion, 1);

    useDesk.setState({ hydrated: false });
    useDesk.getState().hydrate();
    assert.equal(useDesk.getState().toggles.autoEntries, false);
    assert.deepEqual(useDesk.getState().strategies.enabledIndications, INDICATIONS);
  } finally {
    if (previousWindow)
      Object.defineProperty(globalThis, "window", previousWindow);
    else Reflect.deleteProperty(globalThis, "window");
    if (previousStorage)
      Object.defineProperty(globalThis, "localStorage", previousStorage);
    else Reflect.deleteProperty(globalThis, "localStorage");
    useDesk.setState(original, true);
  }
});
