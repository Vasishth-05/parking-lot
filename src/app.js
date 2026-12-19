import express from "express";
import { HOURLY_RATES, SPOTS } from "./config.js";
import { ParkingError } from "./errors.js";
import { InMemoryParkingRepository } from "./repositories/inMemoryParkingRepository.js";
import { FeeCalculator } from "./services/feeCalculator.js";
import { ParkingService } from "./services/parkingService.js";

export function createApp({
  repository = new InMemoryParkingRepository(SPOTS),
  feeCalculator = new FeeCalculator(HOURLY_RATES),
  clock,
} = {}) {
  const app = express();
  const parkingService = new ParkingService(repository, feeCalculator, clock);

  app.use(express.json());

  app.post("/parking/entry", (request, response, next) => {
    try {
      const result = parkingService.enter(
        request.body?.plateNumber,
        request.body?.vehicleType,
      );
      response.status(201).json(result);
    } catch (error) {
      next(error);
    }
  });

  app.post("/parking/exit", (request, response, next) => {
    try {
      const result = parkingService.exit(request.body?.plateNumber);
      response.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.get("/parking/availability", (_request, response) => {
    response.json(parkingService.getAvailability());
  });

  app.use((_request, response) => {
    response.status(404).json({ error: "Route not found" });
  });

  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && error.status === 400) {
      return response.status(400).json({ error: "Invalid JSON" });
    }

    if (error instanceof ParkingError) {
      return response.status(error.statusCode).json({ error: error.message });
    }

    console.error(error);
    return response.status(500).json({ error: "Internal server error" });
  });

  return app;
}
