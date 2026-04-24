const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BatteryHealthReport = sequelize.define('BatteryHealthReport', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    batteryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    assessmentId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'Unique assessment identifier',
    },
    assessmentDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
    assessorId: {
      type: DataTypes.UUID,
      allowNull: false,
      comment: 'ID of the actor performing assessment',
    },
    facilityId: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'Diagnostic facility ID',
    },

    // BMS Data (Battery Management System)
    bmsData: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Raw BMS data from battery',
    },

    // Health Metrics
    healthScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      comment: 'Overall health score (0-100)',
    },
    remainingCapacity: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      comment: 'Remaining capacity percentage',
    },
    soh: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'State of Health (SOH)',
    },
    internalResistance: {
      type: DataTypes.DECIMAL(8, 4),
      allowNull: true,
      comment: 'Internal resistance in ohms',
    },
    voltageDeviation: {
      type: DataTypes.DECIMAL(6, 3),
      allowNull: true,
      comment: 'Voltage deviation from nominal',
    },

    // Cell Analysis
    cellVoltages: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Individual cell voltages',
    },
    cellImbalance: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Cell imbalance factor',
    },
    faultyCells: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of faulty cells detected',
    },

    // Temperature Analysis
    temperatureData: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Temperature readings from sensors',
    },
    thermalRunawayRisk: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
      allowNull: true,
      comment: 'Risk assessment for thermal runaway',
    },

    // AI Predictions
    aiPredictions: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'AI-generated predictions and insights',
    },

    // Risk Assessment
    riskAssessment: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Comprehensive risk assessment',
    },

    // Recommendations
    recommendations: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Actionable recommendations',
    },

    // Classification Results
    secondLifeSuitability: {
      type: DataTypes.ENUM('EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'NOT_SUITABLE'),
      allowNull: true,
      comment: 'Suitability for second-life applications',
    },
    recyclingGrade: {
      type: DataTypes.ENUM('A', 'B', 'C', 'D'),
      allowNull: true,
      comment: 'Recycling grade based on material recoverability',
    },
    refurbishmentNeeded: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether refurbishment is recommended',
    },

    // Metadata
    assessmentMethod: {
      type: DataTypes.ENUM('MANUAL', 'AUTOMATED', 'HYBRID'),
      defaultValue: 'HYBRID',
      allowNull: false,
    },
    equipmentUsed: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Equipment and tools used for assessment',
    },
    testDuration: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Duration of assessment in minutes',
    },
    confidenceLevel: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Confidence level in assessment (0-100)',
    },

    // Compliance and Verification
    isCompliant: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'Whether assessment meets regulatory standards',
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'ID of verifier (for third-party verification)',
    },
    verificationDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Additional data
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'File attachments (reports, images, etc.)',
    },
  }, {
    tableName: 'battery_health_reports',
    indexes: [
      {
        unique: true,
        fields: ['assessment_id'],
      },
      {
        fields: ['battery_id'],
      },
      {
        fields: ['assessor_id'],
      },
      {
        fields: ['assessment_date'],
      },
      {
        fields: ['health_score'],
      },
      {
        fields: ['second_life_suitability'],
      },
      {
        fields: ['recycling_grade'],
      },
    ],
  });

  BatteryHealthReport.associate = (models) => {
    BatteryHealthReport.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
    BatteryHealthReport.belongsTo(models.Actor, {
      foreignKey: 'assessorId',
      as: 'assessor',
    });
    BatteryHealthReport.belongsTo(models.Actor, {
      foreignKey: 'facilityId',
      as: 'facility',
    });
    BatteryHealthReport.belongsTo(models.Actor, {
      foreignKey: 'verifiedBy',
      as: 'verifier',
    });
  };

  return BatteryHealthReport;
};
