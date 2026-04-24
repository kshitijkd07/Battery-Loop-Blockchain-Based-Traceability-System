const express = require('express');
const router = express.Router();
const { DigitalPassport } = require('../models');
const logger = require('../utils/logger');

// Demo passport data (copied from battery.js to avoid circular import)
const DEMO_DIGITAL_PASSPORT = {
  'FINAL-TEST-001': {
    passport: {
      shortCode: 'FINALTEST001',
      qrCode: 'https://api.b-loop.com/qr/FINALTEST001',
      blockchainHash: '0x3k2f7j9k2345ghj678901234ghj678901234ghj678901234ghj678901234ghj678901234gh',
      lastUpdated: '2024-11-25T16:00:00.000Z',
      version: '2.0',
      status: 'ACTIVE'
    },
    battery: {
      id: 'final-test-001-batch',
      batteryId: 'FINAL-TEST-001',
      batchId: 'BATCH-FINAL-TEST-001-LFP-150',
      model: 'PowerMax Pro 150 Ultimate',
      chemistry: 'LFP',
      capacityKwh: 135,
      voltageV: 480,
      weightKg: 140,
      dimensions: '1000x500x180mm',
      currentStatus: 'second_life',
      currentOwner: 'dist-voltx-001',
      oemId: 'oem-tata-001',
      location: 'VoltX Second-Life Solutions, Hyderabad, Telangana',
      manufacturingDate: '2024-06-15T09:30:00.000Z',
      warrantyYears: 5,
      warrantyExpiry: '2029-11-20T14:45:00.000Z',
      serialNumber: 'TP20240615001',
      firmwareVersion: '3.7.0',
      hardwareRevision: 'D2',
      certifications: ['IEC 62619', 'UN 38.3', 'ISO 9001', 'UL 1973', 'IEC 62933', 'Second-Life Certified', 'Grid-Ready'],
      cycleCount: 1250,
      totalEnergyThroughput: 187500,
      environmentalConditions: {
        operatingTemperature: '10°C to 40°C',
        storageTemperature: '-10°C to 50°C',
        humidity: '15% to 85% RH',
        altitude: 'Up to 2000m'
      },
      performanceMetrics: {
        roundTripEfficiency: '91.5%',
        depthOfDischarge: '90%',
        peakPowerOutput: '135kW',
        responseTime: '<200ms'
      }
    },
    ledger: {
      totalBlocks: 15,
      genesisBlock: 'GENESIS_BLOCK_FINAL_TEST_001',
      currentHash: '0x3k2f7j9k2345ghj678901234ghj678901234ghj678901234ghj678901234ghj678901234gh',
      verificationStatus: 'VERIFIED'
    },
    healthData: [
      {
        assessmentId: 'HEALTH-OEM-FT001-001',
        assessmentDate: '2024-06-15T14:30:00.000Z',
        assessor: 'oem-tata-001',
        assessorName: 'Tata Power EV Division',
        location: 'Tata Power Quality Lab, Pimpri-Chinchwad',
        healthScore: 100,
        remainingCapacity: 100,
        soh: 100,
        internalResistance: 0.14,
        voltageDeviation: 0.01,
        temperature: 24.5,
        humidity: 48,
        aiPredictions: {
          remainingUsefulLife: 10.2,
          fireRiskScore: 'VERY_LOW',
          secondLifeSuitability: 'EXCELLENT',
          recyclingGrade: 'A++',
          confidence: 0.99
        },
        recommendations: [
          'Battery in exceptional condition - premium model',
          'All parameters within optimal range',
          'Ready for critical applications',
          'Extended warranty applicable',
          'Ideal for data center or medical applications'
        ],
        testResults: {
          capacityTest: 'PASSED (100% of rated capacity)',
          impedanceTest: 'PASSED (within 2% of specs)',
          voltageTest: 'PASSED (all cells within 0.01V)',
          safetyTest: 'PASSED (all safety circuits functional)',
          thermalTest: 'PASSED (thermal runaway protection active)',
          vibrationTest: 'PASSED (military grade)',
          environmentalTest: 'PASSED (IP65 rated)'
        }
      }
    ],
    marketplace: [
      {
        id: 'listing-final-test-001',
        listingId: 'LIST-2024-FINAL-TEST-001',
        batteryId: 'final-test-001-batch',
        sellerId: 'dist-voltx-001',
        listingType: 'SECOND_LIFE_ENERGY',
        title: 'Premium Tata Power LFP - Professional Second-Life Refurbishment',
        description: 'Exceptional Tata Power battery professionally refurbished by VoltX. Original 150kWh, now 135kWh (90% retention). Premium BMS upgrade, full certifications, 5-year second-life warranty.',
        price: 250000,
        currency: 'INR',
        batteryCondition: 'PROFESSIONALLY_REFURBISHED',
        location: 'Hyderabad, Telangana',
        status: 'ACTIVE',
        viewCount: 156,
        inquiryCount: 42,
        createdAt: '2024-11-25T16:00:00.000Z'
      }
    ],
    supplyChain: [
      {
        stage: 'OEM_REGISTRATION',
        timestamp: '2024-06-15T10:00:00.000Z',
        actor: { id: 'oem-tata-001', name: 'Tata Power EV Division', type: 'OEM' },
        location: 'Tata Power EV Factory, Pimpri-Chinchwad, Maharashtra',
        status: 'completed',
        description: 'Battery manufactured in premium Batch BATCH-FINAL-TEST-001-LFP-150. Serial: TP20240615001. Firmware: 3.5.1. Hardware: D2',
        transferDetails: {
          batchId: 'BATCH-FINAL-TEST-001-LFP-150',
          manufacturingProcess: 'Automated assembly line with AI quality control',
          qualityControl: 'Passed all tests including thermal cycling and vibration',
          certifications: ['IEC 62619', 'UN 38.3', 'ISO 9001', 'UL 1973']
        }
      },
      {
        stage: 'HEALTH_ASSESSMENT',
        timestamp: '2024-06-15T14:30:00.000Z',
        actor: { id: 'oem-tata-001', name: 'Tata Power EV Division', type: 'OEM' },
        location: 'Tata Power Quality Lab, Pimpri-Chinchwad',
        status: 'completed',
        description: 'Initial factory health assessment: 100% capacity, premium performance',
        healthData: {
          healthScore: 100,
          remainingCapacity: 100,
          soh: 100,
          internalResistance: 0.14,
          voltageDeviation: 0.01,
          aiPredictions: {
            remainingUsefulLife: 10.2,
            fireRiskScore: 'VERY_LOW',
            secondLifeSuitability: 'EXCELLENT'
          }
        }
      },
      {
        stage: 'TO_COMPANY',
        timestamp: '2024-06-20T11:30:00.000Z',
        actor: { id: 'dist-reliance-001', name: 'Reliance Energy Solutions', type: 'SERVICE_CENTER' },
        location: 'Reliance Energy Solutions, Andheri, Mumbai',
        status: 'completed',
        description: 'Premium battery transferred to Reliance for critical infrastructure deployment',
        transferDetails: {
          transferType: 'OEM_TO_PREMIUM_DISTRIBUTOR',
          contractNumber: 'CONT-2024-PREMIUM-001',
          insuranceValue: 750000
        }
      },
      {
        stage: 'TO_CUSTOMER',
        timestamp: '2024-07-01T14:20:00.000Z',
        actor: { id: 'cust-tcs-001', name: 'TCS Data Centers', type: 'BUSINESS' },
        location: 'TCS Hinjawadi Data Center, Pune',
        status: 'completed',
        description: 'Sold to TCS Data Centers for ₹3,25,000. Critical backup system for Tier IV data center',
        transferDetails: {
          salePrice: 325000,
          warrantyPeriod: 8,
          installationIncluded: true
        }
      },
      {
        stage: 'REFURBISHMENT_COMPLETE',
        timestamp: '2024-11-20T14:45:00.000Z',
        actor: { id: 'dist-voltx-001', name: 'VoltX Second-Life Solutions', type: 'SERVICE_CENTER' },
        location: 'VoltX Second-Life Solutions, Hyderabad',
        status: 'completed',
        description: 'Refurbishment completed. Final capacity: 135kWh (90% of original)',
        refurbishmentData: {
          finalCapacity: 135,
          capacityRetention: 90,
          bmsVersion: '3.7.0',
          warranty: '5 years second-life'
        }
      },
      {
        stage: 'MARKETPLACE_LISTING',
        timestamp: '2024-11-25T16:00:00.000Z',
        actor: { id: 'dist-voltx-001', name: 'VoltX Second-Life Solutions', type: 'SERVICE_CENTER' },
        location: 'B-LOOP Marketplace',
        status: 'completed',
        description: 'Listed premium refurbished battery on marketplace for ₹2,50,000',
        marketplaceData: {
          listingId: 'LIST-2024-FINAL-TEST-001',
          askingPrice: 250000,
          condition: 'PROFESSIONALLY_REFURBISHED'
        }
      }
    ]
  }
};

