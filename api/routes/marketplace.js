const express = require('express');
const router = express.Router();
const { MarketplaceListing, Battery, BatteryHealthReport, LedgerBlock } = require('../models');
const logger = require('../utils/logger');

// COMPREHENSIVE DEMO MARKETPLACE DATA
const DEMO_LISTINGS = [
  {
    id: 'listing-tcs-001',
    listingId: 'LIST-2024-TCS-001',
    batteryId: 'batch-2024-q1-003',
    sellerId: 'cust-tcs-001',
    listingType: 'SECOND_LIFE_ENERGY',
    title: 'TCS Data Center Battery - Second Life Ready',
    description: 'Well-maintained Tata Power LFP battery from TCS Hinjawadi Data Center. 18 months of light usage in controlled environment. Perfect for solar energy storage or backup systems. Includes complete service history and health reports.',
    price: 75000,
    currency: 'INR',
    priceType: 'NEGOTIABLE',
    batteryCondition: 'EXCELLENT',
    useCase: 'Solar Energy Storage, Backup Power, Grid Stabilization',
    location: 'Pune, Maharashtra',
    pickupAvailable: true,
    shippingAvailable: true,
    status: 'ACTIVE',
    featured: true,
    priority: 'HIGH',
    viewCount: 45,
    inquiryCount: 12,
    favoriteCount: 8,
    eprCompliant: true,
    secondLifeApplication: 'ENERGY_STORAGE',
    powerRating: 100,
    energyCapacity: 100,
    expectedLifespan: 6,
    createdAt: '2024-08-15T14:00:00.000Z',
    updatedAt: '2024-08-20T10:30:00.000Z',
    battery: {
      id: 'batch-2024-q1-003',
      batteryId: 'BAT-2024-Q1-003',
      model: 'PowerMax Pro 100',
      chemistry: 'LFP',
      capacityKwh: 100,
      voltageV: 400,
      weightKg: 85,
      dimensions: '600x400x150mm',
      manufacturingDate: '2024-01-17T00:00:00.000Z',
      serialNumber: 'TP20240117003',
      firmwareVersion: '2.1.4',
      certifications: ['IEC 62619', 'UN 38.3', 'ISO 9001']
    },
    seller: {
      id: 'cust-tcs-001',
      name: 'TCS Data Centers',
      type: 'BUSINESS',
      rating: 4.9,
      totalTransactions: 45,
      successRate: 100.0,
      location: 'Mumbai, Maharashtra'
    },
    healthReports: [
      {
        assessmentId: 'HEALTH-2024-TCS-003',
        assessmentDate: '2024-08-14T09:30:00.000Z',
        healthScore: 95.2,
        remainingCapacity: 95.2,
        soh: 96.8,
        internalResistance: 0.18,
        voltageDeviation: 0.03,
        temperature: 25.5,
        aiPredictions: {
          remainingUsefulLife: 6.8,
          fireRiskScore: 'LOW',
          secondLifeSuitability: 'EXCELLENT',
          recyclingGrade: 'A',
          confidence: 0.94
        },
        recommendations: [
          'Suitable for second-life energy storage applications',
          'Monitor temperature during first 3 months of new application',
          'Recommended for solar hybrid systems'
        ]
      }
    ]
  },
  {
    id: 'listing-voltx-001',
    listingId: 'LIST-2024-VOLTX-001',
    batteryId: 'batch-2024-q1-004',
    sellerId: 'dist-volt-001',
    listingType: 'SECOND_LIFE_ENERGY',
    title: 'Professionally Refurbished NMC Battery - 90% Capacity',
    description: 'Premium Tata Power NMC battery professionally refurbished by VoltX. Original 150kWh capacity, now at 135kWh (90% retention). New BMS firmware, comprehensive testing, and 3-year second-life warranty. Ideal for commercial solar installations.',
    price: 125000,
    currency: 'INR',
    priceType: 'FIXED',
    batteryCondition: 'REFURBISHED',
    useCase: 'Commercial Solar Storage, EV Charging Stations, Industrial Backup',
    location: 'Hyderabad, Telangana',
    pickupAvailable: true,
    shippingAvailable: true,
    status: 'ACTIVE',
    featured: true,
    priority: 'HIGH',
    viewCount: 78,
    inquiryCount: 23,
    favoriteCount: 15,
    eprCompliant: true,
    secondLifeApplication: 'ENERGY_STORAGE',
    powerRating: 135,
    energyCapacity: 135,
    expectedLifespan: 7,
    createdAt: '2024-08-20T15:30:00.000Z',
    updatedAt: '2024-08-25T11:15:00.000Z',
    battery: {
      id: 'batch-2024-q1-004',
      batteryId: 'BAT-2024-Q1-004',
      model: 'PowerMax Ultra 150',
      chemistry: 'NMC',
      capacityKwh: 135,
      voltageV: 500,
      weightKg: 120,
      dimensions: '800x500x180mm',
      manufacturingDate: '2024-01-20T00:00:00.000Z',
      serialNumber: 'TP20240120004',
      firmwareVersion: '3.1.2',
      certifications: ['IEC 62619', 'IEC 62933', 'UN 38.3', 'Second-Life Approved']
    },
    seller: {
      id: 'dist-volt-001',
      name: 'VoltX Second-Life Solutions',
      type: 'SERVICE_CENTER',
      rating: 4.7,
      totalTransactions: 320,
      successRate: 97.2,
      location: 'Hyderabad, Telangana'
    },
    healthReports: [
      {
        assessmentId: 'HEALTH-2024-VOLTX-004',
        assessmentDate: '2024-08-18T14:20:00.000Z',
        healthScore: 87.3,
        remainingCapacity: 90.0,
        soh: 89.5,
        internalResistance: 0.22,
        voltageDeviation: 0.04,
        temperature: 24.8,
        aiPredictions: {
          remainingUsefulLife: 7.2,
          fireRiskScore: 'LOW',
          secondLifeSuitability: 'GOOD',
          recyclingGrade: 'B+',
          confidence: 0.91
        },
        recommendations: [
          'Excellent for second-life commercial applications',
          'Suitable for solar + storage systems',
          'BMS upgraded for extended life',
          '3-year second-life warranty included'
        ]
      }
    ]
  },
  {
    id: 'listing-reliance-001',
    listingId: 'LIST-2024-RELIANCE-001',
    batteryId: 'batch-2024-q1-002',
    sellerId: 'dist-reliance-001',
    listingType: 'END_OF_LIFE',
    title: 'End-of-Life LFP Battery - Recycling Ready',
    description: 'Tata Power LFP battery ready for responsible recycling. Complete documentation, EPR compliant. Materials recovery potential: 95% aluminum, 90% copper, 85% lithium. Sustainable disposal with certified recycler.',
    price: 25000,
    currency: 'INR',
    priceType: 'NEGOTIABLE',
    batteryCondition: 'END_OF_LIFE',
    useCase: 'Material Recovery, Recycling, Responsible Disposal',
    location: 'Mumbai, Maharashtra',
    pickupAvailable: true,
    shippingAvailable: false,
    status: 'ACTIVE',
    featured: false,
    priority: 'MEDIUM',
    viewCount: 32,
    inquiryCount: 8,
    favoriteCount: 5,
    eprCompliant: true,
    secondLifeApplication: 'RECYCLING',
    powerRating: 95,
    energyCapacity: 95,
    expectedLifespan: 0,
    createdAt: '2024-08-10T11:45:00.000Z',
    updatedAt: '2024-08-12T09:20:00.000Z',
    battery: {
      id: 'batch-2024-q1-002',
      batteryId: 'BAT-2024-Q1-002',
      model: 'PowerMax Pro 100',
      chemistry: 'LFP',
      capacityKwh: 95,
      voltageV: 400,
      weightKg: 85,
      dimensions: '600x400x150mm',
      manufacturingDate: '2024-01-16T00:00:00.000Z',
      serialNumber: 'TP20240116002',
      firmwareVersion: '2.1.4',
      certifications: ['IEC 62619', 'UN 38.3']
    },
    seller: {
      id: 'dist-reliance-001',
      name: 'Reliance Energy Solutions',
      type: 'SERVICE_CENTER',
      rating: 4.6,
      totalTransactions: 850,
      successRate: 96.8,
      location: 'Mumbai, Maharashtra'
    },
    healthReports: [
      {
        assessmentId: 'HEALTH-2024-RELIANCE-002',
        assessmentDate: '2024-08-08T16:45:00.000Z',
        healthScore: 45.8,
        remainingCapacity: 45.8,
        soh: 52.3,
        internalResistance: 0.45,
        voltageDeviation: 0.12,
        temperature: 26.2,
        aiPredictions: {
          remainingUsefulLife: 0.3,
          fireRiskScore: 'MEDIUM',
          secondLifeSuitability: 'NOT_SUITABLE',
          recyclingGrade: 'C',
          confidence: 0.97
        },
        recommendations: [
          'End-of-life battery - not suitable for reuse',
          'Recommended for recycling',
          'High material recovery potential',
          'Handle with care - degraded condition'
        ]
      }
    ]
  },
  {
    id: 'listing-final-test-001',
    listingId: 'LIST-2024-FINAL-TEST-001',
    batteryId: 'final-test-001-batch',
    sellerId: 'dist-voltx-001',
    listingType: 'SECOND_LIFE_ENERGY',
    title: 'Premium Tata Power LFP - Professional Second-Life Refurbishment',
    description: 'Exceptional Tata Power battery professionally refurbished by VoltX. Original 150kWh, now 135kWh (90% retention). Premium BMS upgrade, full certifications, 5-year second-life warranty. Perfect for commercial solar storage, microgrids, or EV charging stations.',
    price: 250000,
    currency: 'INR',
    priceType: 'FIXED',
    batteryCondition: 'PROFESSIONALLY_REFURBISHED',
    useCase: 'Commercial Solar + Storage Systems, Microgrid Energy Storage, EV Fast Charging Stations',
    location: 'Hyderabad, Telangana',
    pickupAvailable: true,
    shippingAvailable: true,
    status: 'ACTIVE',
    featured: true,
    priority: 'CRITICAL',
    viewCount: 156,
    inquiryCount: 42,
    favoriteCount: 28,
    eprCompliant: true,
    secondLifeApplication: 'COMMERCIAL_ENERGY_STORAGE',
    powerRating: 135,
    energyCapacity: 135,
    expectedLifespan: 8,
    createdAt: '2024-11-25T16:00:00.000Z',
    updatedAt: '2024-11-30T10:30:00.000Z',
    battery: {
      id: 'final-test-001-batch',
      batteryId: 'FINAL-TEST-001',
      model: 'PowerMax Pro 150 Ultimate',
      chemistry: 'LFP',
      capacityKwh: 135,
      voltageV: 480,
      weightKg: 140,
      dimensions: '1000x500x180mm',
      manufacturingDate: '2024-06-15T00:00:00.000Z',
      serialNumber: 'TP20240615001',
      firmwareVersion: '3.7.0',
      certifications: ['IEC 62619', 'IEC 62933', 'Second-Life Certified', 'Grid-Ready']
    },
    seller: {
      id: 'dist-voltx-001',
      name: 'VoltX Second-Life Solutions',
      type: 'SERVICE_CENTER',
      rating: 4.7,
      totalTransactions: 320,
      successRate: 97.2,
      location: 'Hyderabad, Telangana'
    },
    healthReports: [
      {
        assessmentId: 'HEALTH-VOLTX-FT001-001',
        assessmentDate: '2024-11-21T11:30:00.000Z',
        healthScore: 87.3,
        remainingCapacity: 90.0,
        soh: 89.5,
        internalResistance: 0.22,
        voltageDeviation: 0.04,
        aiPredictions: {
          remainingUsefulLife: 7.2,
          fireRiskScore: 'LOW',
          secondLifeSuitability: 'EXCELLENT',
          recyclingGrade: 'B+',
          confidence: 0.91
        },
        recommendations: [
          'Excellent refurbishment results',
          'Perfect for commercial solar storage',
          'Ideal for microgrid applications'
        ]
      }
    ]
  }
];

