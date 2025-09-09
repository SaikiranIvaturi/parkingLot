const { db } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

class ParkingLot {
  constructor() {
    this.locks = new Map(); // For concurrency control
  }

  // Get available spots by vehicle type
  async getAvailableSpots(vehicleType) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT ps.*, pl.name as parking_lot_name 
        FROM parking_spots ps 
        JOIN parking_lots pl ON ps.parking_lot_id = pl.id 
        WHERE ps.spot_type = ? AND ps.is_available = 1 
        ORDER BY ps.floor_number, ps.spot_number
      `;
      
      db.all(query, [vehicleType], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Allocate parking spot with concurrency control
  async allocateParkingSpot(vehicleType, licensePlate) {
    const lockKey = `allocation_${vehicleType}`;
    
    // Simple lock mechanism using promises
    if (this.locks.has(lockKey)) {
      await this.locks.get(lockKey);
    }

    const lockPromise = this._performAllocation(vehicleType, licensePlate);
    this.locks.set(lockKey, lockPromise);
    
    try {
      const result = await lockPromise;
      this.locks.delete(lockKey);
      return result;
    } catch (error) {
      this.locks.delete(lockKey);
      throw error;
    }
  }

  async _performAllocation(vehicleType, licensePlate) {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        // Check if vehicle already has an active parking session
        db.get(`
          SELECT pt.* FROM parking_transactions pt 
          JOIN vehicles v ON pt.vehicle_id = v.id 
          WHERE v.license_plate = ? AND pt.status = 'ACTIVE'
        `, [licensePlate], (err, activeTransaction) => {
          if (err) {
            db.run('ROLLBACK');
            return reject(err);
          }

          if (activeTransaction) {
            db.run('ROLLBACK');
            return reject(new Error('Vehicle already has an active parking session'));
          }

          // Find available spot using optimal allocation algorithm
          this._findOptimalSpot(vehicleType, (err, spot) => {
            if (err) {
              db.run('ROLLBACK');
              return reject(err);
            }

            if (!spot) {
              db.run('ROLLBACK');
              return reject(new Error(`No available ${vehicleType} spots`));
            }

            // Create or get vehicle record
            this._createOrGetVehicle(licensePlate, vehicleType, (err, vehicleId) => {
              if (err) {
                db.run('ROLLBACK');
                return reject(err);
              }

              // Mark spot as occupied
              db.run(`
                UPDATE parking_spots 
                SET is_available = 0 
                WHERE id = ?
              `, [spot.id], (err) => {
                if (err) {
                  db.run('ROLLBACK');
                  return reject(err);
                }

                // Create parking transaction
                db.run(`
                  INSERT INTO parking_transactions (vehicle_id, parking_spot_id) 
                  VALUES (?, ?)
                `, [vehicleId, spot.id], function(err) {
                  if (err) {
                    db.run('ROLLBACK');
                    return reject(err);
                  }

                  const transactionId = this.lastID;

                  db.run('COMMIT', (err) => {
                    if (err) {
                      return reject(err);
                    }

                    resolve({
                      transactionId,
                      spot: {
                        id: spot.id,
                        floor: spot.floor_number,
                        spotNumber: spot.spot_number,
                        type: spot.spot_type
                      },
                      vehicle: {
                        licensePlate,
                        type: vehicleType
                      },
                      entryTime: new Date().toISOString()
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  }

  // Optimal spot allocation algorithm
  _findOptimalSpot(vehicleType, callback) {
    // Priority: Lower floor first, then by spot number
    const query = `
      SELECT * FROM parking_spots 
      WHERE spot_type = ? AND is_available = 1 
      ORDER BY floor_number ASC, spot_number ASC 
      LIMIT 1
    `;
    
    db.get(query, [vehicleType], callback);
  }

  // Create or get existing vehicle
  _createOrGetVehicle(licensePlate, vehicleType, callback) {
    db.get(`
      SELECT id FROM vehicles WHERE license_plate = ?
    `, [licensePlate], (err, vehicle) => {
      if (err) {
        return callback(err);
      }

      if (vehicle) {
        return callback(null, vehicle.id);
      }

      // Create new vehicle
      db.run(`
        INSERT INTO vehicles (license_plate, vehicle_type) 
        VALUES (?, ?)
      `, [licensePlate, vehicleType], function(err) {
        if (err) {
          return callback(err);
        }
        callback(null, this.lastID);
      });
    });
  }

  // Process vehicle exit and calculate fee
  async processExit(licensePlate) {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        // Get active parking transaction
        db.get(`
          SELECT pt.*, ps.floor_number, ps.spot_number, ps.spot_type, v.vehicle_type
          FROM parking_transactions pt
          JOIN vehicles v ON pt.vehicle_id = v.id
          JOIN parking_spots ps ON pt.parking_spot_id = ps.id
          WHERE v.license_plate = ? AND pt.status = 'ACTIVE'
        `, [licensePlate], (err, transaction) => {
          if (err) {
            db.run('ROLLBACK');
            return reject(err);
          }

          if (!transaction) {
            db.run('ROLLBACK');
            return reject(new Error('No active parking session found for this vehicle'));
          }

          const exitTime = new Date();
          const entryTime = new Date(transaction.entry_time);
          const durationMinutes = Math.ceil((exitTime - entryTime) / (1000 * 60));

          // Calculate fee
          this._calculateFee(transaction.vehicle_type, durationMinutes, (err, fee) => {
            if (err) {
              db.run('ROLLBACK');
              return reject(err);
            }

            // Update parking transaction
            db.run(`
              UPDATE parking_transactions 
              SET exit_time = ?, total_duration_minutes = ?, fee_amount = ?, status = 'COMPLETED' 
              WHERE id = ?
            `, [exitTime.toISOString(), durationMinutes, fee, transaction.id], (err) => {
              if (err) {
                db.run('ROLLBACK');
                return reject(err);
              }

              // Mark spot as available
              db.run(`
                UPDATE parking_spots 
                SET is_available = 1 
                WHERE id = ?
              `, [transaction.parking_spot_id], (err) => {
                if (err) {
                  db.run('ROLLBACK');
                  return reject(err);
                }

                db.run('COMMIT', (err) => {
                  if (err) {
                    return reject(err);
                  }

                  resolve({
                    transactionId: transaction.id,
                    licensePlate,
                    spot: {
                      floor: transaction.floor_number,
                      spotNumber: transaction.spot_number,
                      type: transaction.spot_type
                    },
                    entryTime: transaction.entry_time,
                    exitTime: exitTime.toISOString(),
                    durationMinutes,
                    fee: fee.toFixed(2)
                  });
                });
              });
            });
          });
        });
      });
    });
  }

  // Calculate parking fee
  _calculateFee(vehicleType, durationMinutes, callback) {
    db.get(`
      SELECT base_fee, hourly_rate FROM fee_structure WHERE vehicle_type = ?
    `, [vehicleType], (err, feeStructure) => {
      if (err) {
        return callback(err);
      }

      if (!feeStructure) {
        return callback(new Error('Fee structure not found for vehicle type'));
      }

      const hours = Math.ceil(durationMinutes / 60);
      const totalFee = feeStructure.base_fee + (feeStructure.hourly_rate * Math.max(0, hours - 1));
      
      callback(null, totalFee);
    });
  }

  // Get real-time parking status
  async getParkingStatus() {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT 
          ps.spot_type,
          COUNT(*) as total_spots,
          SUM(CASE WHEN ps.is_available = 1 THEN 1 ELSE 0 END) as available_spots,
          SUM(CASE WHEN ps.is_available = 0 THEN 1 ELSE 0 END) as occupied_spots
        FROM parking_spots ps
        GROUP BY ps.spot_type
      `;

      db.all(query, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const status = {
            timestamp: new Date().toISOString(),
            summary: rows.reduce((acc, row) => {
              acc[row.spot_type.toLowerCase()] = {
                total: row.total_spots,
                available: row.available_spots,
                occupied: row.occupied_spots,
                occupancyRate: ((row.occupied_spots / row.total_spots) * 100).toFixed(2) + '%'
              };
              return acc;
            }, {})
          };

          resolve(status);
        }
      });
    });
  }

  // Get parking history
  async getParkingHistory(limit = 50) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT 
          pt.id,
          v.license_plate,
          v.vehicle_type,
          ps.floor_number,
          ps.spot_number,
          pt.entry_time,
          pt.exit_time,
          pt.total_duration_minutes,
          pt.fee_amount,
          pt.status
        FROM parking_transactions pt
        JOIN vehicles v ON pt.vehicle_id = v.id
        JOIN parking_spots ps ON pt.parking_spot_id = ps.id
        ORDER BY pt.created_at DESC
        LIMIT ?
      `;

      db.all(query, [limit], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }
}

module.exports = ParkingLot;