// Get digital passport by short code
router.get('/:shortCode', async (req, res) => {
  try {
    console.log('🔄 [PASSPORT] Getting passport for short code:', req.params.shortCode);

    // Try database first
    let passportData = null;
    try {
      passportData = await DigitalPassport.getFullPassportData(req.params.shortCode);

      if (passportData) {
        // Increment scan count if found in database
        const passport = await DigitalPassport.findOne({
          where: { short_code: req.params.shortCode }
        });
        if (passport) {
          passport.scanCount += 1;
          passport.lastScanned = new Date();
          await passport.save();
        }

        return res.json({
          success: true,
          data: passportData
        });
      }
    } catch (dbError) {
      console.log('⚠️ Database error, using demo passport data');
    }

    // Use demo data if database fails or no data found
    console.log('🔍 [PASSPORT] Available demo passports:', Object.keys(DEMO_DIGITAL_PASSPORT));
    console.log('🔍 [PASSPORT] Looking for shortCode or batch:', req.params.shortCode);

    // First, try to find a single passport by short code or battery ID
    let demoPassport = Object.values(DEMO_DIGITAL_PASSPORT).find(p =>
      p.passport.shortCode === req.params.shortCode ||
      p.battery.batteryId === req.params.shortCode
    );

    if (demoPassport) {
      console.log('✅ [PASSPORT] Found single passport for battery:', demoPassport.battery.batteryId);
      return res.json({
        success: true,
        data: demoPassport
      });
    }

    // If not found, check if it's a batch ID and return all batteries in that batch
    console.log('🔍 [PASSPORT] Checking for batch ID:', req.params.shortCode);
    const batchPassports = Object.values(DEMO_DIGITAL_PASSPORT).filter(p =>
      p.battery.batchId === req.params.shortCode
    );

    if (batchPassports.length > 0) {
      console.log('✅ [PASSPORT] Found', batchPassports.length, 'batteries in batch:', req.params.shortCode);

      // Return batch information with all batteries in the batch
      const batchData = {
        batchId: req.params.shortCode,
        totalBatteries: batchPassports.length,
        batteries: batchPassports.map(p => ({
          batteryId: p.battery.batteryId,
          shortCode: p.passport.shortCode,
          status: p.battery.currentStatus,
          location: p.battery.location,
          currentOwner: p.battery.currentOwner
        })),
        batchSummary: {
          model: batchPassports[0]?.battery.model,
          chemistry: batchPassports[0]?.battery.chemistry,
          originalCapacity: batchPassports[0]?.battery.capacityKwh,
          manufacturingDate: batchPassports[0]?.battery.manufacturingDate,
          certifications: batchPassports[0]?.battery.certifications,
          totalEnergyThroughput: batchPassports.reduce((sum, p) => sum + (p.battery.totalEnergyThroughput || 0), 0),
          averageHealthScore: Math.round(batchPassports.reduce((sum, p) => {
            const latestHealth = p.healthData[p.healthData.length - 1];
            return sum + (latestHealth?.healthScore || 0);
          }, 0) / batchPassports.length)
        },
        // Include detailed data for the first battery as sample
        samplePassport: batchPassports[0]
      };

      return res.json({
        success: true,
        data: batchData,
        message: `Found ${batchPassports.length} batteries in batch ${req.params.shortCode}`
      });
    }

    console.log('❌ [PASSPORT] No demo passport or batch found for:', req.params.shortCode);
    res.status(404).json({
      error: 'Not Found',
      message: 'Digital passport or batch not found'
    });

  } catch (error) {
    logger.error('Error getting digital passport:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get digital passport'
    });
  }
});

