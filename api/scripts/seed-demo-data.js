const { Battery, LedgerBlock, BatteryHealthReport, MarketplaceListing, Actor } = require('../models');
const logger = require('../utils/logger');

async function seedDemoData() {
  try {
    logger.info('Starting demo data seeding...');

    // Create or find demo OEM actor
    let demoOem = await Actor.findOne({ where: { actorId: 'OEM-TATA-001' } });
    if (!demoOem) {
      demoOem = await Actor.create({
        id: '550e8400-e29b-41d4-a716-446655440000', // Valid UUID
        actorId: 'OEM-TATA-001',
        name: 'Tata Motors EV Division',
        type: 'OEM',
        contactEmail: 'ev@tata.com',
        contactPhone: '+91-22-1234-5678',
        address: {
          street: 'Tata Motors EV Plant',
          city: 'Pune',
          state: 'Maharashtra',
          country: 'India',
          postalCode: '411001'
        },
        complianceStatus: 'COMPLIANT',
        status: 'ACTIVE'
      });
      logger.info(`Created demo OEM: ${demoOem.name}`);
    } else {
      logger.info(`Found existing demo OEM: ${demoOem.name}`);
    }

    // Create or find demo battery (STEP 1)
    let demoBattery = await Battery.findOne({ where: { batteryId: 'BATT-DEMO-001' } });
    if (!demoBattery) {
      demoBattery = await Battery.create({
        id: '550e8400-e29b-41d4-a716-446655440001', // Valid UUID
        batteryId: 'BATT-DEMO-001',
        oemId: demoOem.id,
        model: 'PowerMax 100',
        chemistry: 'LFP',
        capacityKwh: 100,
        voltageV: 400,
        manufacturingDate: '2024-01-15',
        currentStatus: 'manufactured',
        currentOwnerId: demoOem.id
      });
      logger.info(`Created demo battery: ${demoBattery.batteryId}`);
    } else {
      logger.info(`Found existing demo battery: ${demoBattery.batteryId}`);
    }

    // Skip ledger creation for demo - focus on core functionality
    logger.info(`Skipping ledger creation for demo battery: ${demoBattery.batteryId}`);

    // Create or find health assessment (STEP 2)
    let healthReport = await BatteryHealthReport.findOne({ where: { assessmentId: 'BHR-DEMO-001' } });
    if (!healthReport) {
      healthReport = await BatteryHealthReport.create({
      id: '550e8400-e29b-41d4-a716-446655440004', // Valid UUID
      batteryId: demoBattery.id,
      assessmentId: 'BHR-DEMO-001',
      healthScore: 87,
      remainingCapacity: 92,
      remainingUsefulLife: 6,
      fireRiskScore: 'LOW',
      secondLifeSuitability: 'EXCELLENT',
      recyclingGrade: 'A',
      aiPredictions: JSON.stringify({
        remainingUsefulLife: 6,
        fireRiskScore: 'LOW',
        secondLifeSuitability: 'EXCELLENT',
        recyclingGrade: 'A'
      }),
      recommendations: JSON.stringify([
        { type: 'SECOND_LIFE', description: 'Excellent candidate for solar storage applications' },
        { type: 'MAINTENANCE', description: 'Schedule annual capacity check' }
      ]),
      assessorId: demoOem.id, // Use OEM as assessor for demo
      assessedAt: new Date()
      });
      logger.info(`Created health assessment: ${healthReport.assessmentId}`);
    } else {
      logger.info(`Found existing health assessment: ${healthReport.assessmentId}`);
    }

    // Skip health ledger creation for demo
    logger.info(`Skipping health ledger creation for demo`);

    // Create or find marketplace listing (STEP 3)
    let marketplaceListing = await MarketplaceListing.findOne({ where: { listingId: 'LIST-DEMO-001' } });
    if (!marketplaceListing) {
      marketplaceListing = await MarketplaceListing.create({
      id: '550e8400-e29b-41d4-a716-446655440005', // Valid UUID
      listingId: 'LIST-DEMO-001',
      title: 'Tata PowerMax 100 - End of Life Battery',
      batteryId: demoBattery.id,
      listingType: 'END_OF_LIFE',
      sellerId: demoOem.id,
      batteryCondition: 'GOOD',
      price: 15000,
      listedBy: 'demo-ev-owner',
      status: 'ACTIVE'
      });
      logger.info(`Created marketplace listing: ${marketplaceListing.listingId}`);
    } else {
      logger.info(`Found existing marketplace listing: ${marketplaceListing.listingId}`);
    }

    // Skip marketplace ledger creation for demo
    logger.info(`Skipping marketplace ledger creation for demo`);

    // Create additional demo batteries for marketplace variety
    const additionalBatteries = [
      {
        id: '550e8400-e29b-41d4-a716-446655440002', // Valid UUID
        batteryId: 'BATT-DEMO-002',
        model: 'EcoPower 75',
        chemistry: 'NMC',
        capacityKwh: 75,
        voltageV: 350,
        status: 'manufactured'
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440003', // Valid UUID
        batteryId: 'BATT-DEMO-003',
        model: 'GreenCell 50',
        chemistry: 'LFP',
        capacityKwh: 50,
        voltageV: 250,
        status: 'in_service'
      }
    ];

    for (const batteryData of additionalBatteries) {
      let battery = await Battery.findOne({ where: { batteryId: batteryData.batteryId } });
      if (!battery) {
        battery = await Battery.create({
        ...batteryData,
        oemId: demoOem.id,
        manufacturingDate: '2024-02-01',
        currentStatus: batteryData.status,
        currentOwnerId: demoOem.id
        });
        logger.info(`Created additional battery: ${battery.batteryId}`);
      } else {
        logger.info(`Found existing additional battery: ${battery.batteryId}`);
      }

      // Skip registration ledger creation for demo
      // const regLedger = await LedgerBlock.createBlock(
      //   battery.id,
      //   'BATTERY_REGISTRATION',
      //   {
      //     batteryId: battery.batteryId,
      //     oemId: demoOem.id,
      //     model: battery.model,
      //     chemistry: battery.chemistry,
      //     capacityKwh: battery.capacityKwh
      //   },
      //   'OEM'
      // );
      // await regLedger.save();

      // Create health report for some batteries
      if (batteryData.id === 'battery-demo-002') {
        const health = await BatteryHealthReport.create({
          id: `550e8400-e29b-41d4-a716-44665544000${batteryData.id.slice(-1)}`, // Valid UUID
          batteryId: battery.id,
          assessmentId: `BHR-${batteryData.id}`,
          healthScore: 82,
          remainingCapacity: 88,
          remainingUsefulLife: 5,
          fireRiskScore: 'MEDIUM',
          secondLifeSuitability: 'GOOD',
          recyclingGrade: 'B',
          aiPredictions: JSON.stringify({
            remainingUsefulLife: 5,
            fireRiskScore: 'MEDIUM',
            secondLifeSuitability: 'GOOD',
            recyclingGrade: 'B'
          }),
          recommendations: JSON.stringify([
            { type: 'SECOND_LIFE', description: 'Suitable for telecom backup applications' }
          ]),
          assessorId: demoOem.id, // Use OEM as assessor for demo
          assessedAt: new Date()
        });

        // Create marketplace listing
        const listing = await MarketplaceListing.create({
          id: `550e8400-e29b-41d4-a716-44665544001${batteryData.id.slice(-1)}`, // Valid UUID
          listingId: `LIST-${batteryData.id}`,
          title: `${battery.model} - Second Life Ready`,
          sellerId: demoOem.id,
          batteryCondition: 'REFURBISHED',
          batteryId: battery.id,
          listingType: 'SECOND_LIFE_ENERGY',
          price: 25000,
          listedBy: 'demo-fleet',
          currentStatus: 'active'
        });

        // Skip ledger creation for demo - commented out
        // const healthLedgerEntry = await LedgerBlock.createBlock(
        //   battery.id,
        //   'HEALTH_ASSESSMENT',
        //   {
        //     assessmentId: health.assessmentId,
        //     healthScore: health.healthScore,
        //     secondLifeSuitability: health.secondLifeSuitability
        //   },
        //   'DIAGNOSTIC_LAB'
        // );
        // await healthLedgerEntry.save();

        // const marketLedgerEntry = await LedgerBlock.createBlock(
        //   battery.id,
        //   'MARKETPLACE_LISTING',
        //   {
        //     listingId: listing.listingId,
        //     listingType: listing.listingType,
        //     batteryHealthGrade: health.recyclingGrade
        //   },
        //   'MARKETPLACE'
        // );
        // await marketLedgerEntry.save();

        logger.info(`Skipping ledger creation for additional battery: ${battery.batteryId}`);
      }

      logger.info(`Created additional battery: ${battery.batteryId}`);
    }

    logger.info('Demo data seeding completed successfully!');
    logger.info('');
    logger.info('=== DEMO READY ===');
    logger.info('Battery ID: BATT-DEMO-001');
    logger.info('QR URL: http://localhost:3001/qr-scan.html?battery=battery-demo-001');
    logger.info('API Health: http://localhost:3000/api/batteries/battery-demo-001');
    logger.info('==================');

  } catch (error) {
    logger.error('Error seeding demo data:', error);
    throw error;
  }
}

// Run seeding if called directly
if (require.main === module) {
  seedDemoData()
    .then(() => {
      logger.info('Demo data seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Demo data seeding failed:', error);
      process.exit(1);
    });
}

module.exports = { seedDemoData };
