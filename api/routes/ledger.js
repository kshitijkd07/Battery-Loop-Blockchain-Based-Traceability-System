const express = require('express');
const router = express.Router();
const { LedgerBlock, Battery } = require('../models');
const logger = require('../utils/logger');

// Get battery ledger history (for passport timeline)
router.get('/:batteryId', async (req, res) => {
  try {
    const blocks = await LedgerBlock.getChainForBattery(req.params.batteryId);

    if (blocks.length === 0) {
      return res.json({
        success: true,
        data: {
          batteryId: req.params.batteryId,
          blockCount: 0,
          isValid: true,
          blocks: []
        }
      });
    }

    // Verify chain integrity
    const isValid = await LedgerBlock.verifyChain(req.params.batteryId);

    res.json({
      success: true,
      data: {
        batteryId: req.params.batteryId,
        blockCount: blocks.length,
        isValid,
        blocks
      }
    });

  } catch (error) {
    logger.error('Error getting ledger:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get battery ledger'
    });
  }
});

// Verify chain integrity
router.get('/verify/:batteryId', async (req, res) => {
  try {
    const isValid = await LedgerBlock.verifyChain(req.params.batteryId);
    const blocks = await LedgerBlock.getChainForBattery(req.params.batteryId);

    res.json({
      success: true,
      data: {
        batteryId: req.params.batteryId,
        isValid,
        blockCount: blocks.length,
        verificationTimestamp: new Date(),
        blocksValidity: blocks.map(block => ({
          blockId: block.blockId,
          timestamp: block.timestamp,
          isValid: block.isValid
        }))
      }
    });

  } catch (error) {
    logger.error('Error verifying chain:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to verify chain'
    });
  }
});

// Get recent blocks across all batteries (for ledger viewer)
router.get('/blocks/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;

    const blocks = await LedgerBlock.findAll({
      include: [{
        model: Battery,
        as: 'battery',
        attributes: ['batteryId', 'model']
      }],
      order: [['timestamp', 'DESC']],
      limit
    });

    const formattedBlocks = blocks.map(block => ({
      id: block.id,
      blockId: block.blockId,
      timestamp: block.timestamp,
      batteryId: block.batteryId,
      battery: block.battery,
      actorRole: block.actorRole,
      eventType: block.eventType,
      eventPayload: JSON.parse(block.eventPayload),
      prevHash: block.prevHash,
      currentHash: block.currentHash,
      isValid: block.verifyHash()
    }));

    res.json({
      success: true,
      data: {
        totalBlocks: formattedBlocks.length,
        blocks: formattedBlocks
      }
    });

  } catch (error) {
    logger.error('Error getting recent blocks:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get recent blocks'
    });
  }
});

// Get ledger statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const [
      totalBlocks,
      uniqueBatteries,
      eventTypeStats,
      recentActivity
    ] = await Promise.all([
      LedgerBlock.count(),
      LedgerBlock.count({ distinct: true, col: 'batteryId' }),
      LedgerBlock.findAll({
        attributes: [
          'eventType',
          [LedgerBlock.sequelize.fn('COUNT', LedgerBlock.sequelize.col('eventType')), 'count']
        ],
        group: ['eventType']
      }),
      LedgerBlock.findAll({
        order: [['timestamp', 'DESC']],
        limit: 5,
        include: [{
          model: Battery,
          as: 'battery',
          attributes: ['batteryId']
        }]
      })
    ]);

    res.json({
      success: true,
      data: {
        totalBlocks,
        uniqueBatteries,
        eventTypeBreakdown: eventTypeStats.map(stat => ({
          eventType: stat.eventType,
          count: parseInt(stat.dataValues.count)
        })),
        recentActivity: recentActivity.map(block => ({
          blockId: block.blockId,
          timestamp: block.timestamp,
          eventType: block.eventType,
          batteryId: block.batteryId,
          battery: block.battery
        }))
      }
    });

  } catch (error) {
    logger.error('Error getting ledger stats:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get ledger statistics'
    });
  }
});

// Create manual ledger entry (for demo/testing)
router.post('/entry', async (req, res) => {
  try {
    const { batteryId, eventType, eventPayload, actorRole } = req.body;

    // Verify battery exists
    const battery = await Battery.findByPk(batteryId);
    if (!battery) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Battery not found'
      });
    }

    // Create ledger entry
    const ledgerBlock = await LedgerBlock.createBlock(
      batteryId,
      eventType,
      eventPayload,
      actorRole || 'SYSTEM'
    );
    await ledgerBlock.save();

    res.status(201).json({
      success: true,
      data: {
        blockId: ledgerBlock.blockId,
        timestamp: ledgerBlock.timestamp,
        batteryId: ledgerBlock.batteryId,
        eventType: ledgerBlock.eventType,
        currentHash: ledgerBlock.currentHash,
        prevHash: ledgerBlock.prevHash
      },
      message: 'Ledger entry created successfully'
    });

  } catch (error) {
    logger.error('Error creating ledger entry:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create ledger entry'
    });
  }
});

module.exports = router;