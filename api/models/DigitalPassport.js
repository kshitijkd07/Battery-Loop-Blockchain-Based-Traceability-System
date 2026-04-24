const { DataTypes } = require('sequelize');
const crypto = require('crypto');

module.exports = (sequelize) => {
  const DigitalPassport = sequelize.define('DigitalPassport', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    batteryId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },
    passportId: {
      type: DataTypes.STRING(100),
      unique: true,
      allowNull: false,
      comment: 'Human-readable passport identifier',
    },
    qrCode: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'QR code data containing passport URL',
    },
    qrCodeImage: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Base64 encoded QR code image',
    },
    publicUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
      comment: 'Public URL to access passport',
    },
    shortCode: {
      type: DataTypes.STRING(10),
      unique: true,
      allowNull: false,
      comment: 'Short code for easy sharing',
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'SUSPENDED', 'REVOKED'),
      defaultValue: 'ACTIVE',
      allowNull: false,
    },
    version: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: 'Passport version number',
    },
    issuedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
    lastUpdated: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
    checksum: {
      type: DataTypes.STRING(64),
      allowNull: false,
      comment: 'SHA-256 checksum of passport data',
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Additional passport metadata',
    },
  }, {
    tableName: 'digital_passports',
    indexes: [
      {
        unique: true,
        fields: ['battery_id'],
      },
      {
        unique: true,
        fields: ['passport_id'],
      },
      {
        unique: true,
        fields: ['short_code'],
      },
      {
        fields: ['status'],
      },
    ],
  });

  // Instance methods
  DigitalPassport.prototype.generateChecksum = function() {
    const data = {
      batteryId: this.batteryId,
      passportId: this.passportId,
      version: this.version,
      issuedAt: this.issuedAt.toISOString(),
      status: this.status,
      metadata: this.metadata || {},
    };

    const dataString = JSON.stringify(data);
    return crypto.createHash('sha256').update(dataString).digest('hex');
  };

  DigitalPassport.prototype.verifyChecksum = function() {
    const calculatedChecksum = this.generateChecksum();
    return calculatedChecksum === this.checksum;
  };

  DigitalPassport.prototype.generateShortCode = function() {
    // Generate a 8-character alphanumeric short code
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  DigitalPassport.prototype.updateVersion = function() {
    this.version += 1;
    this.lastUpdated = new Date();
    this.checksum = this.generateChecksum();
  };

  // Class methods
  DigitalPassport.createForBattery = async function(batteryId, baseUrl = 'https://bloop.app') {
    const passportId = `BLOOP-PASS-${Date.now()}`;
    const shortCode = this.prototype.generateShortCode();

    const passport = this.build({
      batteryId,
      passportId,
      shortCode,
      publicUrl: `${baseUrl}/passport/${shortCode}`,
      qrCode: JSON.stringify({
        url: `${baseUrl}/passport/${shortCode}`,
        type: 'BLOOP_DIGITAL_PASSPORT',
        version: '1.0',
      }),
      issuedAt: new Date(),
      lastUpdated: new Date(),
      checksum: '', // Will be calculated below
    });

    // Generate checksum
    passport.checksum = passport.generateChecksum();

    return passport;
  };

  DigitalPassport.getByShortCode = async function(shortCode) {
    return await this.findOne({
      where: { shortCode, status: 'ACTIVE' },
      include: [{
        model: sequelize.models.Battery,
        as: 'battery',
        include: [
          {
            model: sequelize.models.Actor,
            as: 'oem',
            attributes: ['id', 'name', 'type'],
          },
          {
            model: sequelize.models.Actor,
            as: 'owner',
            attributes: ['id', 'name', 'type'],
          },
        ],
      }],
    });
  };

  DigitalPassport.getFullPassportData = async function(shortCode) {
    const passport = await this.getByShortCode(shortCode);
    if (!passport) return null;

    // Get complete ledger history
    const ledgerBlocks = await sequelize.models.LedgerBlock.getChainForBattery(passport.batteryId);

    // Get health reports
    const healthReports = await sequelize.models.BatteryHealthReport.findAll({
      where: { batteryId: passport.batteryId },
      order: [['createdAt', 'DESC']],
    });

    // Get current marketplace listings
    const activeListings = await sequelize.models.MarketplaceListing.findAll({
      where: {
        batteryId: passport.batteryId,
        status: ['ACTIVE', 'PENDING'],
      },
      include: [{
        model: sequelize.models.Actor,
        as: 'seller',
        attributes: ['id', 'name', 'type'],
      }],
    });

    // Get supply chain history
    const supplyChainResponse = await fetch(`${process.env.API_URL || 'http://localhost:3000'}/api/batteries/${passport.batteryId}/supply-chain`);
    let supplyChain = [];
    if (supplyChainResponse.ok) {
      const supplyChainData = await supplyChainResponse.json();
      supplyChain = supplyChainData.success ? supplyChainData.data.supplyChain : [];
    }

    return {
      passport: {
        id: passport.id,
        passportId: passport.passportId,
        batteryId: passport.batteryId,
        status: passport.status,
        version: passport.version,
        issuedAt: passport.issuedAt,
        lastUpdated: passport.lastUpdated,
        checksum: passport.checksum,
        isValid: passport.verifyChecksum(),
      },
      battery: passport.battery,
      ledger: {
        blockCount: ledgerBlocks.length,
        isChainValid: await sequelize.models.LedgerBlock.verifyChain(passport.batteryId),
        blocks: ledgerBlocks.map(block => ({
          blockId: block.blockId,
          timestamp: block.timestamp,
          eventType: block.eventType,
          actor: block.actor,
          hash: block.currentHash,
          isValid: block.verifyHash(),
          payload: block.eventPayload,
        })),
      },
      healthData: healthReports.map(report => ({
        id: report.id,
        assessmentDate: report.assessmentDate,
        healthScore: report.healthScore,
        remainingCapacity: report.remainingCapacity,
        riskAssessment: report.riskAssessment,
        recommendations: report.recommendations,
        aiPredictions: report.aiPredictions,
      })),
      marketplace: activeListings.map(listing => ({
        id: listing.id,
        type: listing.listingType,
        price: listing.price,
        currency: listing.currency,
        status: listing.status,
        seller: listing.seller,
        createdAt: listing.createdAt,
      })),
      supplyChain: supplyChain,
    };
  };

  DigitalPassport.associate = (models) => {
    DigitalPassport.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
  };

  return DigitalPassport;
};