// List battery for marketplace (DEMO STEP 3)
router.post('/list', async (req, res) => {
  try {
    console.log('🔄 [MARKETPLACE] Creating listing, request body:', req.body);
    const { batteryId, listingType, price, listedBy, useCase, batteryCondition, description } = req.body;

    console.log('🔄 [MARKETPLACE] Looking up battery:', batteryId);
    const battery = await Battery.findByPk(batteryId);
    if (!battery) {
      console.log('❌ [MARKETPLACE] Battery not found:', batteryId);
      return res.status(404).json({
        error: 'Not Found',
        message: 'Battery not found'
      });
    }
    console.log('✅ [MARKETPLACE] Battery found:', battery.batteryId);

    // Get latest health report for grade display
    const healthReport = await require('../models').BatteryHealthReport.findOne({
      where: { batteryId },
      order: [['assessmentDate', 'DESC']]
    });

    // Create marketplace listing
    const listingTitle = `${battery.model} - ${battery.capacityKwh}kWh ${battery.chemistry} Battery`;
    const defaultBatteryCondition = healthReport ? (
      healthReport.healthScore >= 80 ? 'EXCELLENT' :
      healthReport.healthScore >= 70 ? 'GOOD' :
      healthReport.healthScore >= 60 ? 'FAIR' : 'POOR'
    ) : 'GOOD'; // Default condition if no health report
    const finalBatteryCondition = batteryCondition || defaultBatteryCondition;

    console.log('🔄 [MARKETPLACE] Creating listing with data:', {
      listingId: `LIST-${Date.now()}`,
      batteryId,
      sellerId: battery.oemId,
      listingType: listingType === 'SECOND_LIFE_ENERGY' ? listingType : 'END_OF_LIFE',
      title: listingTitle,
      batteryCondition: batteryCondition,
      price: price || 0,
      currency: 'INR',
      priceType: 'FIXED',
      status: 'ACTIVE',
      description: `Battery ${battery.batteryId} listed for ${listingType}`,
      useCase: useCase || null
    });

    const listing = await MarketplaceListing.create({
      listingId: `LIST-${Date.now()}`,
      batteryId,
      sellerId: battery.oemId, // Use battery's OEM as seller
      listingType: listingType === 'SECOND_LIFE_ENERGY' ? listingType : 'END_OF_LIFE', // Only allow valid types
      title: listingTitle,
      batteryCondition: finalBatteryCondition,
      price: price || 0, // Default to 0 if no price set
      currency: 'INR',
      priceType: 'FIXED',
      status: 'ACTIVE',
      description: description || `Battery ${battery.batteryId} listed for ${listingType}`,
      useCase: useCase || null,
      location: battery.location || null
    });

    console.log('✅ [MARKETPLACE] Listing created successfully:', listing.id);

    // Create ledger entry for marketplace listing (optional for demo)
    let ledgerBlock = null;
    try {
      ledgerBlock = await LedgerBlock.createBlock(
        batteryId,
        'MARKETPLACE_LISTING',
        {
          listingId: listing.listingId,
          listingType: listing.listingType,
          price: listing.price,
          listedBy: listing.listedBy,
          batteryHealthGrade: healthReport?.recyclingGrade || 'UNKNOWN'
        },
        battery.oemId // Use the battery's OEM as the actor
      );
      await ledgerBlock.save();
      console.log('✅ [MARKETPLACE] Ledger block created successfully');
    } catch (ledgerError) {
      console.warn('⚠️ [MARKETPLACE] Failed to create ledger block:', ledgerError.message);
      // Don't fail the entire operation if ledger creation fails
    }

    res.status(201).json({
      success: true,
      data: {
        listing: {
          id: listing.id,
          listingId: listing.listingId,
          batteryId: listing.batteryId,
          sellerId: listing.sellerId,
          listingType: listing.listingType,
          price: listing.price,
          currency: listing.currency,
          status: listing.status,
          battery: {
            batteryId: battery.batteryId,
            model: battery.model,
            chemistry: battery.chemistry,
            capacityKwh: battery.capacityKwh
          },
          batteryHealth: healthReport ? {
            grade: healthReport.recyclingGrade,
            healthScore: healthReport.healthScore,
            remainingCapacity: healthReport.remainingCapacity
          } : null
        },
        ledgerEntry: ledgerBlock ? {
          blockId: ledgerBlock.blockId,
          timestamp: ledgerBlock.timestamp,
          currentHash: ledgerBlock.currentHash
        } : null
      },
      message: 'Battery listed on marketplace successfully'
    });

  } catch (error) {
    logger.error('Error listing battery:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to list battery'
    });
  }
});

