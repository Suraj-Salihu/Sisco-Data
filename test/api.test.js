import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { createApiHandler } from "../src/server/api.js";

let server;
let apiUrl;

before(async () => {
  server = createServer(createApiHandler());
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  apiUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

async function submitPurchase(payload) {
  return fetch(`${apiUrl}/api/purchases`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
}

test("health endpoint reports the API is ready", async () => {
  const response = await fetch(`${apiUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("valid data purchases are recorded as non-payment demos", async () => {
  const response = await submitPurchase({
    service: "data",
    network: "MTN",
    phone: "8012345678",
    planId: "data-1gb-1d"
  });
  const result = await response.json();

  assert.equal(response.status, 201);
  assert.equal(result.transaction.amount, 500);
  assert.equal(result.transaction.status, "demo");
  assert.match(result.message, /No payment was made/);
});

test("electricity and cable services accept valid catalogue choices", async () => {
  const electricity = await submitPurchase({
    service: "electricity",
    provider: "IKEDC (Ikeja Electric)",
    meterNumber: "1234567890",
    amount: 5000
  });
  const cable = await submitPurchase({
    service: "cable",
    cableProvider: "GOtv",
    smartcard: "1234567890",
    packageId: "gotv-jinja"
  });

  assert.equal(electricity.status, 201);
  assert.equal(cable.status, 201);
  assert.equal((await cable.json()).transaction.amount, 2200);
});

test("invalid networks, plans, and amounts are rejected", async () => {
  const invalidNetwork = await submitPurchase({
    service: "data",
    network: "Unknown",
    phone: "8012345678",
    planId: "data-1gb-1d"
  });
  const invalidPlan = await submitPurchase({
    service: "data",
    network: "MTN",
    phone: "8012345678",
    planId: "not-a-plan"
  });
  const invalidAmount = await submitPurchase({
    service: "airtime",
    network: "MTN",
    phone: "8012345678",
    amount: 51
  });

  assert.equal(invalidNetwork.status, 400);
  assert.equal(invalidPlan.status, 400);
  assert.equal(invalidAmount.status, 400);
});
