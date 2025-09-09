const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', '..', 'parking_lot.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database schema
async function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create parking_lots table
      db.run(`
        CREATE TABLE IF NOT EXISTS parking_lots (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          total_floors INTEGER NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create parking_spots table
      db.run(`
        CREATE TABLE IF NOT EXISTS parking_spots (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          parking_lot_id INTEGER NOT NULL,
          floor_number INTEGER NOT NULL,
          spot_number TEXT NOT NULL,
          spot_type TEXT NOT NULL CHECK (spot_type IN ('MOTORCYCLE', 'CAR', 'BUS')),
          is_available BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (parking_lot_id) REFERENCES parking_lots (id),
          UNIQUE(parking_lot_id, floor_number, spot_number)
        )
      `);

      // Create vehicles table
      db.run(`
        CREATE TABLE IF NOT EXISTS vehicles (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          license_plate TEXT UNIQUE NOT NULL,
          vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('MOTORCYCLE', 'CAR', 'BUS')),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create parking_transactions table
      db.run(`
        CREATE TABLE IF NOT EXISTS parking_transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          vehicle_id INTEGER NOT NULL,
          parking_spot_id INTEGER NOT NULL,
          entry_time DATETIME DEFAULT CURRENT_TIMESTAMP,
          exit_time DATETIME NULL,
          total_duration_minutes INTEGER NULL,
          fee_amount DECIMAL(10,2) NULL,
          status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED')),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (vehicle_id) REFERENCES vehicles (id),
          FOREIGN KEY (parking_spot_id) REFERENCES parking_spots (id)
        )
      `);

      // Create fee_structure table
      db.run(`
        CREATE TABLE IF NOT EXISTS fee_structure (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('MOTORCYCLE', 'CAR', 'BUS')),
          base_fee DECIMAL(10,2) NOT NULL,
          hourly_rate DECIMAL(10,2) NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          // Insert default data
          insertDefaultData().then(resolve).catch(reject);
        }
      });
    });
  });
}

// Insert default data
async function insertDefaultData() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Insert default parking lot
      db.run(`
        INSERT OR IGNORE INTO parking_lots (id, name, total_floors) 
        VALUES (1, 'Smart Parking Complex', 3)
      `);

      // Insert default fee structure
      const feeStructures = [
        { vehicle_type: 'MOTORCYCLE', base_fee: 2.00, hourly_rate: 1.50 },
        { vehicle_type: 'CAR', base_fee: 5.00, hourly_rate: 3.00 },
        { vehicle_type: 'BUS', base_fee: 10.00, hourly_rate: 6.00 }
      ];

      const stmt = db.prepare(`
        INSERT OR IGNORE INTO fee_structure (vehicle_type, base_fee, hourly_rate) 
        VALUES (?, ?, ?)
      `);

      feeStructures.forEach(fee => {
        stmt.run(fee.vehicle_type, fee.base_fee, fee.hourly_rate);
      });
      stmt.finalize();

      // Insert default parking spots
      insertDefaultParkingSpots().then(resolve).catch(reject);
    });
  });
}

// Insert default parking spots
async function insertDefaultParkingSpots() {
  return new Promise((resolve, reject) => {
    const spots = [];
    
    // Floor 1: Motorcycles and Cars
    for (let i = 1; i <= 20; i++) {
      spots.push([1, 1, `M${i}`, 'MOTORCYCLE']);
    }
    for (let i = 1; i <= 30; i++) {
      spots.push([1, 1, `C${i}`, 'CAR']);
    }

    // Floor 2: Cars
    for (let i = 31; i <= 80; i++) {
      spots.push([1, 2, `C${i}`, 'CAR']);
    }

    // Floor 3: Cars and Buses
    for (let i = 81; i <= 100; i++) {
      spots.push([1, 3, `C${i}`, 'CAR']);
    }
    for (let i = 1; i <= 10; i++) {
      spots.push([1, 3, `B${i}`, 'BUS']);
    }

    const stmt = db.prepare(`
      INSERT OR IGNORE INTO parking_spots (parking_lot_id, floor_number, spot_number, spot_type) 
      VALUES (?, ?, ?, ?)
    `);

    spots.forEach(spot => {
      stmt.run(...spot);
    });
    
    stmt.finalize((err) => {
      if (err) {
        reject(err);
      } else {
        console.log('Default parking spots created');
        resolve();
      }
    });
  });
}

module.exports = {
  db,
  initializeDatabase
};
