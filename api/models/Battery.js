const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Battery = sequelize.define('Battery', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    batteryId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'Globally unique battery identifier (e.g., BATT-2025-001)',
    },
    oemId: {
      type: DataTypes.UUID,
      allowNull: false,
      comment: 'Original Equipment Manufacturer ID',
    },
    model: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'Battery model name',
    },
    chemistry: {
      type: DataTypes.ENUM('LFP', 'NMC', 'NCA', 'LCO', 'LMO'),
      allowNull: false,
      comment: 'Battery chemistry type',
    },
    capacityKwh: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      comment: 'Nominal capacity in kWh',
    },
    voltageV: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      comment: 'Nominal voltage in volts',
    },
    weightKg: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: true,
      comment: 'Battery weight in kg',
    },
    dimensions: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Battery dimensions (length, width, height in mm)',
    },
    manufacturingDate: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: 'Date of manufacture',
    },
    warrantyYears: {
      type: DataTypes.INTEGER,
      defaultValue: 8,
      comment: 'Warranty period in years',
    },
    currentStatus: {
      type: DataTypes.ENUM(
        'MANUFACTURED',
        'IN_USE',
        'COLLECTED',
        'GRADING',
        'SECOND_LIFE_READY',
        'RECYCLING_READY',
        'REFURBISHING',
        'DEPLOYED_SECOND_LIFE',
        'RECYCLED',
        'DISPOSED'
      ),
      defaultValue: 'MANUFACTURED',
      allowNull: false,
    },
    currentOwner: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'Current owner/actor ID',
    },
    location: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Current location coordinates and address',
    },
    healthMetrics: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Latest health assessment data',
    },
    blockchainVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether this battery is verified on blockchain',
    },
    eprCompliant: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'EPR compliance status',
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Additional metadata',
    },
  }, {
    tableName: 'batteries',
    indexes: [
      {
        unique: true,
        fields: ['battery_id'],
      },
      {
        fields: ['oem_id'],
      },
      {
        fields: ['current_status'],
      },
      {
        fields: ['current_owner'],
      },
    ],
  });

  Battery.associate = (models) => {
    Battery.belongsTo(models.Actor, {
      foreignKey: 'oemId',
      as: 'oem',
    });
    Battery.belongsTo(models.Actor, {
      foreignKey: 'currentOwner',
      as: 'owner',
    });
    Battery.hasMany(models.BatteryRegistration, {
      foreignKey: 'batteryId',
      as: 'registrations',
    });
    Battery.hasMany(models.BatteryHealthReport, {
      foreignKey: 'batteryId',
      as: 'healthReports',
    });
    Battery.hasMany(models.RefurbishmentProcess, {
      foreignKey: 'batteryId',
      as: 'refurbishmentProcesses',
    });
    Battery.hasMany(models.RecyclingProcess, {
      foreignKey: 'batteryId',
      as: 'recyclingProcesses',
    });
    Battery.hasMany(models.SecondLifeDeployment, {
      foreignKey: 'batteryId',
      as: 'secondLifeDeployments',
    });
    Battery.hasOne(models.DigitalPassport, {
      foreignKey: 'batteryId',
      as: 'digitalPassport',
    });
    Battery.hasMany(models.MarketplaceListing, {
      foreignKey: 'batteryId',
      as: 'marketplaceListings',
    });
    Battery.hasMany(models.LedgerBlock, {
      foreignKey: 'batteryId',
      as: 'ledgerBlocks',
    });
  };

  return Battery;
};
