# Testing Smart Parking Lot API in Postman

## 🚀 Quick Setup

1. **Start the Server** (if not already running):
   ```bash
   npm run dev
   ```
   Server will be available at: `http://localhost:3000`

2. **Import Collection**: Use the provided Postman collection file below

## 📋 Manual Test Setup in Postman

### Base Configuration
- **Base URL**: `http://localhost:3000`
- **Content-Type**: `application/json` (for POST requests)

---

## 🧪 Test Scenarios

### 1. Health Check
**Method**: `GET`  
**URL**: `http://localhost:3000/health`  
**Expected Response**:
```json
{
    "status": "OK",
    "timestamp": "2025-09-09T13:30:00.000Z",
    "service": "Smart Parking Lot Backend"
}
```

---

### 2. Get Initial Parking Status
**Method**: `GET`  
**URL**: `http://localhost:3000/api/parking/status`  
**Expected Response**:
```json
{
    "success": true,
    "data": {
        "timestamp": "2025-09-09T13:30:00.000Z",
        "summary": {
            "motorcycle": {
                "total": 20,
                "available": 20,
                "occupied": 0,
                "occupancyRate": "0.00%"
            },
            "car": {
                "total": 100,
                "available": 100,
                "occupied": 0,
                "occupancyRate": "0.00%"
            },
            "bus": {
                "total": 10,
                "available": 10,
                "occupied": 0,
                "occupancyRate": "0.00%"
            }
        }
    }
}
```

---

### 3. Park a Car
**Method**: `POST`  
**URL**: `http://localhost:3000/api/parking/entry`  
**Headers**: `Content-Type: application/json`  
**Body** (raw JSON):
```json
{
    "licensePlate": "ABC123",
    "vehicleType": "CAR"
}
```
**Expected Response**:
```json
{
    "success": true,
    "message": "Vehicle successfully parked",
    "data": {
        "transactionId": 1,
        "spot": {
            "id": 21,
            "floor": 1,
            "spotNumber": "C1",
            "type": "CAR"
        },
        "vehicle": {
            "licensePlate": "ABC123",
            "type": "CAR"
        },
        "entryTime": "2025-09-09T13:30:00.000Z"
    }
}
```

---

### 4. Park a Motorcycle
**Method**: `POST`  
**URL**: `http://localhost:3000/api/parking/entry`  
**Headers**: `Content-Type: application/json`  
**Body** (raw JSON):
```json
{
    "licensePlate": "BIKE001",
    "vehicleType": "MOTORCYCLE"
}
```

---

### 5. Park a Bus
**Method**: `POST`  
**URL**: `http://localhost:3000/api/parking/entry`  
**Headers**: `Content-Type: application/json`  
**Body** (raw JSON):
```json
{
    "licensePlate": "BUS789",
    "vehicleType": "BUS"
}
```

---

### 6. Get Vehicle Information
**Method**: `GET`  
**URL**: `http://localhost:3000/api/vehicle/ABC123`  
**Expected Response**:
```json
{
    "success": true,
    "data": {
        "licensePlate": "ABC123",
        "vehicleType": "CAR",
        "registrationDate": "2025-09-09 13:30:00",
        "currentStatus": "PARKED",
        "currentParking": {
            "transactionId": 1,
            "floor": 1,
            "spotNumber": "C1",
            "entryTime": "2025-09-09 13:30:00"
        }
    }
}
```

---

### 7. Get Available Spots
**Method**: `GET`  
**URL**: `http://localhost:3000/api/parking/available-spots/CAR`  
**Other vehicle types**: `/MOTORCYCLE`, `/BUS`

---

### 8. Vehicle Exit & Fee Calculation
**Method**: `POST`  
**URL**: `http://localhost:3000/api/parking/exit`  
**Headers**: `Content-Type: application/json`  
**Body** (raw JSON):
```json
{
    "licensePlate": "ABC123"
}
```
**Expected Response**:
```json
{
    "success": true,
    "message": "Vehicle successfully checked out",
    "data": {
        "transactionId": 1,
        "licensePlate": "ABC123",
        "spot": {
            "floor": 1,
            "spotNumber": "C1",
            "type": "CAR"
        },
        "entryTime": "2025-09-09T13:30:00.000Z",
        "exitTime": "2025-09-09T15:45:00.000Z",
        "durationMinutes": 135,
        "fee": "11.00"
    }
}
```

---

### 9. Get Parking History
**Method**: `GET`  
**URL**: `http://localhost:3000/api/parking/history?limit=10`

---

### 10. Get Vehicle History
**Method**: `GET`  
**URL**: `http://localhost:3000/api/vehicle/ABC123/history?limit=5`

---

## ❌ Error Testing Scenarios

### Invalid Vehicle Type
**Method**: `POST`  
**URL**: `http://localhost:3000/api/parking/entry`  
**Body**:
```json
{
    "licensePlate": "TEST123",
    "vehicleType": "TRUCK"
}
```
**Expected**: `400 Bad Request`

### Duplicate Parking
**Method**: `POST`  
**URL**: `http://localhost:3000/api/parking/entry`  
**Body**: (Same vehicle already parked)
```json
{
    "licensePlate": "ABC123",
    "vehicleType": "CAR"
}
```
**Expected**: `409 Conflict`

### Exit Non-existent Vehicle
**Method**: `POST`  
**URL**: `http://localhost:3000/api/parking/exit`  
**Body**:
```json
{
    "licensePlate": "NOTFOUND"
}
```
**Expected**: `404 Not Found`

---

## 🔄 Complete Test Flow

**Follow this sequence for a complete test**:

1. ✅ Health Check
2. ✅ Get Initial Status
3. ✅ Park Car (ABC123)
4. ✅ Park Motorcycle (BIKE001)
5. ✅ Check Updated Status
6. ✅ Get Vehicle Info (ABC123)
7. ✅ Get Available Spots
8. ⏱️ Wait a few minutes (optional - for realistic fee calculation)
9. ✅ Exit Car (ABC123)
10. ✅ Check Final Status
11. ✅ Get Parking History

---

## 📊 Fee Structure Reference

| Vehicle Type | Base Fee | Hourly Rate | Example (2 hours) |
|-------------|----------|-------------|------------------|
| MOTORCYCLE  | $2.00    | $1.50/hr    | $3.50           |
| CAR         | $5.00    | $3.00/hr    | $8.00           |
| BUS         | $10.00   | $6.00/hr    | $16.00          |

*Note: Fees are calculated in hourly increments (rounded up)*

---

## 🛠️ Tips for Testing

1. **Use Environment Variables** in Postman:
   - `{{baseUrl}}` = `http://localhost:3000`
   - `{{apiUrl}}` = `http://localhost:3000/api`

2. **Save Responses** to use data in subsequent tests

3. **Use Tests Tab** in Postman to validate responses:
   ```javascript
   pm.test("Status code is 200", function () {
       pm.response.to.have.status(200);
   });
   
   pm.test("Response has success property", function () {
       pm.expect(pm.response.json()).to.have.property('success', true);
   });
   ```

4. **Check Console Output** in your terminal for detailed logs

---

## 🚨 Troubleshooting

- **Server not responding**: Check if `npm run dev` is running
- **Database errors**: Run `npm run init-db` to reset database
- **Port conflicts**: Change PORT in `.env` file or restart server
- **Validation errors**: Check request body format and required fields
