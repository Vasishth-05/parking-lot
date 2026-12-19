# Smart Parking Lot

A simple Node.js + Express backend for vehicle entry, exit, spot allocation,
and fee calculation.

## Run

```bash
npm install
npm start
```

The API runs at `http://localhost:3000`.

## API

### Enter

```bash
curl -X POST http://localhost:3000/parking/entry \
  -H "content-type: application/json" \
  -d '{"plateNumber":"ABC123","vehicleType":"CAR"}'
```

### Exit

```bash
curl -X POST http://localhost:3000/parking/exit \
  -H "content-type: application/json" \
  -d '{"plateNumber":"ABC123"}'
```

### Availability

```bash
curl http://localhost:3000/parking/availability
```

## Rules

- A motorcycle uses a motorcycle spot.
- A car uses the smallest available car spot, or a bus spot if needed.
- A bus uses a bus spot.
- A partial hour counts as a full hour.
- The current hourly rates are: motorcycle 10, car 20, bus 50.

The project uses in-memory storage. No database is required. All entry and exit
updates happen in one synchronous operation, so one request cannot assign the
same spot twice.

## Test

```bash
npm test
```
