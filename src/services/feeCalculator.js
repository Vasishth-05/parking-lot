import { ParkingError } from "../errors.js";

const HOUR_IN_MS = 60 * 60 * 1000;

export class FeeCalculator {
  constructor(hourlyRates) {
    this.hourlyRates = hourlyRates;
  }

  calculate(vehicleType, entryTime, exitTime) {
    const rate = this.hourlyRates[vehicleType];
    if (!rate) {
      throw new ParkingError("Unknown vehicle type");
    }

    const durationMs = exitTime.getTime() - entryTime.getTime();
    if (durationMs < 0) {
      throw new ParkingError("Exit time cannot be before entry time");
    }

    const billableHours = Math.max(1, Math.ceil(durationMs / HOUR_IN_MS));
    return {
      durationMs,
      billableHours,
      fee: billableHours * rate,
    };
  }
}
