const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');
const Joi = require('joi');

// Validation schema for distributor
const distributorSchema = Joi.object({
    id: Joi.string().required(),
    batchId: Joi.string().required(),
    companyName: Joi.string().required(),
    contactPerson: Joi.string().required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    licenseNumber: Joi.string().required(),
    specialization: Joi.string().optional().default(''),
    distributionDate: Joi.string().optional(),
    distributionMethod: Joi.string().optional().default('Standard Distribution'),
    quantityReceived: Joi.number().optional(),
    quantityUnit: Joi.string().optional().default('kg')
});

// Create distributor
router.post('/', async (req, res) => {
    try {
        const { error, value } = distributorSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                error: 'Bad Request',
                message: error.details[0].message
            });
        }

        const distributorData = {
            ...value,
            createdAt: new Date().toISOString(),
            status: 'active'
        };

        // Store in blockchain
        const result = await fabricService.createDistributor(distributorData);
        
        res.status(201).json({
            success: true,
            message: 'Distributor created successfully',
            data: result
        });

    } catch (error) {
        logger.error('Error creating distributor:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create distributor'
        });
    }
});

// Get all distributors
router.get('/', async (req, res) => {
    try {
        const distributors = await fabricService.getAllDistributors();
        res.json(distributors);
    } catch (error) {
        logger.error('Error fetching distributors:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch distributors'
        });
    }
});

// Get distributor by ID
router.get('/:id', async (req, res) => {
    try {
        const distributor = await fabricService.getDistributor(req.params.id);
        if (!distributor) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Distributor not found'
            });
        }
        res.json(distributor);
    } catch (error) {
        logger.error('Error fetching distributor:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch distributor'
        });
    }
});

// Update distributor
router.put('/:id', async (req, res) => {
    try {
        const { error, value } = distributorSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                error: 'Bad Request',
                message: error.details[0].message
            });
        }

        const result = await fabricService.updateDistributor(req.params.id, value);
        res.json({
            success: true,
            message: 'Distributor updated successfully',
            data: result
        });

    } catch (error) {
        logger.error('Error updating distributor:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to update distributor'
        });
    }
});

// Delete distributor
router.delete('/:id', async (req, res) => {
    try {
        await fabricService.deleteDistributor(req.params.id);
        res.json({
            success: true,
            message: 'Distributor deleted successfully'
        });
    } catch (error) {
        logger.error('Error deleting distributor:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to delete distributor'
        });
    }
});

module.exports = router;