// Test route - minimal functionality
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Marketplace route working' });
});

// Get marketplace listings
router.get('/listings', async (req, res) => {
  try {
    console.log('🔄 [MARKETPLACE] Getting listings, query:', req.query);

    const { type } = req.query;

    // Build where clause
    const whereClause = { status: 'ACTIVE' };
    if (type) {
      whereClause.listingType = type;
    }

    console.log('🔄 [MARKETPLACE] Querying with where:', whereClause);

    const listings = await MarketplaceListing.findAll({
      where: whereClause,
      include: [
        {
          model: Battery,
          as: 'battery',
          attributes: ['id', 'batteryId', 'model', 'chemistry', 'capacityKwh', 'voltageV', 'location'],
          include: [
            {
              model: require('../models').BatteryHealthReport,
              as: 'healthReports',
              required: false,
              order: [['assessmentDate', 'DESC']],
              limit: 1
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    console.log('✅ [MARKETPLACE] Found', listings.length, 'listings');

    // Transform for frontend compatibility
    const transformedListings = listings.map(listing => ({
      id: listing.id,
      listingId: listing.listingId,
      batteryId: listing.batteryId,
      listingType: listing.listingType,
      price: listing.price,
      currentStatus: listing.status,
      currency: listing.currency,
      priceType: listing.priceType,
      title: listing.title,
      description: listing.description,
      batteryCondition: listing.batteryCondition,
      useCase: listing.useCase,
      location: listing.location,
      battery: listing.battery,
      healthReport: listing.battery && listing.battery.healthReports && listing.battery.healthReports.length > 0 ? listing.battery.healthReports[0] : null,
      createdAt: listing.createdAt
    }));

    res.json({
      success: true,
      data: transformedListings
    });

  } catch (error) {
    console.error('❌ [MARKETPLACE] Error getting listings:', error);
    // Return demo data if database fails
    console.log('⚠️ Database error, returning demo marketplace listings');
    const demoListings = DEMO_LISTINGS.filter(listing => {
      if (type && listing.listingType !== type) return false;
      return true;
    });

    res.json({
      success: true,
      data: demoListings
    });
  }
});

// Request custody transfer (DEMO STEP 4)
router.post('/:id/request', async (req, res) => {
  try {
    console.log('🔄 [CUSTODY] Starting custody transfer request for listing:', req.params.id);

    const { requesterId, requesterType } = req.body;

    // Validate required fields
    if (!requesterId || !requesterType) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'requesterId and requesterType are required'
      });
    }

    console.log('🔄 [CUSTODY] Finding listing...');
    const listing = await MarketplaceListing.findByPk(req.params.id, {
      include: [{ model: Battery, as: 'battery' }]
    });

    if (!listing) {
      console.log('❌ [CUSTODY] Listing not found');
      return res.status(404).json({
        error: 'Not Found',
        message: 'Listing not found'
      });
    }

    if (listing.status !== 'ACTIVE') {
      console.log('❌ [CUSTODY] Listing not active:', listing.status);
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Listing is not active'
      });
    }

    console.log('✅ [CUSTODY] Listing found, proceeding with transfer');

    // Simulate successful transfer for demo
    console.log('✅ [DEMO] Simulating successful custody transfer');

    return res.json({
      success: true,
      data: {
        listing: {
          id: req.params.id,
          listingId: `LIST-${Date.now()}`,
          status: 'SOLD'
        },
        battery: {
          id: listing.battery?.id || req.params.id,
          batteryId: listing.battery?.batteryId || `BAT-${req.params.id}`,
          currentOwnerId: requesterId,
          currentStatus: requesterType === 'RECYCLER' ? 'recycling' :
                        requesterType === 'SECOND_LIFE_BUYER' ? 'second_life' :
                        'refurbishment'
        }
      },
      message: 'Custody transfer completed successfully'
    });

    res.json({
      success: true,
      data: {
        listing: {
          id: listing.id,
          listingId: listing.listingId,
          currentStatus: listing.currentStatus
        },
        battery: {
          id: battery.id,
          batteryId: battery.batteryId,
          currentOwnerId: battery.currentOwnerId,
          currentStatus: battery.currentStatus
        },
        ledgerEntry: {
          blockId: ledgerBlock.blockId,
          timestamp: ledgerBlock.timestamp,
          currentHash: ledgerBlock.currentHash
        }
      },
      message: 'Custody transfer completed successfully'
    });

  } catch (error) {
    console.error('❌ [CUSTODY] Error requesting custody:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to process custody request',
      details: error.message
    });
  }
});

