const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const RefurbishmentProcess = sequelize.define('RefurbishmentProcess', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    batteryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    processId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
    },
    refurbisherId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // Process Details
    processType: {
      type: DataTypes.ENUM('CELL_REPLACEMENT', 'MODULE_REBALANCING', 'BMS_UPGRADE', 'FULL_REFURBISHMENT'),
      allowNull: false,
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    estimatedCompletionDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    actualCompletionDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Quality Before/After
    preRefurbishmentHealth: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    postRefurbishmentHealth: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    // Components Replaced/Upgraded
    componentsReplaced: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    upgradesPerformed: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    // Quality Control
    qualityChecks: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    certificationObtained: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    // Costs
    laborCost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    partsCost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    totalCost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },

    // Status and Results
    status: {
      type: DataTypes.ENUM('INITIATED', 'IN_PROGRESS', 'QUALITY_CHECK', 'COMPLETED', 'FAILED'),
      defaultValue: 'INITIATED',
    },
    success: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },

    // Documentation
    reports: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    images: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  }, {
    tableName: 'refurbishment_processes',
    indexes: [
      { unique: true, fields: ['process_id'] },
      { fields: ['battery_id'] },
      { fields: ['refurbisher_id'] },
      { fields: ['status'] },
      { fields: ['start_date'] },
    ],
  });

  RefurbishmentProcess.associate = (models) => {
    RefurbishmentProcess.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
    RefurbishmentProcess.belongsTo(models.Actor, {
      foreignKey: 'refurbisherId',
      as: 'refurbisher',
    });
  };

  return RefurbishmentProcess;
};
