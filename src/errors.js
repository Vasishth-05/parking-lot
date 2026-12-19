export class ParkingError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "ParkingError";
    this.statusCode = statusCode;
  }
}