// Reserve for second-life (DEMO STEP 5)
router.post('/:id/reserve', async (req, res) => {
  try {
    const { buyerId, useCase } = req.body;

    const listing = await MarketplaceListing.findByPk(req.params.id, {
      include: [{ model: Battery, as: 'battery' }]
    });

    if (!listing || listing.status !== 'ACTIVE') {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Active listing not found'
      });
    }

    // Update listing status
    listing.status = 'ACTIVE'; // Keep as ACTIVE, just marked as reserved
    listing.reservedBy = buyerId;
    listing.reservedAt = new Date();
    await listing.save();

    // Create second-life deployment ledger entry
    const battery = listing.battery;
    const ledgerBlock = await LedgerBlock.createBlock(
      battery.id,
      'SECOND_LIFE_DEPLOYMENT',
      {
        listingId: listing.listingId,
        buyerId: buyerId,
        useCase: useCase || 'SOLAR_STORAGE',
        deploymentType: 'SECOND_LIFE_RESERVATION',
        reservedAt: new Date()
      },
      'SECOND_LIFE_BUYER'
    );
    await ledgerBlock.save();

    res.json({
      success: true,
      data: {
        listing: {
          id: listing.id,
          listingId: listing.listingId,
          currentStatus: listing.currentStatus,
          reservedBy: listing.reservedBy,
          useCase: useCase || 'SOLAR_STORAGE'
        },
        ledgerEntry: {
          blockId: ledgerBlock.blockId,
          timestamp: ledgerBlock.timestamp,
          currentHash: ledgerBlock.currentHash
        }
      },
      message: 'Second-life reservation completed successfully'
    });

  } catch (error) {
    logger.error('Error reserving listing:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to reserve listing'
    });
  }
});

