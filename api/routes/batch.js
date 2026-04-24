const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');

// In-memory storage for batches (replace with persistent DB for production)
const batches = [];

/**
 * @route   POST /api/batches
 * @desc    Create a new product batch
 * @access  Admin
 */
router.post('/', async (req, res) => {
  try {
    const {
      id,
      name,
      productName,
      collectionIds = [],
      manufactureDate,
      expiryDate,
      packagingDetails,
      certifications = [],
      notes
    } = req.body;

    if (!id || !productName || collectionIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Batch id, productName and at least one collectionId are required'
      });
    }

    if (batches.find(batch => batch.id === id)) {
      return res.status(409).json({
        success: false,
        message: 'Batch with this id already exists'
      });
    }

    // Validate collections exist
    const linkedCollections = [];
    for (const collectionId of collectionIds) {
      try {
        const collection = await fabricService.getCollectionEvent(collectionId);
        if (collection) {
          linkedCollections.push({
            id: collection.id,
            species: collection.species,
            quantity: collection.quantity,
            unit: collection.unit,
            collectorId: collection.collectorId,
            latitude: collection.latitude,
            longitude: collection.longitude
          });
        }
      } catch (error) {
        logger.warn(`Collection ${collectionId} could not be validated: ${error.message}`);
      }
    }

    if (linkedCollections.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No valid collections found for this batch'
      });
    }

    const batch = {
      id,
      name: name || productName,
      productName,
      collectionIds,
      manufactureDate: manufactureDate || new Date().toISOString(),
      expiryDate,
      packagingDetails: packagingDetails || {
        lotNumber: `LOT-${Date.now()}`,
        packagingType: 'Sealed Pouch',
        packagingFacility: 'Default Facility'
      },
      certifications,
      notes,
      linkedCollections,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    batches.push(batch);

    logger.info(`Batch created: ${batch.id} (${linkedCollections.length} collections linked)`);

    res.json({
      success: true,
      data: batch,
      message: 'Batch created successfully'
    });
  } catch (error) {
    logger.error('Error creating batch:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create batch',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/batches
 * @desc    Get all batches
 * @access  Public
 */
router.get('/', (req, res) => {
  const { status } = req.query;
  let filtered = batches;

  if (status) {
    filtered = filtered.filter(batch => batch.status === status.toUpperCase());
  }

  res.json({
    success: true,
    data: filtered,
    count: filtered.length
  });
});

/**
 * @route   GET /api/batches/:id
 * @desc    Get batch details
 * @access  Public
 */
router.get('/:id', (req, res) => {
  const batch = batches.find(b => b.id === req.params.id);

  if (!batch) {
    return res.status(404).json({
      success: false,
      message: 'Batch not found'
    });
  }

  res.json({
    success: true,
    data: batch
  });
});

/**
 * @route   PUT /api/batches/:id/status
 * @desc    Update batch status
 * @access  Admin
 */
router.put('/:id/status', (req, res) => {
  const batch = batches.find(b => b.id === req.params.id);

  if (!batch) {
    return res.status(404).json({
      success: false,
      message: 'Batch not found'
    });
  }

  const { status } = req.body;

  if (!status) {
    return res.status(400).json({
      success: false,
      message: 'Status is required'
    });
  }

  batch.status = status.toUpperCase();
  batch.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    data: batch,
    message: 'Batch status updated'
  });
});

module.exports = router;





