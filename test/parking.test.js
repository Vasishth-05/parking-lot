import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";
import { HOURLY_RATES, SPOTS } from "../src/config.js";
import { InMemoryParkingRepository } from "../src/repositories/inMemoryParkingRepository.js";
import { FeeCalculator } from "../src/services/feeCalculator.js";
import { ParkingService } from "../src/services/parkingService.js";

function createService(now) {
  const repository = new InMemoryParkingRepository(SPOTS);
  const feeCalculator = new FeeCalculator(HOURLY_RATES);
  const service = new ParkingService(repository, feeCalculator, now);
  return { repository, service };
}

test("assigns the smallest suitable spot", () => {
  const entryTime = new Date("2026-01-01T10:00:00Z");
  const { service } = createService(() => entryTime);

  const result = service.enter(" abc123 ", "CAR");

  assert.equal(result.plateNumber, "ABC123");
  assert.equal(result.spotId, "F1-C1");
});

test("uses a bus spot when no car spot is available", () => {
  const entryTime = new Date("2026-01-01T10:00:00Z");
  const { service } = createService(() => entryTime);

  service.enter("CAR1", "CAR");
  service.enter("CAR2", "CAR");
  service.enter("CAR3", "CAR");
  service.enter("CAR4", "CAR");
  const result = service.enter("CAR5", "CAR");

  assert.equal(result.spotId, "F1-B1");
});

test("calculates fees by rounded-up hours", () => {
  const times = [
    new Date("2026-01-01T10:00:00Z"),
    new Date("2026-01-01T12:15:00Z"),
  ];
  let index = 0;
  const { service } = createService(() => times[index++]);

  service.enter("ABC123", "CAR");
  const result = service.exit("ABC123");

  assert.equal(result.billableHours, 3);
  assert.equal(result.fee, 60);
});

test("rejects a second entry for an already parked vehicle", () => {
  const entryTime = new Date("2026-01-01T10:00:00Z");
  const { service } = createService(() => entryTime);

  service.enter("ABC123", "CAR");

  assert.throws(
    () => service.enter("ABC123", "CAR"),
    /already parked/,
  );
});

test("returns free spot counts", () => {
  const entryTime = new Date("2026-01-01T10:00:00Z");
  const { service } = createService(() => entryTime);

  service.enter("ABC123", "CAR");

  assert.deepEqual(service.getAvailability(), {
    MOTORCYCLE: 3,
    CAR: 3,
    BUS: 2,
  });
});

test("API entry and exit work", async () => {
  let now = new Date("2026-01-01T10:00:00Z");
  const app = createApp({ clock: () => now });

  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const entryResponse = await fetch(`${baseUrl}/parking/entry`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        plateNumber: "ABC123",
        vehicleType: "CAR",
      }),
    });
    assert.equal(entryResponse.status, 201);

    now = new Date("2026-01-01T11:01:00Z");
    const exitResponse = await fetch(`${baseUrl}/parking/exit`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plateNumber: "ABC123" }),
    });
    assert.equal(exitResponse.status, 200);
    const exitBody = await exitResponse.json();
    assert.equal(exitBody.fee, 40);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
