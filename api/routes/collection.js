const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');
const { CollectionEvent } = require('../models/fhir-models');
const Joi = require('joi');

// Validation schemas
const collectionEventSchema = Joi.object({
  id: Joi.string().required(),
  collectorId: Joi.string().required(),
  species: Joi.string().required(),
  commonName: Joi.string().optional(),
  scientificName: Joi.string().optional(),
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
  altitude: Joi.number().optional(),
  collectionDate: Joi.date().iso().optional(),
  quantity: Joi.number().positive().required(),
  unit: Joi.string().valid('kg', 'g', 'lb', 'oz').default('kg'),
  qualityGrade: Joi.string().valid('A', 'B', 'C', 'D').optional(),
  harvestMethod: Joi.string().valid('wild', 'cultivated', 'organic').optional(),
  environmentalData: Joi.object({
    temperature: Joi.number().optional(),
    humidity: Joi.number().min(0).max(100).optional(),
    soilType: Joi.string().optional(),
    weather: Joi.string().optional()
  }).optional().default({}),
  certification: Joi.object({
    isOrganic: Joi.boolean().default(false),
    certification: Joi.string().optional(),
    expiryDate: Joi.string().optional()
  }).optional().default({}),
  images: Joi.array().items(Joi.string()).optional().default([]),
  notes: Joi.string().optional().default('')
});

// Create collection event
router.post('/', async (req, res) => {
  try {
    const { error, value } = collectionEventSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.details[0].message
      });
    }

    // Create FHIR CollectionEvent
    const collectionEvent = new CollectionEvent(
      value.id,
      value.collectorId,
      value.species,
      {
        latitude: value.latitude,
        longitude: value.longitude,
        altitude: value.altitude || 0,
        address: value.address || ''
      }
    );

    // Set additional properties
    collectionEvent.collectionDate = value.collectionDate || new Date().toISOString();
    collectionEvent.quantity = {
      value: value.quantity,
      unit: value.unit,
      system: 'http://unitsofmeasure.org',
      code: value.unit
    };

    if (value.environmentalData) {
      collectionEvent.setEnvironmentalData(
        value.environmentalData.temperature,
        value.environmentalData.humidity,
        value.environmentalData.soilType,
        value.environmentalData.weather
      );
    }

    if (value.certification) {
      collectionEvent.setCertification(
        value.certification.isOrganic,
        value.certification.certification,
        value.certification.expiryDate
      );
    }

    // Add extensions for additional data
    collectionEvent.extension.push({
      url: 'https://ayurchain.org/fhir/StructureDefinition/QualityGrade',
      valueCode: value.qualityGrade || 'B'
    });

    collectionEvent.extension.push({
      url: 'https://ayurchain.org/fhir/StructureDefinition/HarvestMethod',
      valueCodeableConcept: {
        coding: [{
          system: 'https://ayurchain.org/fhir/CodeSystem/HarvestMethods',
          code: value.harvestMethod || 'cultivated',
          display: value.harvestMethod || 'Cultivated'
        }]
      }
    });

    if (value.images && value.images.length > 0) {
      collectionEvent.extension.push({
        url: 'https://ayurchain.org/fhir/StructureDefinition/Images',
        valueAttachment: value.images.map(image => ({
          contentType: 'image/jpeg',
          url: image
        }))
      });
    }

    if (value.notes) {
      collectionEvent.extension.push({
        url: 'https://ayurchain.org/fhir/StructureDefinition/Notes',
        valueString: value.notes
      });
    }

    // Construct plain DTO for chaincode (avoid FHIR-specific nesting)
    const ccDto = {
      id: value.id,
      collectorId: value.collectorId,
      species: value.species,
      commonName: value.commonName || '',
      scientificName: value.scientificName || '',
      latitude: value.latitude,
      longitude: value.longitude,
      altitude: value.altitude || 0,
      collectionDate: new Date(collectionEvent.collectionDate),
      quantity: value.quantity,
      unit: value.unit,
      qualityGrade: value.qualityGrade || '',
      harvestMethod: value.harvestMethod || '',
      environmentalData: value.environmentalData || {},
      certification: value.certification || {},
      images: value.images || [],
      notes: value.notes || ''
    };

    // Submit to blockchain with chaincode-aligned payload
    const result = await fabricService.createCollectionEvent(ccDto);

    logger.info(`Collection event created: ${value.id}`);
    res.status(201).json({
      success: true,
      data: result,
      message: 'Collection event created successfully'
    });

  } catch (error) {
    logger.error('Error creating collection event:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to create collection event';
    let statusCode = 500;
    
    if (error.message.includes('validation')) {
      errorMessage = 'Validation error: ' + error.message;
      statusCode = 400;
    } else if (error.message.includes('harvesting zones')) {
      errorMessage = 'Collection location is not within approved harvesting zones';
      statusCode = 400;
    } else if (error.message.includes('season')) {
      errorMessage = 'Collection is not allowed during this season for the specified species';
      statusCode = 400;
    } else if (error.message.includes('already exists')) {
      errorMessage = 'Collection event with this ID already exists';
      statusCode = 409;
    }
    
    res.status(statusCode).json({
      error: statusCode === 400 ? 'Bad Request' : 'Internal Server Error',
      message: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get collection event by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const collectionEvent = await fabricService.getCollectionEvent(id);

    res.json({
      success: true,
      data: collectionEvent
    });

  } catch (error) {
    logger.error(`Error getting collection event ${req.params.id}:`, error);
    if (error.message.includes('does not exist')) {
      res.status(404).json({
        error: 'Not Found',
        message: 'Collection event not found'
      });
    } else {
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get collection event'
      });
    }
  }
});

// Get all collection events
router.get('/', async (req, res) => {
  try {
    const { collector, species, minLat, maxLat, minLon, maxLon, page = 1, limit = 10 } = req.query;

    let collectionEvents;

    if (collector) {
      collectionEvents = await fabricService.getCollectionEventsByCollector(collector);
    } else if (species) {
      collectionEvents = await fabricService.getCollectionEventsBySpecies(species);
    } else if (minLat && maxLat && minLon && maxLon) {
      collectionEvents = await fabricService.getCollectionEventsByLocation(
        parseFloat(minLat),
        parseFloat(maxLat),
        parseFloat(minLon),
        parseFloat(maxLon)
      );
    } else {
      collectionEvents = await fabricService.getAllCollectionEvents();
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedEvents = collectionEvents.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedEvents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: collectionEvents.length,
        pages: Math.ceil(collectionEvents.length / limit)
      }
    });

  } catch (error) {
    logger.error('Error getting collection events:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get collection events'
    });
  }
});

// Update collection event status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Status is required'
      });
    }

    const validStatuses = ['COLLECTED', 'PROCESSING', 'COMPLETED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: `Status must be one of: ${validStatuses.join(', ')}`
      });
    }

    const result = await fabricService.updateCollectionEventStatus(id, status);

    logger.info(`Collection event ${id} status updated to ${status}`);
    res.json({
      success: true,
      data: result,
      message: 'Collection event status updated successfully'
    });

  } catch (error) {
    logger.error(`Error updating collection event status:`, error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update collection event status'
    });
  }
});

// Get collection statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await fabricService.getCollectionStats();

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    logger.error('Error getting collection stats:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get collection statistics'
    });
  }
});

module.exports = router;

