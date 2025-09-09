const request = require('supertest');
const app = require('../src/app');

describe('Smart Parking Lot API', () => {
  let server;

  beforeAll(async () => {
    // Server will be started by app.js
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for DB initialization
  });

  afterAll(async () => {
    if (server) {
      server.close();
    }
  });

  describe('Health Check', () => {
    test('GET /health should return 200', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('service', 'Smart Parking Lot Backend');
    });
  });

  describe('Parking Operations', () => {
    test('POST /api/parking/entry should park a vehicle', async () => {
      const vehicleData = {
        licensePlate: 'ABC123',
        vehicleType: 'CAR'
      };

      const response = await request(app)
        .post('/api/parking/entry')
        .send(vehicleData)
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('transactionId');
      expect(response.body.data.spot).toHaveProperty('floor');
      expect(response.body.data.spot).toHaveProperty('spotNumber');
    });

    test('POST /api/parking/exit should process vehicle exit', async () => {
      // First park a vehicle
      const vehicleData = {
        licensePlate: 'XYZ789',
        vehicleType: 'CAR'
      };

      await request(app)
        .post('/api/parking/entry')
        .send(vehicleData)
        .expect(201);

      // Then exit
      const exitResponse = await request(app)
        .post('/api/parking/exit')
        .send({ licensePlate: 'XYZ789' })
        .expect(200);

      expect(exitResponse.body).toHaveProperty('success', true);
      expect(exitResponse.body.data).toHaveProperty('fee');
      expect(exitResponse.body.data).toHaveProperty('durationMinutes');
    });

    test('GET /api/parking/status should return parking status', async () => {
      const response = await request(app)
        .get('/api/parking/status')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('summary');
    });

    test('GET /api/parking/available-spots/:vehicleType should return available spots', async () => {
      const response = await request(app)
        .get('/api/parking/available-spots/CAR')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('vehicleType', 'CAR');
      expect(response.body.data).toHaveProperty('spots');
    });
  });

  describe('Vehicle Operations', () => {
    test('GET /api/vehicle/:licensePlate should return vehicle info', async () => {
      // First park a vehicle
      const vehicleData = {
        licensePlate: 'TEST001',
        vehicleType: 'MOTORCYCLE'
      };

      await request(app)
        .post('/api/parking/entry')
        .send(vehicleData)
        .expect(201);

      // Then get vehicle info
      const response = await request(app)
        .get('/api/vehicle/TEST001')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('licensePlate', 'TEST001');
      expect(response.body.data).toHaveProperty('currentStatus', 'PARKED');
    });
  });

  describe('Error Handling', () => {
    test('Should return 400 for invalid vehicle type', async () => {
      const vehicleData = {
        licensePlate: 'INVALID123',
        vehicleType: 'TRUCK'
      };

      const response = await request(app)
        .post('/api/parking/entry')
        .send(vehicleData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('Should return 409 when trying to park already parked vehicle', async () => {
      const vehicleData = {
        licensePlate: 'DUPLICATE123',
        vehicleType: 'CAR'
      };

      // Park the vehicle first time
      await request(app)
        .post('/api/parking/entry')
        .send(vehicleData)
        .expect(201);

      // Try to park again
      await request(app)
        .post('/api/parking/entry')
        .send(vehicleData)
        .expect(409);
    });

    test('Should return 404 when trying to exit non-parked vehicle', async () => {
      await request(app)
        .post('/api/parking/exit')
        .send({ licensePlate: 'NONEXISTENT' })
        .expect(404);
    });
  });
});
