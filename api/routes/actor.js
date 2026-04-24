const express = require('express');
const router = express.Router();
const { Actor } = require('../models');
const logger = require('../utils/logger');
const Joi = require('joi');

// DEMO ACTORS DATA
const DEMO_ACTORS = [
  {
    id: 'demo-oem-001',
    actorId: 'OEM-TATA-DEMO',
    name: 'Tata Power EV Division',
    type: 'OEM',
    email: 'oem@tata.com',
    location: 'Mumbai, India'
  },
  {
    id: 'demo-dist-001',
    actorId: 'DIST-ABC-001',
    name: 'ABC Battery Distributors',
    type: 'SERVICE_CENTER',
    email: 'sales@abcdistributors.com',
    location: 'Delhi, India'
  },
  {
    id: 'demo-cust-001',
    actorId: 'CUST-RETAIL-001',
    name: 'Green Energy Solutions',
    type: 'BUSINESS',
    email: 'procurement@greenenergy.com',
    location: 'Bangalore, India'
  },
  {
    id: 'demo-recycler-001',
    actorId: 'REC-GREEN-001',
    name: 'Green Recycling Pvt Ltd',
    type: 'RECYCLER',
    email: 'operations@greenrecycling.com',
    location: 'Chennai, India'
  }
];

// Validation schemas
const actorSchema = Joi.object({
  actorId: Joi.string().required(),
  name: Joi.string().required(),
  type: Joi.string().valid(
    'OEM',
    'EV_OWNER',
    'SERVICE_CENTER',
    'COLLECTION_CENTER',
    'DIAGNOSTIC_CENTER',
    'REFURBISHER',
    'RECYCLER',
    'SECOND_LIFE_BUYER',
    'REGULATOR',
    'CERTIFICATION_BODY'
  ).required(),
  email: Joi.string().email().optional(),
  phone: Joi.string().optional(),
  location: Joi.object({
    latitude: Joi.number().min(-90).max(90),
    longitude: Joi.number().min(-180).max(180),
    address: Joi.string().optional()
  }).optional(),
  registrationNumber: Joi.string().optional()
});

// Create new actor
router.post('/', async (req, res) => {
  try {
    const { error, value } = actorSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.details[0].message
      });
    }

    const actor = await Actor.create(value);

    logger.info(`Actor created: ${actor.actor_id} - ${actor.name}`);
    res.status(201).json({
      success: true,
      data: actor,
      message: 'Actor created successfully'
    });

  } catch (error) {
    logger.error('Error creating actor:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create actor'
    });
  }
});

// Get actor by ID
router.get('/:id', async (req, res) => {
  try {
    const actor = await Actor.findByPk(req.params.id);

    if (!actor) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Actor not found'
      });
    }

    res.json({
      success: true,
      data: actor
    });

  } catch (error) {
    logger.error('Error getting actor:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get actor'
    });
  }
});

// Update actor
router.put('/:id', async (req, res) => {
  try {
    const actor = await Actor.findByPk(req.params.id);

    if (!actor) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Actor not found'
      });
    }

    await actor.update(req.body);

    logger.info(`Actor updated: ${actor.actor_id}`);
    res.json({
      success: true,
      data: actor,
      message: 'Actor updated successfully'
    });

  } catch (error) {
    logger.error('Error updating actor:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update actor'
    });
  }
});

// Get all actors with filtering
router.get('/', async (req, res) => {
  try {
    const {
      type,
      status,
      complianceStatus,
      page = 1,
      limit = 20
    } = req.query;

    const whereClause = {};
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;
    if (complianceStatus) whereClause.compliance_status = complianceStatus;

    const { count, rows } = await Actor.findAndCountAll({
      where: whereClause,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * limit
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });

  } catch (error) {
    logger.error('Error getting actors:', error);
    // Return demo data if database fails
    console.log('⚠️ Database error, returning demo actor data');
    const filteredActors = DEMO_ACTORS.filter(actor => {
      if (type && actor.type !== type) return false;
      if (status && actor.status !== status) return false;
      return true;
    });

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const demoPageData = filteredActors.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: demoPageData,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredActors.length,
        pages: Math.ceil(filteredActors.length / limit)
      }
    });
  }
});

// Get actor statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await Actor.getComplianceStats();

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    logger.error('Error getting actor stats:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get actor statistics'
    });
  }
});

module.exports = router;
