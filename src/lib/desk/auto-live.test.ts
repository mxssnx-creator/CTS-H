import assert from "node:assert/strict";
import test from "node:test";
import { autoExecute, autoGate, type AutoExecution } from "./auto-live.ts";

const free = { openPositions: 0, dayLossUsdt: 0 };

function recorder() {
  const calls: string[] = [];
  const exec: AutoExecution = {
    async signOff(id) {
      calls.push(`signOff:${id}`);
      return {};
    },
    approve(id, confirmation) {
      calls.push(`approve:${id}:${confirmation}`);
      return {};
    },
    async send(id, confirmation) {
      calls.push(`send:${id}:${confirmation}`);
      return {};
    },
  };
  return { exec, calls };
}

test("an allowed ticket runs signOff, approve and send in order, confirmed by its own ID", async () => {
  const { exec, calls } = recorder();
  const out = await autoExecute(exec, "T1", { notionalUsdt: 2, caps: free, closeNets: [] });
  assert.deepEqual(out, { status: "sent", id: "T1" });
  assert.deepEqual(calls, ["signOff:T1", "approve:T1:T1", "send:T1:T1"]);
});

test("a ticket over the notional cap is blocked and nothing is called", async () => {
  const { exec, calls } = recorder();
  const out = await autoExecute(exec, "T2", { notionalUsdt: 3, caps: free, closeNets: [] });
  assert.equal(out.status, "blocked");
  assert.deepEqual(calls, []);
});

test("the daily loss stop and the open-position cap block entries", () => {
  assert.equal(autoGate({ notionalUsdt: 2, caps: { openPositions: 1, dayLossUsdt: 0 }, closeNets: [] }).ok, false);
  assert.equal(autoGate({ notionalUsdt: 2, caps: { openPositions: 0, dayLossUsdt: 0.5 }, closeNets: [] }).ok, false);
});

test("the pause blocks entries once a full window of closes is below PF 1.10", async () => {
  const losing = Array.from({ length: 20 }, () => -0.1);
  const { exec, calls } = recorder();
  const out = await autoExecute(exec, "T3", { notionalUsdt: 2, caps: free, closeNets: losing });
  assert.equal(out.status, "blocked");
  assert.match(out.status === "blocked" ? out.reason : "", /paused/);
  assert.deepEqual(calls, []);
});

test("a short history never pauses, and a healthy window passes", () => {
  assert.equal(autoGate({ notionalUsdt: 2, caps: free, closeNets: Array.from({ length: 5 }, () => -1) }).ok, true);
  const healthy = [...Array.from({ length: 10 }, () => 1.2), ...Array.from({ length: 10 }, () => -1)];
  const gate = autoGate({ notionalUsdt: 2, caps: free, closeNets: healthy });
  assert.equal(gate.ok, true);
});

test("a failing signOff stops the ticket before approve or send", async () => {
  const calls: string[] = [];
  const exec: AutoExecution = {
    async signOff() {
      throw new Error("risk refused");
    },
    approve() {
      calls.push("approve");
      return {};
    },
    async send() {
      calls.push("send");
      return {};
    },
  };
  await assert.rejects(autoExecute(exec, "T4", { notionalUsdt: 2, caps: free, closeNets: [] }), /risk refused/);
  assert.deepEqual(calls, []);
});

test("a caller can pass its own caps, such as the demo's, without changing the frozen rules", async () => {
  const { exec, calls } = recorder();
  const demo = { maxNotionalUsdt: 10, maxOpenPositions: 1, dailyLossStopUsdt: 5 };
  const out = await autoExecute(exec, "T5", { notionalUsdt: 6, caps: free, closeNets: [], rules: demo });
  assert.equal(out.status, "sent");
  assert.equal(calls.length, 3);
  const blocked = await autoExecute(exec, "T6", { notionalUsdt: 6, caps: free, closeNets: [] });
  assert.equal(blocked.status, "blocked");
});