// Generate QR code for passport
router.post('/:shortCode/qr', async (req, res) => {
  try {
    const passport = await DigitalPassport.findOne({
      where: { short_code: req.params.shortCode }
    });

    if (!passport) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Digital passport not found'
      });
    }

    // Generate QR code image (simplified - would use qrcode library)
    const QRCode = require('qrcode');
    const qrCodeDataURL = await QRCode.toDataURL(passport.qrCode);

    passport.qrCodeImage = qrCodeDataURL;
    await passport.save();

    res.json({
      success: true,
      data: {
        qrCode: passport.qrCode,
        qrCodeImage: qrCodeDataURL
      }
    });

  } catch (error) {
    logger.error('Error generating QR code:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to generate QR code'
    });
  }
});

// Verify passport checksum
router.get('/:shortCode/verify', async (req, res) => {
  try {
    const passport = await DigitalPassport.findOne({
      where: { short_code: req.params.shortCode }
    });

    if (!passport) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Digital passport not found'
      });
    }

    const isValid = passport.verifyChecksum();

    res.json({
      success: true,
      data: {
        isValid,
        passportId: passport.passport_id,
        lastUpdated: passport.last_updated,
        checksum: passport.checksum
      }
    });

  } catch (error) {
    logger.error('Error verifying passport:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to verify passport'
    });
  }
});

module.exports = router;
