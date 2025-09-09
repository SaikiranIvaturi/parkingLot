const express = require('express');
const { db } = require('../database/init');

const router = express.Router();

// Get vehicle information by license plate
router.get('/:licensePlate', async (req, res, next) => {
  try {
    const { licensePlate } = req.params;
    
    // Get vehicle info with current parking status
    const query = `
      SELECT 
        v.id,
        v.license_plate,
        v.vehicle_type,
        v.created_at as registration_date,
        pt.id as current_transaction_id,
        pt.entry_time,
        ps.floor_number,
        ps.spot_number,
        pt.status as parking_status
      FROM vehicles v
      LEFT JOIN parking_transactions pt ON v.id = pt.vehicle_id AND pt.status = 'ACTIVE'
      LEFT JOIN parking_spots ps ON pt.parking_spot_id = ps.id
      WHERE v.license_plate = ?
    `;
    
    db.get(query, [licensePlate.toUpperCase()], (err, vehicle) => {
      if (err) {
        return next(err);
      }
      
      if (!vehicle) {
        return res.status(404).json({
          error: 'Vehicle not found'
        });
      }
      
      const response = {
        licensePlate: vehicle.license_plate,
        vehicleType: vehicle.vehicle_type,
        registrationDate: vehicle.registration_date,
        currentStatus: vehicle.parking_status ? 'PARKED' : 'NOT_PARKED'
      };
      
      if (vehicle.parking_status === 'ACTIVE') {
        response.currentParking = {
          transactionId: vehicle.current_transaction_id,
          floor: vehicle.floor_number,
          spotNumber: vehicle.spot_number,
          entryTime: vehicle.entry_time
        };
      }
      
      res.status(200).json({
        success: true,
        data: response
      });
    });
  } catch (error) {
    next(error);
  }
});

// Get vehicle parking history
router.get('/:licensePlate/history', async (req, res, next) => {
  try {
    const { licensePlate } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    
    const query = `
      SELECT 
        pt.id,
        pt.entry_time,
        pt.exit_time,
        pt.total_duration_minutes,
        pt.fee_amount,
        pt.status,
        ps.floor_number,
        ps.spot_number,
        ps.spot_type
      FROM parking_transactions pt
      JOIN vehicles v ON pt.vehicle_id = v.id
      JOIN parking_spots ps ON pt.parking_spot_id = ps.id
      WHERE v.license_plate = ?
      ORDER BY pt.created_at DESC
      LIMIT ?
    `;
    
    db.all(query, [licensePlate.toUpperCase(), limit], (err, history) => {
      if (err) {
        return next(err);
      }
      
      res.status(200).json({
        success: true,
        data: {
          licensePlate: licensePlate.toUpperCase(),
          totalRecords: history.length,
          history: history
        }
      });
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
