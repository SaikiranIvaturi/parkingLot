# 🚀 Quick Start: Testing with Postman

## Method 1: Import Collection (Recommended)

1. **Open Postman**
2. **Click "Import"** in the top left
3. **Select "Upload Files"**
4. **Import these files**:
   - `Smart_Parking_Lot_API.postman_collection.json`
   - `Smart_Parking_Environment.postman_environment.json`
5. **Select the environment** "Smart Parking Lot Environment" in the top right dropdown
6. **You're ready to test!**

## Method 2: Manual Setup

If you prefer to set up manually:

### Base Configuration
- **Base URL**: `http://localhost:3000`
- **API Base**: `http://localhost:3000/api`

---

## 🎯 Essential Test Sequence

### 1. Health Check ✅
```
GET http://localhost:3000/health
```

### 2. Check Initial Status ✅
```
GET http://localhost:3000/api/parking/status
```

### 3. Park a Vehicle ✅
```
POST http://localhost:3000/api/parking/entry
Content-Type: application/json

{
    "licensePlate": "TEST123",
    "vehicleType": "CAR"
}
```

### 4. Check Vehicle Info ✅
```
GET http://localhost:3000/api/vehicle/TEST123
```

### 5. Exit Vehicle ✅
```
POST http://localhost:3000/api/parking/exit
Content-Type: application/json

{
    "licensePlate": "TEST123"
}
```

---

## 🛠️ Quick Test Commands

**Copy these URLs directly into Postman:**

- Health: `http://localhost:3000/health`
- Status: `http://localhost:3000/api/parking/status`
- Car Spots: `http://localhost:3000/api/parking/available-spots/CAR`
- Motorcycle Spots: `http://localhost:3000/api/parking/available-spots/MOTORCYCLE`
- Bus Spots: `http://localhost:3000/api/parking/available-spots/BUS`
- History: `http://localhost:3000/api/parking/history`

---

## ⚠️ Important Notes

1. **Server must be running**: `npm run dev` (should show "running on port 3000")
2. **Use JSON format** for POST requests
3. **Vehicle types**: `CAR`, `MOTORCYCLE`, `BUS` (case sensitive)
4. **License plates**: Letters, numbers, and hyphens only (e.g., "ABC123", "TEST-001")

---

## 🧪 Test Results You Should See

**Parking a car should return**:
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
            "licensePlate": "TEST123",
            "type": "CAR"
        },
        "entryTime": "2025-09-09T..."
    }
}
```

**Exiting should return fee calculation**:
```json
{
    "success": true,
    "message": "Vehicle successfully checked out",
    "data": {
        "transactionId": 1,
        "licensePlate": "TEST123",
        "spot": {...},
        "entryTime": "...",
        "exitTime": "...",
        "durationMinutes": 5,
        "fee": "5.00"
    }
}
```

---

## 🆘 Troubleshooting

**If you get errors:**

1. **"Cannot find module"** → Check if server is running
2. **"Connection refused"** → Server not started, run `npm run dev`
3. **"Validation failed"** → Check JSON format and required fields
4. **"Vehicle already has active session"** → Try a different license plate

**Server Status Check:**
Visit `http://localhost:3000/health` in your browser - should show "OK"

---

## 🎉 Ready to Test!

Your Smart Parking Lot API is ready for testing. Start with the health check and work through the essential sequence above!
