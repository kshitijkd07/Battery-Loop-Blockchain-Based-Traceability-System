const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SecondLifeDeployment = sequelize.define('SecondLifeDeployment', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    batteryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    deploymentId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
    },
    buyerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // Deployment Details
    application: {
      type: DataTypes.ENUM(
        'SOLAR_STORAGE',
        'TELECOM_BACKUP',
        'EV_CHARGING_BUFFER',
        'MSME_ENERGY_STORAGE',
        'GRID_STABILIZATION',
        'RESIDENTIAL_STORAGE',
        'COMMERCIAL_BACKUP'
      ),
      allowNull: false,
    },
    deploymentDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    location: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    // Performance Data
    initialCapacity: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
    },
    currentCapacity: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
    },
    cyclesCompleted: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    // Monitoring
    monitoringSystem: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    performanceData: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    // Contract Details
    contractValue: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    warrantyPeriod: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Warranty period in months',
    },

    status: {
      type: DataTypes.ENUM('DEPLOYED', 'ACTIVE', 'MAINTENANCE', 'DECOMMISSIONED'),
      defaultValue: 'DEPLOYED',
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
    tableName: 'second_life_deployments',
    indexes: [
      { unique: true, fields: ['deployment_id'] },
      { fields: ['battery_id'] },
      { fields: ['buyer_id'] },
      { fields: ['application'] },
      { fields: ['status'] },
    ],
  });

  SecondLifeDeployment.associate = (models) => {
    SecondLifeDeployment.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
    SecondLifeDeployment.belongsTo(models.Actor, {
      foreignKey: 'buyerId',
      as: 'buyer',
    });
  };

  return SecondLifeDeployment;
};
