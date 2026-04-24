const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');
const Joi = require('joi');

// Validation schema for retailer
const retailerSchema = Joi.object({
    id: Joi.string().required(),
    batchId: Joi.string().required(),
    storeName: Joi.string().required(),
    ownerName: Joi.string().required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    businessLicense: Joi.string().required(),
    storeType: Joi.string().valid('pharmacy', 'herbal_store', 'supermarket', 'online').required(),
    distributorId: Joi.string().optional().default(''),
    saleDate: Joi.string().optional(),
    quantitySold: Joi.number().optional(),
    quantityUnit: Joi.string().optional().default('kg'),
    pricePerUnit: Joi.number().optional()
});

// Create retailer
router.post('/', async (req, res) => {
    try {
        const { error, value } = retailerSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                error: 'Bad Request',
                message: error.details[0].message
            });
        }

        const retailerData = {
            ...value,
            createdAt: new Date().toISOString(),
            status: 'active'
        };

        // Store in blockchain
        const result = await fabricService.createRetailer(retailerData);
        
        res.status(201).json({
            success: true,
            message: 'Retailer created successfully',
            data: result
        });

    } catch (error) {
        logger.error('Error creating retailer:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create retailer'
        });
    }
});

// Get all retailers
router.get('/', async (req, res) => {
    try {
        const retailers = await fabricService.getAllRetailers();
        res.json(retailers);
    } catch (error) {
        logger.error('Error fetching retailers:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch retailers'
        });
    }
});

// Get retailer by ID
router.get('/:id', async (req, res) => {
    try {
        const retailer = await fabricService.getRetailer(req.params.id);
        if (!retailer) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Retailer not found'
            });
        }
        res.json(retailer);
    } catch (error) {
        logger.error('Error fetching retailer:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch retailer'
        });
    }
});

// Update retailer
router.put('/:id', async (req, res) => {
    try {
        const { error, value } = retailerSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                error: 'Bad Request',
                message: error.details[0].message
            });
        }

        const result = await fabricService.updateRetailer(req.params.id, value);
        res.json({
            success: true,
            message: 'Retailer updated successfully',
            data: result
        });

    } catch (error) {
        logger.error('Error updating retailer:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to update retailer'
        });
    }
});

// Delete retailer
router.delete('/:id', async (req, res) => {
    try {
        await fabricService.deleteRetailer(req.params.id);
        res.json({
            success: true,
            message: 'Retailer deleted successfully'
        });
    } catch (error) {
        logger.error('Error deleting retailer:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to delete retailer'
        });
    }
});

module.exports = router;
