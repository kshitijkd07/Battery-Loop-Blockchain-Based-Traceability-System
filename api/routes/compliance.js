const express = require('express');
const router = express.Router();
const { ComplianceReport } = require('../models');
const logger = require('../utils/logger');

// Generate EPR compliance report
router.post('/reports/epr', async (req, res) => {
  try {
    const { oemId, periodStart, periodEnd } = req.body;

    const report = await ComplianceReport.generateEPRReport(
      oemId,
      new Date(periodStart),
      new Date(periodEnd)
    );

    logger.info(`EPR compliance report generated: ${report.report_id}`);
    res.status(201).json({
      success: true,
      data: report,
      message: 'EPR compliance report generated successfully'
    });

  } catch (error) {
    logger.error('Error generating EPR report:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to generate EPR compliance report'
    });
  }
});

// Get compliance reports
router.get('/reports', async (req, res) => {
  try {
    const { oemId, status, page = 1, limit = 20 } = req.query;

    const whereClause = {};
    if (oemId) whereClause.oem_id = oemId;
    if (status) whereClause.status = status;

    const { count, rows } = await ComplianceReport.findAndCountAll({
      where: whereClause,
      include: [{
        model: require('../models').Actor,
        as: 'oem',
        attributes: ['id', 'name']
      }],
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
    logger.error('Error getting compliance reports:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get compliance reports'
    });
  }
});

// Submit compliance report
router.post('/reports/:id/submit', async (req, res) => {
  try {
    const report = await ComplianceReport.findByPk(req.params.id);
    if (!report) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Compliance report not found'
      });
    }

    report.submit();

    logger.info(`Compliance report submitted: ${report.report_id}`);
    res.json({
      success: true,
      data: report,
      message: 'Compliance report submitted successfully'
    });

  } catch (error) {
    logger.error('Error submitting compliance report:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to submit compliance report'
    });
  }
});

// Get industry compliance stats
router.get('/stats/industry', async (req, res) => {
  try {
    const { periodStart, periodEnd } = req.query;

    const stats = await ComplianceReport.getIndustryComplianceStats(
      new Date(periodStart || '2024-01-01'),
      new Date(periodEnd || new Date())
    );

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    logger.error('Error getting industry compliance stats:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get industry compliance statistics'
    });
  }
});

module.exports = router;




