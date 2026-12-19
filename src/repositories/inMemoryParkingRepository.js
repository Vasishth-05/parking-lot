import { ParkingError } from "../errors.js";

const SPOT_ORDER = {
  MOTORCYCLE: ["MOTORCYCLE"],
  CAR: ["CAR", "BUS"],
  BUS: ["BUS"],
};

export class InMemoryParkingRepository {
  constructor(spots) {
    this.spots = new Map(
      spots.map((spot) => [
        spot.spotId,
        { ...spot, status: "FREE" },
      ]),
    );
    this.vehicles = new Map();
    this.activeParking = new Map();
    this.history = [];
  }

  enter(plateNumber, vehicleType, entryTime) {
    if (this.activeParking.has(plateNumber)) {
      throw new ParkingError("Vehicle is already parked");
    }

    const spot = this.findSpot(vehicleType);
    if (!spot) {
      throw new ParkingError("No suitable parking spot is available", 409);
    }

    const existingVehicle = this.vehicles.get(plateNumber);
    if (existingVehicle && existingVehicle.vehicleType !== vehicleType) {
      throw new ParkingError("Vehicle type does not match the saved vehicle");
    }

    const vehicle = existingVehicle ?? {
      vehicleId: `V-${this.vehicles.size + 1}`,
      plateNumber,
      vehicleType,
    };

    this.vehicles.set(plateNumber, vehicle);
    spot.status = "OCCUPIED";
    this.activeParking.set(plateNumber, {
      vehicleId: vehicle.vehicleId,
      plateNumber,
      spotId: spot.spotId,
      entryTime,
    });

    return {
      plateNumber,
      vehicleType,
      spotId: spot.spotId,
      floor: spot.floor,
      spotNumber: spot.spotNumber,
      entryTime,
    };
  }

  exit(plateNumber, exitTime) {
    const activeParking = this.activeParking.get(plateNumber);
    if (!activeParking) {
      throw new ParkingError("Vehicle is not parked", 404);
    }

    const spot = this.spots.get(activeParking.spotId);
    const historyRecord = {
      transactionId: `T-${this.history.length + 1}`,
      vehicleId: activeParking.vehicleId,
      plateNumber,
      spotId: activeParking.spotId,
      entryTime: activeParking.entryTime,
      exitTime,
    };

    this.history.push(historyRecord);
    this.activeParking.delete(plateNumber);
    spot.status = "FREE";

    return historyRecord;
  }

  findSpot(vehicleType) {
    const sizes = SPOT_ORDER[vehicleType];
    if (!sizes) {
      throw new ParkingError("Unknown vehicle type");
    }

    for (const size of sizes) {
      const available = [...this.spots.values()]
        .filter((spot) => spot.status === "FREE" && spot.size === size)
        .sort((a, b) => a.floor - b.floor || a.spotNumber - b.spotNumber);

      if (available.length > 0) {
        return available[0];
      }
    }

    return null;
  }

  getAvailability() {
    const result = {
      MOTORCYCLE: 0,
      CAR: 0,
      BUS: 0,
    };

    for (const spot of this.spots.values()) {
      if (spot.status === "FREE") {
        result[spot.size] += 1;
      }
    }

    return result;
  }
}
