import { ParkingError } from "../errors.js";
import { VEHICLE_TYPES } from "../config.js";

export class ParkingService {
  constructor(repository, feeCalculator, clock = () => new Date()) {
    this.repository = repository;
    this.feeCalculator = feeCalculator;
    this.clock = clock;
  }

  enter(plateNumber, vehicleType) {
    const normalizedPlate = this.normalizePlate(plateNumber);
    this.validateVehicleType(vehicleType);

    return this.repository.enter(normalizedPlate, vehicleType, this.clock());
  }

  exit(plateNumber) {
    const normalizedPlate = this.normalizePlate(plateNumber);
    const activeParking = this.repository.activeParking.get(normalizedPlate);
    if (!activeParking) {
      throw new ParkingError("Vehicle is not parked", 404);
    }

    const vehicle = this.repository.vehicles.get(normalizedPlate);
    const exitTime = this.clock();
    const feeResult = this.feeCalculator.calculate(
      vehicle.vehicleType,
      activeParking.entryTime,
      exitTime,
    );
    const historyRecord = this.repository.exit(normalizedPlate, exitTime);

    return {
      plateNumber: normalizedPlate,
      spotId: historyRecord.spotId,
      entryTime: historyRecord.entryTime,
      exitTime,
      durationMs: feeResult.durationMs,
      billableHours: feeResult.billableHours,
      fee: feeResult.fee,
    };
  }

  getAvailability() {
    return this.repository.getAvailability();
  }

  normalizePlate(plateNumber) {
    if (typeof plateNumber !== "string" || plateNumber.trim() === "") {
      throw new ParkingError("plateNumber is required");
    }
    return plateNumber.trim().toUpperCase();
  }

  validateVehicleType(vehicleType) {
    if (!Object.hasOwn(VEHICLE_TYPES, vehicleType)) {
      throw new ParkingError(
        "vehicleType must be MOTORCYCLE, CAR, or BUS",
      );
    }
  }
}
