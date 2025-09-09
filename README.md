# Smart Parking Lot Backend System

A comprehensive Node.js backend system for managing smart parking lots with automatic spot allocation, real-time availability tracking, and intelligent fee calculation.

## 🚗 Features

- **Automatic Spot Allocation**: Intelligent assignment of parking spots based on vehicle type and availability
- **Real-time Tracking**: Live updates of parking spot availability and occupancy
- **Fee Calculation**: Dynamic pricing based on vehicle type and parking duration
- **Concurrency Handling**: Thread-safe operations for simultaneous vehicle entry/exit
- **Vehicle Management**: Complete vehicle registration and history tracking
- **RESTful API**: Clean, well-documented API endpoints
- **Data Persistence**: SQLite database for reliable data storage

## 🏗️ Architecture Overview

### System Components

1. **Database Layer**: SQLite database with optimized schema for parking operations
2. **Business Logic Layer**: Core parking lot management with smart allocation algorithms
3. **API Layer**: Express.js RESTful endpoints with comprehensive validation
4. **Concurrency Control**: Locking mechanisms to handle simultaneous operations

### Database Schema

- **parking_lots**: Parking facility information
- **parking_spots**: Individual parking space details with availability status
- **vehicles**: Vehicle registration and type information
- **parking_transactions**: Entry/exit records with fee calculation
- **fee_structure**: Configurable pricing for different vehicle types

## 📋 Requirements

- Node.js 14.x or higher
- npm or yarn package manager

## 🚀 Installation

1. **Clone or setup the project**:
   ```bash
   cd "c:\Users\ivatu\Desktop\Parking Lot"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Initialize the database**:
   ```bash
   npm run init-db
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Or start in production mode**:
   ```bash
   npm start
   ```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Base URL: `http://localhost:3000/api`

### 🚙 Parking Operations

#### Vehicle Entry
```http
POST /parking/entry
Content-Type: application/json

{
  "licensePlate": "ABC123",
  "vehicleType": "CAR"
}
```

**Vehicle Types**: `MOTORCYCLE`, `CAR`, `BUS`

**Response**:
```json
{
  "success": true,
  "message": "Vehicle successfully parked",
  "data": {
    "transactionId": 1,
    "spot": {
      "id": 25,
      "floor": 1,
      "spotNumber": "C1",
      "type": "CAR"
    },
    "vehicle": {
      "licensePlate": "ABC123",
      "type": "CAR"
    },
    "entryTime": "2025-09-09T10:30:00.000Z"
  }
}
```

#### Vehicle Exit
```http
POST /parking/exit
Content-Type: application/json

{
  "licensePlate": "ABC123"
}
```

**Response**:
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
    "entryTime": "2025-09-09T10:30:00.000Z",
    "exitTime": "2025-09-09T12:45:00.000Z",
    "durationMinutes": 135,
    "fee": "11.00"
  }
}
```

#### Get Parking Status
```http
GET /parking/status
```

**Response**:
```json
{
  "success": true,
  "data": {
    "timestamp": "2025-09-09T12:45:00.000Z",
    "summary": {
      "motorcycle": {
        "total": 20,
        "available": 18,
        "occupied": 2,
        "occupancyRate": "10.00%"
      },
      "car": {
        "total": 80,
        "available": 65,
        "occupied": 15,
        "occupancyRate": "18.75%"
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

#### Get Available Spots
```http
GET /parking/available-spots/{vehicleType}
```

**Example**: `GET /parking/available-spots/CAR`

#### Get Parking History
```http
GET /parking/history?limit=20
```

### 🚗 Vehicle Operations

#### Get Vehicle Information
```http
GET /vehicle/{licensePlate}
```

**Example**: `GET /vehicle/ABC123`

#### Get Vehicle History
```http
GET /vehicle/{licensePlate}/history?limit=10
```

### 🏥 Health Check
```http
GET /health
```

## 🏛️ System Design Details

### Parking Spot Allocation Algorithm

The system uses an optimal allocation strategy:

1. **Priority Order**: Lower floors first, then by spot number
2. **Vehicle Type Matching**: Strict matching to designated spot types
3. **Availability Check**: Real-time verification of spot availability
4. **Concurrency Control**: Locking mechanism prevents double allocation

### Fee Calculation Logic

**Fee Structure**:
- **Motorcycles**: $2.00 base + $1.50/hour
- **Cars**: $5.00 base + $3.00/hour  
- **Buses**: $10.00 base + $6.00/hour

**Calculation Method**:
- Base fee for the first hour (or fraction)
- Additional hourly charges for each subsequent hour
- Time rounded up to the nearest hour

### Concurrency Handling

The system implements several concurrency control mechanisms:

1. **Database Transactions**: Atomic operations for consistency
2. **Application-level Locking**: Prevents race conditions during allocation
3. **Optimistic Locking**: Uses database constraints for data integrity

### Default Configuration

The system initializes with:
- **3 floors** in the parking complex
- **20 motorcycle spots** (Floor 1: M1-M20)
- **80 car spots** (Floor 1: C1-C30, Floor 2: C31-C80, Floor 3: C81-C100)
- **10 bus spots** (Floor 3: B1-B10)

## 🧪 Testing

Run the test suite:

```bash
npm test
```

The tests cover:
- API endpoint functionality
- Error handling scenarios
- Concurrency edge cases
- Data validation

## 🔧 Configuration

### Environment Variables

Create a `.env` file for custom configuration:

```env
PORT=3000
DB_PATH=./parking_lot.db
NODE_ENV=development
```

### Fee Structure Customization

Modify the fee structure by updating the `fee_structure` table in the database or updating the default values in `src/database/init.js`.

## 📊 Performance Considerations

- **Database Indexing**: Optimized queries with proper indexing
- **Connection Pooling**: Efficient database connection management
- **Rate Limiting**: API protection against abuse
- **Memory Management**: Efficient data structures for real-time operations

## 🔒 Security Features

- **Input Validation**: Comprehensive request validation using Joi
- **SQL Injection Prevention**: Parameterized queries
- **Rate Limiting**: Protection against DDoS attacks
- **Error Sanitization**: Safe error messages without sensitive data

## 🚀 Production Deployment

For production deployment:

1. Use environment variables for configuration
2. Set up proper logging with winston or similar
3. Implement database connection pooling
4. Add monitoring and health checks
5. Configure reverse proxy (nginx/Apache)
6. Set up SSL/TLS certificates

## 📝 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

For questions or issues, please open an issue in the repository or contact the development team.

---

**Built with ❤️ for efficient parking management**
