const express = require('express');
const ParkingLot = require('../models/ParkingLot');
const { schemas, validateRequest, validateQuery } = require('../utils/validation');

const router = express.Router();
const parkingLot = new ParkingLot();

// Vehicle entry endpoint
router.post('/entry', validateRequest(schemas.vehicleEntry), async (req, res, next) => {
  try {
    const { licensePlate, vehicleType } = req.validatedData;
    
    console.log(`Processing entry for vehicle: ${licensePlate} (${vehicleType})`);
    
    const result = await parkingLot.allocateParkingSpot(vehicleType, licensePlate);
    
    res.status(201).json({
      success: true,
      message: 'Vehicle successfully parked',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// Vehicle exit endpoint
router.post('/exit', validateRequest(schemas.vehicleExit), async (req, res, next) => {
  try {
    const { licensePlate } = req.validatedData;
    
    console.log(`Processing exit for vehicle: ${licensePlate}`);
    
    const result = await parkingLot.processExit(licensePlate);
    
    res.status(200).json({
      success: true,
      message: 'Vehicle successfully checked out',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// Get parking status
router.get('/status', validateQuery(schemas.statusQuery), async (req, res, next) => {
  try {
    const status = await parkingLot.getParkingStatus();
    
    res.status(200).json({
      success: true,
      data: status
    });
  } catch (error) {
    next(error);
  }
});

// Get available spots by vehicle type
router.get('/available-spots/:vehicleType', async (req, res, next) => {
  try {
    const { vehicleType } = req.params;
    
    if (!['MOTORCYCLE', 'CAR', 'BUS'].includes(vehicleType.toUpperCase())) {
      return res.status(400).json({
        error: 'Invalid vehicle type. Must be MOTORCYCLE, CAR, or BUS'
      });
    }
    
    const spots = await parkingLot.getAvailableSpots(vehicleType.toUpperCase());
    
    res.status(200).json({
      success: true,
      data: {
        vehicleType: vehicleType.toUpperCase(),
        availableSpots: spots.length,
        spots: spots.map(spot => ({
          id: spot.id,
          floor: spot.floor_number,
          spotNumber: spot.spot_number,
          type: spot.spot_type
        }))
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get parking history
router.get('/history', validateQuery(schemas.historyQuery), async (req, res, next) => {
  try {
    const { limit } = req.validatedQuery;
    const history = await parkingLot.getParkingHistory(limit);
    
    res.status(200).json({
      success: true,
      data: {
        totalRecords: history.length,
        records: history
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
