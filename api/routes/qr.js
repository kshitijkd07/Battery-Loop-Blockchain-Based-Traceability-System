const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const { DigitalPassport, Battery } = require('../models');
const logger = require('../utils/logger');

// Ensure QR codes directory exists
const qrCodesDir = path.join(__dirname, '..', 'qr-codes');
if (!fs.existsSync(qrCodesDir)) {
  fs.mkdirSync(qrCodesDir, { recursive: true });
}

/**
 * @route   POST /api/qr/generate
 * @desc    Generate QR code for a collection/batch
 * @access  Public
 */
router.post('/generate', async (req, res) => {
  try {
    const { batteryId } = req.body;

    if (!batteryId) {
      return res.status(400).json({
        success: false,
        message: 'Battery ID is required'
      });
    }

    // Get battery data to verify it exists
    let battery;

    // Check if the batteryId looks like a UUID
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (uuidRegex.test(batteryId)) {
      // It's a UUID, search by primary key
      battery = await Battery.findByPk(batteryId);
    } else {
      // It's not a UUID, search by batteryId
      battery = await Battery.findOne({
        where: { batteryId: batteryId }
      });
    }

    if (!battery) {
      return res.status(404).json({
        success: false,
        message: 'Battery not found'
      });
    }

    // Check if digital passport already exists
    let passport = await DigitalPassport.findOne({
      where: { batteryId: battery.id } // Use battery UUID
    });

    if (!passport) {
      // Create digital passport if it doesn't exist
      passport = await DigitalPassport.createForBattery(battery.id); // Use battery UUID
    }

    // Generate QR code as data URL for immediate display
    const qrCodeDataURL = await QRCode.toDataURL(passport.qrCode, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Update passport with QR code image
    passport.qrCodeImage = qrCodeDataURL;
    await passport.save();

    logger.info(`QR code generated for battery: ${batteryId}`);

    res.json({
      success: true,
      data: {
        passportId: passport.passport_id,
        shortCode: passport.short_code,
        qrCodeDataURL: qrCodeDataURL,
        publicUrl: passport.public_url,
        battery: {
          id: battery.id,
          batteryId: battery.battery_id,
          model: battery.model,
          chemistry: battery.chemistry,
          capacityKwh: battery.capacity_kwh
        }
      },
      message: 'QR code generated successfully'
    });

  } catch (error) {
    logger.error('Error generating QR code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate QR code',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/qr/lookup/:qrCodeId
 * @desc    Lookup product by QR code
 * @access  Public
 */
router.get('/lookup/:qrCodeId', async (req, res) => {
  try {
    const { qrCodeId } = req.params;

    // Try to find digital passport by short code
    const passportData = await DigitalPassport.getFullPassportData(qrCodeId);

    if (!passportData) {
      return res.status(404).json({
        success: false,
        message: 'Digital passport not found',
        found: false
      });
    }

    res.json({
      success: true,
      data: {
        passportId: passportData.passport.id,
        batteryId: passportData.battery.id,
        battery: {
          model: passportData.battery.model,
          chemistry: passportData.battery.chemistry,
          capacityKwh: passportData.battery.capacity_kwh,
          oem: passportData.battery.oem?.name
        },
        passport: passportData.passport,
        ledger: passportData.ledger,
        healthData: passportData.healthData,
        marketplace: passportData.marketplace
      }
    });

  } catch (error) {
    logger.error('Error looking up QR code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to lookup QR code',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/qr/batch/:batchNumber
 * @desc    Get QR codes for a batch
 * @access  Public
 */
router.get('/batch/:batchId', async (req, res) => {
  try {
    const { batteryId } = req.params;

    // Get battery and its digital passport
    const battery = await Battery.findByPk(batteryId);
    if (!battery) {
      return res.status(404).json({
        success: false,
        message: 'Battery not found'
      });
    }

    const passport = await DigitalPassport.findOne({
      where: { battery_id: batteryId }
    });

    if (!passport) {
      return res.status(404).json({
        success: false,
        message: 'Digital passport not found for this battery'
      });
    }

    res.json({
      success: true,
      data: {
        batteryId: battery.id,
        passportId: passport.passport_id,
        shortCode: passport.short_code,
        qrCodeDataURL: passport.qrCodeImage,
        publicUrl: passport.public_url,
        battery: {
          model: battery.model,
          chemistry: battery.chemistry,
          capacityKwh: battery.capacity_kwh
        }
      }
    });

  } catch (error) {
    logger.error('Error getting batch QR codes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get batch QR codes',
      error: error.message
    });
  }
});

module.exports = router;

