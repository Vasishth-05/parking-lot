export const VEHICLE_TYPES = {
  MOTORCYCLE: "MOTORCYCLE",
  CAR: "CAR",
  BUS: "BUS",
};

export const SPOT_SIZES = {
  MOTORCYCLE: "MOTORCYCLE",
  CAR: "CAR",
  BUS: "BUS",
};

export const HOURLY_RATES = {
  MOTORCYCLE: 10,
  CAR: 20,
  BUS: 50,
};

export const SPOTS = [
  { spotId: "F1-M1", floor: 1, spotNumber: 1, size: SPOT_SIZES.MOTORCYCLE },
  { spotId: "F1-M2", floor: 1, spotNumber: 2, size: SPOT_SIZES.MOTORCYCLE },
  { spotId: "F1-C1", floor: 1, spotNumber: 3, size: SPOT_SIZES.CAR },
  { spotId: "F1-C2", floor: 1, spotNumber: 4, size: SPOT_SIZES.CAR },
  { spotId: "F1-B1", floor: 1, spotNumber: 5, size: SPOT_SIZES.BUS },
  { spotId: "F2-M1", floor: 2, spotNumber: 1, size: SPOT_SIZES.MOTORCYCLE },
  { spotId: "F2-C1", floor: 2, spotNumber: 2, size: SPOT_SIZES.CAR },
  { spotId: "F2-C2", floor: 2, spotNumber: 3, size: SPOT_SIZES.CAR },
  { spotId: "F2-B1", floor: 2, spotNumber: 4, size: SPOT_SIZES.BUS },
];