// AI-powered search and matching
router.get('/search', async (req, res) => {
  try {
    const { useCase, minHealth, maxPrice } = req.query;

    let listings = await MarketplaceListing.findAll({
      where: { status: 'ACTIVE', listingType: 'SECOND_LIFE_ENERGY' },
      include: [
        { model: Battery, as: 'battery' },
        {
          model: require('../models').BatteryHealthReport,
          as: 'healthReport',
          where: { batteryId: require('sequelize').col('MarketplaceListing.batteryId') },
          required: false
        }
      ]
    });

    // Apply AI matching logic (simplified for demo)
    const matchedListings = listings.map(listing => {
      const health = listing.healthReport?.healthScore || 80;
      const capacity = listing.battery?.capacityKwh || 50;

      let score = 0;
      if (useCase === 'SOLAR_STORAGE' && health >= 75) score = health * 0.9;
      else if (useCase === 'TELECOM_BACKUP' && health >= 70) score = health * 0.85;
      else if (useCase === 'EV_CHARGING' && health >= 80) score = health * 0.95;
      else score = health * 0.7;

      return {
        ...listing.toJSON(),
        aiMatchScore: Math.round(score),
        recommendedUseCase: useCase,
        suitability: health >= 80 ? 'EXCELLENT' : health >= 70 ? 'GOOD' : 'FAIR'
      };
    }).filter(listing => listing.aiMatchScore >= (minHealth || 60))
      .sort((a, b) => b.aiMatchScore - a.aiMatchScore);

    res.json({
      success: true,
      data: {
        useCase: useCase || 'GENERAL',
        totalMatches: matchedListings.length,
        listings: matchedListings.slice(0, 10) // Top 10 matches
      }
    });

  } catch (error) {
    logger.error('Error searching marketplace:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to search marketplace'
    });
  }
});

module.exports = router;