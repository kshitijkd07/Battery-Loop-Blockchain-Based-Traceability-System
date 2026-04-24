const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');

// In-memory storage for recall notices (in production, use database)
const recalls = [];

/**
 * @route   POST /api/recalls
 * @desc    Initiate a product recall
 * @access  Admin
 */
router.post('/', async (req, res) => {
  try {
    const {
      batchIds,
      reason,
      severity,
      description,
      actionRequired,
      contactInfo
    } = req.body;

    if (!batchIds || !Array.isArray(batchIds) || batchIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Batch IDs array is required'
      });
    }

    // Verify batches exist
    const affectedCollections = [];
    for (const batchId of batchIds) {
      const collection = await fabricService.getCollectionEvent(batchId);
      if (collection) {
        affectedCollections.push(collection);
      }
    }

    if (affectedCollections.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No valid batches found'
      });
    }

    // Create recall notice
    const recall = {
      id: `RECALL_${Date.now()}`,
      batchIds,
      reason: reason || 'Quality concerns',
      severity: severity || 'MEDIUM', // LOW, MEDIUM, HIGH, CRITICAL
      description,
      actionRequired: actionRequired || 'Return product to point of purchase',
      contactInfo: contactInfo || 'support@ayurchain.com',
      status: 'ACTIVE',
      affectedProducts: affectedCollections.length,
      affectedCollections: affectedCollections.map(c => ({
        id: c.id,
        species: c.species,
        quantity: c.quantity,
        unit: c.unit,
        collectorId: c.collectorId
      })),
      initiatedAt: new Date().toISOString(),
      initiatedBy: req.body.initiatedBy || 'ADMIN',
      notificationsSent: 0,
      transactionId: `tx_recall_${Date.now()}`
    };

    // Store recall
    recalls.push(recall);

    // Update collection statuses
    for (const batchId of batchIds) {
      try {
        await fabricService.updateCollectionEventStatus(batchId, 'RECALLED');
      } catch (error) {
        logger.warn(`Failed to update status for ${batchId}:`, error.message);
      }
    }

    logger.info(`Recall initiated: ${recall.id} affecting ${affectedCollections.length} batches`);

    res.json({
      success: true,
      data: recall,
      message: `Recall initiated for ${affectedCollections.length} batch(es)`
    });

  } catch (error) {
    logger.error('Error initiating recall:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate recall',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/recalls
 * @desc    Get all recalls
 * @access  Public
 */
router.get('/', (req, res) => {
  try {
    const { status, severity } = req.query;

    let filteredRecalls = recalls;

    if (status) {
      filteredRecalls = filteredRecalls.filter(r => r.status === status.toUpperCase());
    }

    if (severity) {
      filteredRecalls = filteredRecalls.filter(r => r.severity === severity.toUpperCase());
    }

    res.json({
      success: true,
      data: filteredRecalls,
      count: filteredRecalls.length,
      activeRecalls: recalls.filter(r => r.status === 'ACTIVE').length
    });

  } catch (error) {
    logger.error('Error getting recalls:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recalls',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/recalls/:id
 * @desc    Get single recall
 * @access  Public
 */
router.get('/:id', (req, res) => {
  try {
    const recall = recalls.find(r => r.id === req.params.id);

    if (!recall) {
      return res.status(404).json({
        success: false,
        message: 'Recall not found'
      });
    }

    res.json({
      success: true,
      data: recall
    });

  } catch (error) {
    logger.error('Error getting recall:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recall',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/recalls/batch/:batchId
 * @desc    Check if a batch is recalled
 * @access  Public
 */
router.get('/batch/:batchId', (req, res) => {
  try {
    const { batchId } = req.params;

    const affectedRecalls = recalls.filter(r => 
      r.batchIds.includes(batchId) && r.status === 'ACTIVE'
    );

    if (affectedRecalls.length > 0) {
      res.json({
        success: true,
        recalled: true,
        data: affectedRecalls,
        message: 'This batch has been recalled'
      });
    } else {
      res.json({
        success: true,
        recalled: false,
        message: 'This batch is not recalled'
      });
    }

  } catch (error) {
    logger.error('Error checking recall status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check recall status',
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/recalls/:id/resolve
 * @desc    Resolve a recall
 * @access  Admin
 */
router.put('/:id/resolve', async (req, res) => {
  try {
    const recall = recalls.find(r => r.id === req.params.id);

    if (!recall) {
      return res.status(404).json({
        success: false,
        message: 'Recall not found'
      });
    }

    recall.status = 'RESOLVED';
    recall.resolvedAt = new Date().toISOString();
    recall.resolvedBy = req.body.resolvedBy || 'ADMIN';
    recall.resolutionNotes = req.body.notes;

    // Update collection statuses
    for (const batchId of recall.batchIds) {
      try {
        await fabricService.updateCollectionEventStatus(batchId, 'RECALLED_RESOLVED');
      } catch (error) {
        logger.warn(`Failed to update status for ${batchId}:`, error.message);
      }
    }

    logger.info(`Recall resolved: ${recall.id}`);

    res.json({
      success: true,
      data: recall,
      message: 'Recall resolved successfully'
    });

  } catch (error) {
    logger.error('Error resolving recall:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve recall',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/recalls/:id/notify
 * @desc    Send notifications for a recall
 * @access  Admin
 */
router.post('/:id/notify', (req, res) => {
  try {
    const recall = recalls.find(r => r.id === req.params.id);

    if (!recall) {
      return res.status(404).json({
        success: false,
        message: 'Recall not found'
      });
    }

    // In production, integrate with email/SMS service
    recall.notificationsSent += recall.affectedProducts;
    recall.lastNotificationAt = new Date().toISOString();

    logger.info(`Notifications sent for recall: ${recall.id}`);

    res.json({
      success: true,
      data: recall,
      message: `Notifications sent to ${recall.affectedProducts} affected parties`
    });

  } catch (error) {
    logger.error('Error sending notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send notifications',
      error: error.message
    });
  }
});

module.exports = router;





