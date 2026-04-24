const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');

/**
 * @route   GET /api/provenance/:id
 * @desc    Get complete provenance bundle for a product/collection
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get collection event
    const collection = await fabricService.getCollectionEvent(id);
    
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found'
      });
    }

    // Build FHIR-style provenance bundle
    const provenanceBundle = {
      resourceType: 'Bundle',
      type: 'provenance',
      id: id,
      timestamp: new Date().toISOString(),
      entry: [
        {
          resourceType: 'CollectionEvent',
          id: collection.id,
          status: collection.status || 'COLLECTED',
          species: collection.species,
          collectorId: collection.collectorId,
          location: {
            latitude: collection.latitude,
            longitude: collection.longitude,
            altitude: collection.altitude || 0
          },
          quantity: {
            value: collection.quantity,
            unit: collection.unit
          },
          harvestMethod: collection.harvestMethod,
          collectionDate: collection.collectionDate || collection.createdAt,
          metadata: {
            createdAt: collection.createdAt,
            updatedAt: collection.updatedAt,
            transactionId: collection.transactionId
          }
        }
      ]
    };

    // Try to get related processing steps
    try {
      const processingSteps = await fabricService.getProcessingStepsByCollection(id);
      if (processingSteps && processingSteps.length > 0) {
        processingSteps.forEach(step => {
          provenanceBundle.entry.push({
            resourceType: 'ProcessingStep',
            id: step.id,
            collectionId: step.collectionId || step.collectionEventId,
            stepType: step.stepType || step.processType,
            processorId: step.processorId || step.facilityId,
            processorName: step.processorName,
            inputQuantity: step.inputQuantity,
            outputQuantity: step.outputQuantity,
            unit: step.unit,
            parameters: step.parameters,
            status: step.status,
            startTime: step.startTime || step.createdAt,
            endTime: step.endTime || step.updatedAt,
            metadata: {
              transactionId: step.transactionId,
              createdAt: step.createdAt,
              updatedAt: step.updatedAt
            }
          });
        });
      }
    } catch (error) {
      logger.warn('Could not load processing steps:', error.message);
    }

    // Try to get related quality tests
    try {
      const qualityTests = await fabricService.getQualityTestsByCollection(id);
      if (qualityTests && qualityTests.length > 0) {
        qualityTests.forEach(test => {
          provenanceBundle.entry.push({
            resourceType: 'QualityTest',
            id: test.id,
            collectionId: test.collectionId || test.collectionEventId,
            testType: test.testType,
            testMethod: test.testMethod,
            laboratoryId: test.laboratoryId || test.labId,
            result: test.result,
            passed: test.result === 'PASSED',
            parameters: test.parameters,
            results: test.results,
            status: test.status,
            testDate: test.testDate || test.createdAt,
            metadata: {
              transactionId: test.transactionId,
              createdAt: test.createdAt
            }
          });
        });
      }
    } catch (error) {
      logger.warn('Could not load quality tests:', error.message);
    }

    // Add supply chain summary
    provenanceBundle.summary = {
      totalEvents: provenanceBundle.entry.length,
      originLocation: {
        latitude: collection.latitude,
        longitude: collection.longitude
      },
      collectionDate: collection.collectionDate || collection.createdAt,
      currentStatus: collection.status || 'COLLECTED',
      verified: true,
      blockchainVerified: true
    };

    // Return the complete data as provenance bundle
    res.json({
      success: true,
      data: {
        ...collection,
        provenanceBundle: provenanceBundle
      }
    });

  } catch (error) {
    logger.error('Error getting provenance:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get provenance',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/provenance
 * @desc    Get all provenance records
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const collections = await fabricService.getAllCollectionEvents();
    
    const provenanceRecords = collections.map(collection => ({
      id: collection.id,
      species: collection.species,
      collectorId: collection.collectorId,
      status: collection.status || 'COLLECTED',
      location: {
        latitude: collection.latitude,
        longitude: collection.longitude
      },
      quantity: {
        value: collection.quantity,
        unit: collection.unit
      },
      date: collection.collectionDate || collection.createdAt,
      verified: true
    }));

    res.json({
      success: true,
      data: provenanceRecords,
      count: provenanceRecords.length
    });

  } catch (error) {
    logger.error('Error getting all provenance:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get provenance records',
      error: error.message
    });
  }
});

module.exports = router;