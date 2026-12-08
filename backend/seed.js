require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    const hubsToSeed = [
      { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
      { name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
      { name: 'Surat South Hub', city: 'Surat', pincode: '395003', isOperational: true },
      { name: 'Rajkot Maintenance Hub', city: 'Rajkot', pincode: '360001', isOperational: false }
    ];

    for (const hubData of hubsToSeed) {
      await Hub.findOneAndUpdate(
        { name: hubData.name },
        hubData,
        { upsert: true, new: true, runValidators: true }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const customerPassword = await bcrypt.hash('password123', salt);
    const agentPassword = await bcrypt.hash('agent123', salt);

    await Customer.findOneAndUpdate(
      { email: 'preet@swiftparcel.in' },
      {
        name: 'Preet Makadia',
        email: 'preet@swiftparcel.in',
        password: customerPassword,
        phone: '9876543210',
        role: 'customer'
      },
      { upsert: true, new: true, runValidators: true }
    );

    await Customer.findOneAndUpdate(
      { email: 'agent@swiftparcel.in' },
      {
        name: 'Rohan Delivery Agent',
        email: 'agent@swiftparcel.in',
        password: agentPassword,
        phone: '9876500001',
        role: 'agent'
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seeded hubs (including 1 non-operational hub) and sample customer/agent accounts.');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedData();
