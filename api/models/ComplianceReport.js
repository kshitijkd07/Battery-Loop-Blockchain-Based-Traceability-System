const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ComplianceReport = sequelize.define('ComplianceReport', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    reportId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'Unique report identifier',
    },
    oemId: {
      type: DataTypes.UUID,
      allowNull: false,
      comment: 'OEM/Producers responsible for compliance',
    },
    reportType: {
      type: DataTypes.ENUM(
        'EPR_ANNUAL',
        'EPR_QUARTERLY',
        'COLLECTION_TARGET',
        'RECYCLING_CERTIFICATE',
        'DISPOSAL_REPORT',
        'AUDIT_REPORT'
      ),
      allowNull: false,
    },
    reportingPeriod: {
      type: DataTypes.JSON,
      allowNull: false,
      comment: 'Reporting period (start_date, end_date)',
    },

    // EPR Compliance Data
    batteriesPlaced: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of batteries placed in market',
    },
    batteriesCollected: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of batteries collected',
    },
    collectionRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Collection rate percentage',
    },
    collectionTarget: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Regulatory collection target',
    },
    collectionTargetMet: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      comment: 'Whether collection target was met',
    },

    // Recycling & Recovery Data
    batteriesRecycled: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of batteries recycled',
    },
    recyclingRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Recycling rate percentage',
    },
    materialRecovered: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Materials recovered (cobalt, lithium, nickel, etc.)',
    },
    recoveryEfficiency: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Recovery efficiency percentage',
    },

    // Second-Life Data
    batteriesSecondLife: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of batteries deployed in second-life applications',
    },
    secondLifeValue: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      comment: 'Economic value from second-life deployment',
    },

    // Financial Data
    eprFeePaid: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      comment: 'EPR fee paid to regulatory authority',
    },
    collectionCosts: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      comment: 'Costs incurred for collection',
    },
    recyclingCosts: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      comment: 'Costs incurred for recycling',
    },
    netComplianceCost: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      comment: 'Net cost of compliance',
    },

    // Geographic Data
    stateWiseData: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'State-wise compliance data for India',
    },
    collectionPoints: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Collection point locations and performance',
    },

    // Certification Details
    certificatesIssued: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of recycling certificates issued',
    },
    certificates: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'List of issued certificates with details',
    },

    // Regulatory Compliance
    regulatoryBody: {
      type: DataTypes.ENUM('CPCB', 'SPCB', 'MOEFCC'),
      defaultValue: 'CPCB',
      comment: 'Regulatory body (CPCB = Central Pollution Control Board)',
    },
    complianceStatus: {
      type: DataTypes.ENUM('COMPLIANT', 'NON_COMPLIANT', 'PENDING_REVIEW', 'UNDER_SCRUTINY'),
      defaultValue: 'PENDING_REVIEW',
      allowNull: false,
    },
    violations: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'List of compliance violations',
    },
    penalties: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      comment: 'Penalties incurred',
    },

    // Audit Information
    auditorId: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'ID of auditor/reviewing authority',
    },
    auditDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    auditFindings: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Audit findings and recommendations',
    },

    // Status and Verification
    status: {
      type: DataTypes.ENUM('DRAFT', 'SUBMITTED', 'VERIFIED', 'REJECTED', 'APPROVED'),
      defaultValue: 'DRAFT',
      allowNull: false,
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'ID of verifier',
    },

    // Supporting Documents
    documents: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Supporting documents and evidence',
    },

    // Blockchain Verification
    blockchainVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether report is blockchain verified',
    },
    ledgerHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
      comment: 'Hash of report data for verification',
    },

    // Metadata
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Additional report metadata',
    },
  }, {
    tableName: 'compliance_reports',
    indexes: [
      {
        unique: true,
        fields: ['report_id'],
      },
      {
        fields: ['oem_id'],
      },
      {
        fields: ['report_type'],
      },
      {
        fields: ['reporting_period'], // JSON index
      },
      {
        fields: ['compliance_status'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['regulatory_body'],
      },
      {
        fields: ['submitted_at'],
      },
    ],
  });

  // Instance methods
  ComplianceReport.prototype.calculateCollectionRate = function() {
    if (this.batteriesPlaced === 0) return 0;
    return ((this.batteriesCollected / this.batteriesPlaced) * 100);
  };

  ComplianceReport.prototype.calculateRecyclingRate = function() {
    if (this.batteriesCollected === 0) return 0;
    return ((this.batteriesRecycled / this.batteriesCollected) * 100);
  };

  ComplianceReport.prototype.isCompliant = function() {
    const collectionRate = this.calculateCollectionRate();
    const recyclingRate = this.calculateRecyclingRate();

    // EPR compliance criteria (example thresholds)
    return collectionRate >= 60 && recyclingRate >= 80;
  };

  ComplianceReport.prototype.generateLedgerHash = function() {
    const data = {
      reportId: this.reportId,
      oemId: this.oemId,
      reportType: this.reportType,
      reportingPeriod: this.reportingPeriod,
      batteriesPlaced: this.batteriesPlaced,
      batteriesCollected: this.batteriesCollected,
      batteriesRecycled: this.batteriesRecycled,
      complianceStatus: this.complianceStatus,
      submittedAt: this.submittedAt?.toISOString(),
    };

    const crypto = require('crypto');
    return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
  };

  ComplianceReport.prototype.submit = function() {
    this.status = 'SUBMITTED';
    this.submittedAt = new Date();
    this.ledgerHash = this.generateLedgerHash();
  };

  ComplianceReport.prototype.verify = function(verifierId) {
    this.status = 'VERIFIED';
    this.verifiedAt = new Date();
    this.verifiedBy = verifierId;
    this.complianceStatus = this.isCompliant() ? 'COMPLIANT' : 'NON_COMPLIANT';
  };

  // Class methods
  ComplianceReport.generateEPRReport = async function(oemId, periodStart, periodEnd) {
    const reportId = `EPR_${oemId}_${periodStart.getFullYear()}_${periodStart.getMonth() + 1}`;

    // Calculate EPR data for the period
    const eprData = await this.calculateEPRData(oemId, periodStart, periodEnd);

    return this.create({
      reportId,
      oemId,
      reportType: 'EPR_ANNUAL',
      reportingPeriod: {
        start: periodStart,
        end: periodEnd,
      },
      ...eprData,
    });
  };

  ComplianceReport.calculateEPRData = async function(oemId, periodStart, periodEnd) {
    // Query batteries placed in market during period
    const [placedResult] = await this.sequelize.query(`
      SELECT COUNT(*) as batteries_placed
      FROM batteries
      WHERE oem_id = ? AND manufacturing_date BETWEEN ? AND ?
    `, {
      replacements: [oemId, periodStart, periodEnd],
      type: this.sequelize.QueryTypes.SELECT,
    });

    // Query batteries collected during period
    const [collectedResult] = await this.sequelize.query(`
      SELECT COUNT(*) as batteries_collected
      FROM battery_registrations
      WHERE collector_id IN (
        SELECT id FROM actors WHERE type = 'COLLECTION_CENTER'
      ) AND created_at BETWEEN ? AND ?
    `, {
      replacements: [periodStart, periodEnd],
      type: this.sequelize.QueryTypes.SELECT,
    });

    // Query batteries recycled during period
    const [recycledResult] = await this.sequelize.query(`
      SELECT COUNT(*) as batteries_recycled
      FROM recycling_processes
      WHERE status = 'COMPLETED' AND updated_at BETWEEN ? AND ?
    `, {
      replacements: [periodStart, periodEnd],
      type: this.sequelize.QueryTypes.SELECT,
    });

    const batteriesPlaced = parseInt(placedResult.batteries_placed) || 0;
    const batteriesCollected = parseInt(collectedResult.batteries_collected) || 0;
    const batteriesRecycled = parseInt(recycledResult.batteries_recycled) || 0;

    const collectionRate = batteriesPlaced > 0 ? (batteriesCollected / batteriesPlaced) * 100 : 0;
    const recyclingRate = batteriesCollected > 0 ? (batteriesRecycled / batteriesCollected) * 100 : 0;

    return {
      batteriesPlaced,
      batteriesCollected,
      collectionRate,
      batteriesRecycled,
      recyclingRate,
      collectionTarget: Math.floor(batteriesPlaced * 0.6), // 60% collection target
      collectionTargetMet: collectionRate >= 60,
    };
  };

  ComplianceReport.getOEMComplianceHistory = async function(oemId, limit = 12) {
    return this.findAll({
      where: { oemId },
      order: [['reportingPeriod', 'DESC']],
      limit,
      include: [{
        model: sequelize.models.Actor,
        as: 'oem',
        attributes: ['id', 'name'],
      }],
    });
  };

  ComplianceReport.getIndustryComplianceStats = async function(periodStart, periodEnd) {
    const [stats] = await this.sequelize.query(`
      SELECT
        COUNT(*) as total_reports,
        AVG(collection_rate) as avg_collection_rate,
        AVG(recycling_rate) as avg_recycling_rate,
        SUM(batteries_collected) as total_collected,
        SUM(batteries_recycled) as total_recycled,
        SUM(epr_fee_paid) as total_epr_fees,
        COUNT(CASE WHEN compliance_status = 'COMPLIANT' THEN 1 END) as compliant_oems
      FROM compliance_reports
      WHERE status = 'APPROVED' AND reporting_period @> ?
    `, {
      replacements: [JSON.stringify({ start: periodStart, end: periodEnd })],
      type: this.sequelize.QueryTypes.SELECT,
    });

    return stats;
  };

  ComplianceReport.generateRecyclingCertificate = async function(batteryId, recyclerId) {
    const certificateId = `REC_CERT_${batteryId}_${Date.now()}`;

    // Get battery and recycling data
    const battery = await sequelize.models.Battery.findByPk(batteryId);
    const recyclingProcess = await sequelize.models.RecyclingProcess.findOne({
      where: { batteryId, status: 'COMPLETED' },
      order: [['updatedAt', 'DESC']],
    });

    if (!battery || !recyclingProcess) {
      throw new Error('Battery or recycling process not found');
    }

    return this.create({
      reportId: certificateId,
      oemId: battery.oemId,
      reportType: 'RECYCLING_CERTIFICATE',
      reportingPeriod: {
        start: recyclingProcess.createdAt,
        end: recyclingProcess.updatedAt,
      },
      batteriesRecycled: 1,
      materialRecovered: recyclingProcess.materialRecovered,
      certificates: [{
        certificateId,
        batteryId,
        recyclerId,
        issuedAt: new Date(),
        materials: recyclingProcess.materialRecovered,
      }],
      status: 'VERIFIED',
      blockchainVerified: true,
    });
  };

  ComplianceReport.associate = (models) => {
    ComplianceReport.belongsTo(models.Actor, {
      foreignKey: 'oemId',
      as: 'oem',
    });
    ComplianceReport.belongsTo(models.Actor, {
      foreignKey: 'auditorId',
      as: 'auditor',
    });
    ComplianceReport.belongsTo(models.Actor, {
      foreignKey: 'verifiedBy',
      as: 'verifier',
    });
  };

  return ComplianceReport;
};
