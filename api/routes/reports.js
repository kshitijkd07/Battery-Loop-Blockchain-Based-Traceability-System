const express = require('express');
const router = express.Router();
const { Battery, BatteryHealthReport, ComplianceReport, MarketplaceListing } = require('../models');
const logger = require('../utils/logger');

/**
 * @route   GET /api/reports/batteries
 * @desc    Generate batteries report with filters
 * @access  Admin
 */
router.get('/batteries', async (req, res) => {
  try {
    const { startDate, endDate, status, oem, chemistry, format = 'json' } = req.query;

    const whereClause = {};
    if (status) whereClause.current_status = status;
    if (oem) whereClause.oem_id = oem;
    if (chemistry) whereClause.chemistry = chemistry;
    if (startDate) whereClause.created_at = { [Battery.sequelize.Op.gte]: new Date(startDate) };
    if (endDate) whereClause.created_at = { ...whereClause.created_at, [Battery.sequelize.Op.lte]: new Date(endDate) };

    const batteries = await Battery.findAll({
      where: whereClause,
      include: [{
        model: Battery,
        as: 'oem',
        attributes: ['id', 'name']
      }],
      order: [['created_at', 'DESC']]
    });
    
    if (species) {
      filteredData = filteredData.filter(c => 
        c.species.toLowerCase().includes(species.toLowerCase())
      );
    }
    
    if (collector) {
      filteredData = filteredData.filter(c => 
        c.collectorId.toLowerCase().includes(collector.toLowerCase())
      );
    }

    // Generate report data
    const report = {
      title: 'Collections Report',
      generatedAt: new Date().toISOString(),
      filters: { startDate, endDate, species, collector },
      summary: {
        totalCollections: filteredData.length,
        uniqueSpecies: [...new Set(filteredData.map(c => c.species))].length,
        uniqueCollectors: [...new Set(filteredData.map(c => c.collectorId))].length,
        totalQuantity: filteredData.reduce((sum, c) => sum + (c.quantity || 0), 0),
        averageQuantity: filteredData.length > 0 ? 
          (filteredData.reduce((sum, c) => sum + (c.quantity || 0), 0) / filteredData.length).toFixed(2) : 0
      },
      data: filteredData
    };

    if (format === 'csv') {
      const csv = generateCSV(filteredData);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=collections-report.csv');
      return res.send(csv);
    }

    res.json({
      success: true,
      report
    });

  } catch (error) {
    logger.error('Error generating collections report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/reports/sustainability
 * @desc    Generate sustainability metrics report
 * @access  Admin
 */
router.get('/sustainability', async (req, res) => {
  try {
    const collections = await fabricService.getAllCollectionEvents();
    
    // Calculate sustainability metrics
    const harvestMethods = {};
    const speciesCount = {};
    const monthlyCollections = {};
    const locationData = [];

    collections.forEach(collection => {
      // Harvest methods
      const method = collection.harvestMethod || 'unknown';
      harvestMethods[method] = (harvestMethods[method] || 0) + 1;
      
      // Species count
      speciesCount[collection.species] = (speciesCount[collection.species] || 0) + 1;
      
      // Monthly collections
      const month = new Date(collection.createdAt).toISOString().slice(0, 7);
      monthlyCollections[month] = (monthlyCollections[month] || 0) + 1;
      
      // Location data for geo analysis
      if (collection.latitude && collection.longitude) {
        locationData.push({
          species: collection.species,
          lat: collection.latitude,
          lng: collection.longitude,
          quantity: collection.quantity
        });
      }
    });

    const report = {
      title: 'Sustainability Metrics Report',
      generatedAt: new Date().toISOString(),
      metrics: {
        totalCollections: collections.length,
        harvestMethodBreakdown: harvestMethods,
        speciesDistribution: speciesCount,
        monthlyTrends: monthlyCollections,
        geoDistribution: locationData,
        sustainabilityScore: calculateSustainabilityScore(harvestMethods, collections.length),
        compliance: {
          organicPercentage: ((harvestMethods.organic || 0) / collections.length * 100).toFixed(1),
          cultivatedPercentage: ((harvestMethods.cultivated || 0) / collections.length * 100).toFixed(1),
          wildPercentage: ((harvestMethods.wild || 0) / collections.length * 100).toFixed(1)
        }
      }
    };

    res.json({
      success: true,
      report
    });

  } catch (error) {
    logger.error('Error generating sustainability report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate sustainability report',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/reports/quality
 * @desc    Generate quality testing report
 * @access  Admin
 */
router.get('/quality', async (req, res) => {
  try {
    const qualityTests = await fabricService.getAllQualityTests();
    
    const testTypes = {};
    const passRates = {};
    const labPerformance = {};

    qualityTests.forEach(test => {
      // Test types
      const type = test.testType || 'unknown';
      testTypes[type] = (testTypes[type] || 0) + 1;
      
      // Pass rates by type
      if (!passRates[type]) {
        passRates[type] = { passed: 0, failed: 0, total: 0 };
      }
      passRates[type].total++;
      if (test.result === 'PASSED') {
        passRates[type].passed++;
      } else if (test.result === 'FAILED') {
        passRates[type].failed++;
      }
      
      // Lab performance
      const lab = test.laboratoryId || test.labId || 'unknown';
      if (!labPerformance[lab]) {
        labPerformance[lab] = { tests: 0, passed: 0 };
      }
      labPerformance[lab].tests++;
      if (test.result === 'PASSED') {
        labPerformance[lab].passed++;
      }
    });

    // Calculate pass rates
    Object.keys(passRates).forEach(type => {
      const data = passRates[type];
      data.passRate = data.total > 0 ? ((data.passed / data.total) * 100).toFixed(1) : 0;
    });

    Object.keys(labPerformance).forEach(lab => {
      const data = labPerformance[lab];
      data.passRate = data.tests > 0 ? ((data.passed / data.tests) * 100).toFixed(1) : 0;
    });

    const report = {
      title: 'Quality Testing Report',
      generatedAt: new Date().toISOString(),
      summary: {
        totalTests: qualityTests.length,
        overallPassRate: qualityTests.length > 0 ? 
          ((qualityTests.filter(t => t.result === 'PASSED').length / qualityTests.length) * 100).toFixed(1) : 0,
        testTypeBreakdown: testTypes,
        passRatesByType: passRates,
        laboratoryPerformance: labPerformance
      },
      data: qualityTests
    };

    res.json({
      success: true,
      report
    });

  } catch (error) {
    logger.error('Error generating quality report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate quality report',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/reports/compliance
 * @desc    Generate compliance report for regulatory bodies
 * @access  Admin
 */
router.get('/compliance', async (req, res) => {
  try {
    const [collections, processing, quality] = await Promise.all([
      fabricService.getAllCollectionEvents(),
      fabricService.getAllProcessingSteps(),
      fabricService.getAllQualityTests()
    ]);

    const report = {
      title: 'Regulatory Compliance Report',
      generatedAt: new Date().toISOString(),
      reportingPeriod: {
        from: req.query.startDate || 'All time',
        to: req.query.endDate || new Date().toISOString()
      },
      compliance: {
        traceability: {
          collectionsTracked: collections.length,
          processingStepsTracked: processing.length,
          qualityTestsConducted: quality.length,
          traceabilityScore: calculateTraceabilityScore(collections, processing, quality)
        },
        sustainability: {
          organicCollections: collections.filter(c => c.harvestMethod === 'organic').length,
          sustainableHarvestPercentage: ((collections.filter(c => 
            c.harvestMethod === 'organic' || c.harvestMethod === 'cultivated'
          ).length / collections.length) * 100).toFixed(1),
          wildHarvestPercentage: ((collections.filter(c => 
            c.harvestMethod === 'wild'
          ).length / collections.length) * 100).toFixed(1)
        },
        quality: {
          testingCompliance: ((quality.length / collections.length) * 100).toFixed(1),
          overallPassRate: quality.length > 0 ? 
            ((quality.filter(q => q.result === 'PASSED').length / quality.length) * 100).toFixed(1) : 0,
          criticalFailures: quality.filter(q => q.result === 'FAILED' && q.testType === 'pesticide').length
        }
      },
      recommendations: generateComplianceRecommendations(collections, processing, quality)
    };

    res.json({
      success: true,
      report
    });

  } catch (error) {
    logger.error('Error generating compliance report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate compliance report',
      error: error.message
    });
  }
});

// Helper functions
function generateCSV(data) {
  if (data.length === 0) return 'No data available';
  
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(item => 
    Object.values(item).map(value => 
      typeof value === 'string' ? `"${value}"` : value
    ).join(',')
  ).join('\n');
  
  return headers + '\n' + rows;
}

function calculateSustainabilityScore(harvestMethods, total) {
  if (total === 0) return 0;
  
  const organic = harvestMethods.organic || 0;
  const cultivated = harvestMethods.cultivated || 0;
  const wild = harvestMethods.wild || 0;
  
  // Score: organic=100, cultivated=80, wild=60
  const score = ((organic * 100) + (cultivated * 80) + (wild * 60)) / total;
  return Math.round(score);
}

function calculateTraceabilityScore(collections, processing, quality) {
  if (collections.length === 0) return 0;
  
  const processingCoverage = (processing.length / collections.length) * 100;
  const qualityCoverage = (quality.length / collections.length) * 100;
  
  // Average of processing and quality coverage
  return Math.round((processingCoverage + qualityCoverage) / 2);
}

function generateComplianceRecommendations(collections, processing, quality) {
  const recommendations = [];
  
  if (collections.length === 0) {
    recommendations.push('No collection data available. Begin tracking collection events.');
    return recommendations;
  }
  
  const qualityRatio = quality.length / collections.length;
  if (qualityRatio < 0.5) {
    recommendations.push('Increase quality testing frequency. Current testing covers only ' + 
      (qualityRatio * 100).toFixed(1) + '% of collections.');
  }
  
  const processingRatio = processing.length / collections.length;
  if (processingRatio < 0.3) {
    recommendations.push('Improve processing step documentation. Current coverage: ' + 
      (processingRatio * 100).toFixed(1) + '%.');
  }
  
  const wildHarvest = collections.filter(c => c.harvestMethod === 'wild').length;
  if (wildHarvest > collections.length * 0.3) {
    recommendations.push('Consider reducing wild harvest percentage (currently ' + 
      ((wildHarvest / collections.length) * 100).toFixed(1) + '%) to improve sustainability.');
  }
  
  const failedTests = quality.filter(q => q.result === 'FAILED').length;
  if (failedTests > quality.length * 0.1) {
    recommendations.push('Address quality issues. Current failure rate: ' + 
      ((failedTests / quality.length) * 100).toFixed(1) + '%.');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('All compliance metrics are within acceptable ranges.');
  }
  
  return recommendations;
}

module.exports = router;





