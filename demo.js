// Test script to demonstrate the Smart Parking Lot API functionality
const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

async function testParkingSystem() {
  console.log('🚗 Smart Parking Lot System Demo\n');

  try {
    // 1. Check system health
    console.log('1. Checking system health...');
    const health = await axios.get('http://localhost:3000/health');
    console.log('✅ System is healthy:', health.data);
    console.log();

    // 2. Get initial parking status
    console.log('2. Getting initial parking status...');
    const initialStatus = await axios.get(`${API_BASE}/parking/status`);
    console.log('📊 Initial Status:', JSON.stringify(initialStatus.data.data.summary, null, 2));
    console.log();

    // 3. Park a car
    console.log('3. Parking a car (ABC123)...');
    const carEntry = await axios.post(`${API_BASE}/parking/entry`, {
      licensePlate: 'ABC123',
      vehicleType: 'CAR'
    });
    console.log('🅿️ Car parked:', carEntry.data.data);
    console.log();

    // 4. Park a motorcycle
    console.log('4. Parking a motorcycle (BIKE001)...');
    const bikeEntry = await axios.post(`${API_BASE}/parking/entry`, {
      licensePlate: 'BIKE001',
      vehicleType: 'MOTORCYCLE'
    });
    console.log('🏍️ Motorcycle parked:', bikeEntry.data.data);
    console.log();

    // 5. Check updated status
    console.log('5. Getting updated parking status...');
    const updatedStatus = await axios.get(`${API_BASE}/parking/status`);
    console.log('📊 Updated Status:', JSON.stringify(updatedStatus.data.data.summary, null, 2));
    console.log();

    // 6. Get vehicle information
    console.log('6. Getting vehicle information for ABC123...');
    const vehicleInfo = await axios.get(`${API_BASE}/vehicle/ABC123`);
    console.log('🚗 Vehicle Info:', vehicleInfo.data.data);
    console.log();

    // 7. Get available spots for cars
    console.log('7. Getting available car spots...');
    const availableSpots = await axios.get(`${API_BASE}/parking/available-spots/CAR`);
    console.log(`🅿️ Available car spots: ${availableSpots.data.data.availableSpots} out of ${availableSpots.data.data.spots.length + 1}`);
    console.log();

    // 8. Wait a moment and then exit the car
    console.log('8. Processing car exit (ABC123)...');
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds for demo
    
    const carExit = await axios.post(`${API_BASE}/parking/exit`, {
      licensePlate: 'ABC123'
    });
    console.log('🚗💸 Car exited with fee:', carExit.data.data);
    console.log();

    // 9. Get final status
    console.log('9. Getting final parking status...');
    const finalStatus = await axios.get(`${API_BASE}/parking/status`);
    console.log('📊 Final Status:', JSON.stringify(finalStatus.data.data.summary, null, 2));
    console.log();

    // 10. Get parking history
    console.log('10. Getting recent parking history...');
    const history = await axios.get(`${API_BASE}/parking/history?limit=5`);
    console.log('📜 Recent transactions:', history.data.data.totalRecords);
    console.log();

    console.log('✅ Demo completed successfully!');

  } catch (error) {
    console.error('❌ Error during demo:', error.response?.data || error.message);
  }
}

// Check if axios is available, if not, provide instructions
try {
  require('axios');
  testParkingSystem();
} catch (error) {
  console.log('📦 Installing axios for demo...');
  console.log('Run: npm install axios');
  console.log('Then run: node demo.js');
}
