const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');

// Get all quality tests (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { collectionEventId, labId, testType } = req.query;
    let tests;

    if (collectionEventId) {
      tests = await fabricService.getQualityTestsByCollection(collectionEventId);
    } else if (labId) {
      tests = await fabricService.getQualityTestsByLab(labId);
    } else if (testType) {
      tests = await fabricService.getQualityTestsByType(testType);
    } else {
      tests = await fabricService.getAllQualityTests();
    }

    res.json({ success: true, data: tests });
  } catch (error) {
    logger.error('Error getting quality tests:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get quality tests' });
  }
});

// Get quality test by ID
router.get('/:id', async (req, res) => {
  try {
    const test = await fabricService.getQualityTest(req.params.id);
    res.json({ success: true, data: test });
  } catch (error) {
    logger.error(`Error getting quality test ${req.params.id}:`, error);
    const notFound = (error.message || '').toLowerCase().includes('does not exist');
    res.status(notFound ? 404 : 500).json({
      error: notFound ? 'Not Found' : 'Internal Server Error',
      message: notFound ? 'Quality test not found' : 'Failed to get quality test'
    });
  }
});

// Create new quality test
router.post('/', async (req, res) => {
  try {
    const created = await fabricService.createQualityTest(req.body);
    res.status(201).json({ success: true, data: created, message: 'Quality test created successfully' });
  } catch (error) {
    logger.error('Error creating quality test:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create quality test' });
  }
});

// Update results
router.post('/:id/results', async (req, res) => {
  try {
    const updated = await fabricService.updateQualityTestResults(req.params.id, req.body || {});
    res.json({ success: true, data: updated, message: 'Quality test results updated successfully' });
  } catch (error) {
    logger.error('Error updating quality test results:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to update quality test results' });
  }
});

module.exports = router;

