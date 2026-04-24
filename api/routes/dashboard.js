const express = require('express');
const router = express.Router();
const { Battery, BatteryHealthReport, MarketplaceListing, ComplianceReport, LedgerBlock } = require('../models');
const logger = require('../utils/logger');

// Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    // Get battery statistics
    const [batteryStats] = await Battery.sequelize.query(`
      SELECT
        COUNT(*) as total_batteries,
        COUNT(CASE WHEN current_status = 'MANUFACTURED' THEN 1 END) as manufactured,
        COUNT(CASE WHEN current_status = 'IN_USE' THEN 1 END) as in_use,
        COUNT(CASE WHEN current_status = 'COLLECTED' THEN 1 END) as collected,
        COUNT(CASE WHEN current_status = 'RECYCLED' THEN 1 END) as recycled,
        COUNT(CASE WHEN current_status = 'DEPLOYED_SECOND_LIFE' THEN 1 END) as second_life
      FROM batteries
    `, { type: Battery.sequelize.QueryTypes.SELECT });

    // Get health assessment stats
    const [healthStats] = await BatteryHealthReport.sequelize.query(`
      SELECT
        COUNT(*) as total_assessments,
        AVG(health_score) as avg_health_score,
        COUNT(CASE WHEN second_life_suitability IN ('EXCELLENT', 'GOOD') THEN 1 END) as second_life_ready,
        COUNT(CASE WHEN recycling_grade IN ('A', 'B') THEN 1 END) as recycling_ready
      FROM battery_health_reports
    `, { type: BatteryHealthReport.sequelize.QueryTypes.SELECT });

    // Get marketplace stats
    const [marketplaceStats] = await MarketplaceListing.sequelize.query(`
      SELECT
        COUNT(*) as total_listings,
        COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) as active_listings,
        COUNT(CASE WHEN status = 'SOLD' THEN 1 END) as sold_listings,
        AVG(price) as avg_price
      FROM marketplace_listings
    `, { type: MarketplaceListing.sequelize.QueryTypes.SELECT });

    // Get compliance stats
    const [complianceStats] = await ComplianceReport.sequelize.query(`
      SELECT
        COUNT(*) as total_reports,
        COUNT(CASE WHEN compliance_status = 'COMPLIANT' THEN 1 END) as compliant_reports,
        AVG(collection_rate) as avg_collection_rate,
        AVG(recycling_rate) as avg_recycling_rate
      FROM compliance_reports
      WHERE status = 'APPROVED'
    `, { type: ComplianceReport.sequelize.QueryTypes.SELECT });

    // Get recent ledger activity
    const recentBlocks = await LedgerBlock.findAll({
      order: [['created_at', 'DESC']],
      limit: 5,
      include: [{
        model: Battery,
        as: 'battery',
        attributes: ['battery_id', 'model']
      }]
    });

    res.json({
      success: true,
      data: {
        batteries: batteryStats,
        health: healthStats,
        marketplace: marketplaceStats,
        compliance: complianceStats,
        recentActivity: recentBlocks.map(block => ({
          eventType: block.event_type,
          timestamp: block.created_at,
          batteryId: block.battery?.battery_id,
          batteryModel: block.battery?.model
        }))
      }
    });

  } catch (error) {
    logger.error('Error getting dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard statistics',
      error: error.message
    });
  }
});

module.exports = router;






