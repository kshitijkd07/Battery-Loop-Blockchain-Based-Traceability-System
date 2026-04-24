const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BatteryRegistration = sequelize.define('BatteryRegistration', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    batteryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    registrationId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'Unique registration identifier',
    },
    collectorId: {
      type: DataTypes.UUID,
      allowNull: false,
      comment: 'Collection center or service center ID',
    },
    evOwnerId: {
      type: DataTypes.UUID,
      allowNull: false,
      comment: 'EV owner ID',
    },
    registrationType: {
      type: DataTypes.ENUM('INITIAL_REGISTRATION', 'COLLECTION_EVENT', 'TRANSFER'),
      defaultValue: 'INITIAL_REGISTRATION',
      allowNull: false,
    },

    // Collection Details
    collectionDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    collectionLocation: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'GPS coordinates and address of collection',
    },
    collectionMethod: {
      type: DataTypes.ENUM('DROP_OFF', 'PICKUP', 'SERVICE_CENTER'),
      defaultValue: 'DROP_OFF',
      allowNull: false,
    },

    // Battery Condition at Collection
    condition: {
      type: DataTypes.ENUM('EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'DAMAGED'),
      allowNull: false,
    },
    estimatedCapacity: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Estimated remaining capacity percentage',
    },

    // Documentation
    documents: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Supporting documents (receipts, photos, etc.)',
    },
    warrantyInfo: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Warranty and ownership information',
    },

    // Verification
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether registration is verified',
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Status
    status: {
      type: DataTypes.ENUM('REGISTERED', 'VERIFIED', 'PROCESSING', 'COMPLETED', 'REJECTED'),
      defaultValue: 'REGISTERED',
      allowNull: false,
    },

    // EPR Compliance
    eprEligible: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'Eligible for EPR compliance tracking',
    },

    // Notes and metadata
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  }, {
    tableName: 'battery_registrations',
    indexes: [
      {
        unique: true,
        fields: ['registration_id'],
      },
      {
        fields: ['battery_id'],
      },
      {
        fields: ['collector_id'],
      },
      {
        fields: ['ev_owner_id'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['collection_date'],
      },
    ],
  });

  BatteryRegistration.associate = (models) => {
    BatteryRegistration.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
    BatteryRegistration.belongsTo(models.Actor, {
      foreignKey: 'collectorId',
      as: 'collector',
    });
    BatteryRegistration.belongsTo(models.Actor, {
      foreignKey: 'evOwnerId',
      as: 'evOwner',
    });
    BatteryRegistration.belongsTo(models.Actor, {
      foreignKey: 'verifiedBy',
      as: 'verifier',
    });
  };

  return BatteryRegistration;
};
