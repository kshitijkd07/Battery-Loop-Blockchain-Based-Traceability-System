const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');

// Get all processing steps (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { collectionEventId, processorId, stepType } = req.query;
    let steps;

    if (collectionEventId) {
      steps = await fabricService.getProcessingStepsByCollection(collectionEventId);
    } else if (processorId) {
      steps = await fabricService.getProcessingStepsByProcessor(processorId);
    } else if (stepType) {
      steps = await fabricService.getProcessingStepsByType(stepType);
    } else {
      steps = await fabricService.getAllProcessingSteps();
    }

    res.json({ success: true, data: steps });
  } catch (error) {
    logger.error('Error getting processing steps:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get processing steps' });
  }
});

// Get processing step by ID
router.get('/:id', async (req, res) => {
  try {
    const step = await fabricService.getProcessingStep(req.params.id);
    res.json({ success: true, data: step });
  } catch (error) {
    logger.error(`Error getting processing step ${req.params.id}:`, error);
    const notFound = (error.message || '').toLowerCase().includes('does not exist');
    res.status(notFound ? 404 : 500).json({
      error: notFound ? 'Not Found' : 'Internal Server Error',
      message: notFound ? 'Processing step not found' : 'Failed to get processing step'
    });
  }
});

// Create new processing step
router.post('/', async (req, res) => {
  try {
    const created = await fabricService.createProcessingStep(req.body);
    res.status(201).json({ success: true, data: created, message: 'Processing step created successfully' });
  } catch (error) {
    logger.error('Error creating processing step:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create processing step' });
  }
});

// Update status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'Validation Error', message: 'Status is required' });
    const updated = await fabricService.updateProcessingStepStatus(req.params.id, status);
    res.json({ success: true, data: updated, message: 'Processing step status updated successfully' });
  } catch (error) {
    logger.error('Error updating processing step status:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to update processing step status' });
  }
});

// Complete step
router.post('/:id/complete', async (req, res) => {
  try {
    const updated = await fabricService.completeProcessingStep(req.params.id, req.body || {});
    res.json({ success: true, data: updated, message: 'Processing step completed successfully' });
  } catch (error) {
    logger.error('Error completing processing step:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to complete processing step' });
  }
});

module.exports = router;

