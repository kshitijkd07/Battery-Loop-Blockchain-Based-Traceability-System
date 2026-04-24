const { connectDB, syncDB } = require('../models');
const logger = require('../utils/logger');

async function initializeDatabase() {
  try {
    logger.info('🚀 Initializing B-LOOP database...');

    // Connect to database
    await connectDB();

    // Sync all models (create tables)
    await syncDB();

    logger.info('✅ B-LOOP database initialized successfully');
    logger.info('📊 Tables created: batteries, ledger_blocks, digital_passports, battery_health_reports, marketplace_listings, compliance_reports, actors, qr_codes');

    // Optional: Seed with sample data
    if (process.argv.includes('--seed')) {
      await seedSampleData();
    }

    process.exit(0);
  } catch (error) {
    logger.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

async function seedSampleData() {
  const { Actor, Battery, DigitalPassport } = require('../models');

  logger.info('🌱 Seeding sample data...');

  try {
    // Check if sample data already exists
    const existingOEM = await Actor.findOne({ where: { actor_id: 'OEM_TATA_001' } });
    if (existingOEM) {
      logger.info('✅ Sample data already exists, skipping...');
      return;
    }

    // Create sample OEM
    const oem = await Actor.create({
      actor_id: 'OEM_TATA_001',
      name: 'Tata Motors EV Division',
      type: 'OEM',
      email: 'ev@tata.com',
      registration_number: 'TATA2025001',
      location: {
        latitude: 19.0760,
        longitude: 72.8777,
        address: 'Mumbai, Maharashtra, India'
      },
      compliance_status: 'VERIFIED'
    });

    // Create sample battery
    const battery = await Battery.create({
      battery_id: 'BATT-2025-DEMO-001',
      oem_id: oem.id,
      model: 'Tata PowerMax 100',
      chemistry: 'LFP',
      capacity_kwh: 100,
      voltage_v: 400,
      weight_kg: 450,
      manufacturing_date: new Date('2025-01-15'),
      current_status: 'MANUFACTURED',
      current_owner: oem.id,
      location: {
        latitude: 19.0760,
        longitude: 72.8777,
        address: 'Tata Motors Plant, Mumbai'
      }
    });

    // Create digital passport
    await DigitalPassport.createForBattery(battery.id);

    logger.info('✅ Sample data seeded successfully');
    logger.info(`   - OEM: ${oem.name}`);
    logger.info(`   - Battery: ${battery.battery_id}`);
    logger.info(`   - Digital Passport created`);

  } catch (error) {
    logger.error('❌ Failed to seed sample data:', error);
  }
}

// Run if called directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase, seedSampleData };
