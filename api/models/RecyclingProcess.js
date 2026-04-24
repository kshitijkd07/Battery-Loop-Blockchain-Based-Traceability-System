const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const RecyclingProcess = sequelize.define('RecyclingProcess', {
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
    recyclerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    completionDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Recycling Method
    recyclingMethod: {
      type: DataTypes.ENUM('HYDROMETALLURGY', 'PYROMETALLURGY', 'MECHANICAL', 'DIRECT_RECYCLE'),
      allowNull: false,
    },

    // Materials Recovered
    materialRecovered: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Materials recovered with quantities',
    },
    recoveryEfficiency: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Recovery efficiency percentage',
    },

    // Environmental Impact
    energyUsed: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
      comment: 'Energy used in kWh',
    },
    emissions: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
      comment: 'CO2 emissions in kg',
    },

    // Costs
    processingCost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    materialValue: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },

    // Compliance
    eprCompliant: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    certificateIssued: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    status: {
      type: DataTypes.ENUM('INITIATED', 'IN_PROGRESS', 'COMPLETED', 'FAILED'),
      defaultValue: 'INITIATED',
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
    tableName: 'recycling_processes',
    indexes: [
      { unique: true, fields: ['process_id'] },
      { fields: ['battery_id'] },
      { fields: ['recycler_id'] },
      { fields: ['status'] },
    ],
  });

  RecyclingProcess.associate = (models) => {
    RecyclingProcess.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
    RecyclingProcess.belongsTo(models.Actor, {
      foreignKey: 'recyclerId',
      as: 'recycler',
    });
  };

  return RecyclingProcess;
};
