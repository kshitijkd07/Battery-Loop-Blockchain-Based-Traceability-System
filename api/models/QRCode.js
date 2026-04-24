const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const QRCode = sequelize.define('QRCode', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    qrId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
    },
    batteryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    qrData: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'QR code data payload',
    },
    qrImageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'URL to QR code image',
    },
    shortUrl: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: 'Short URL for easy access',
    },

    // Usage tracking
    scanCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    lastScanned: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Status
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE', 'REVOKED'),
      defaultValue: 'ACTIVE',
    },

    // Metadata
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  }, {
    tableName: 'qr_codes',
    indexes: [
      { unique: true, fields: ['qr_id'] },
      { fields: ['battery_id'] },
      { fields: ['status'] },
      { fields: ['short_url'] },
    ],
  });

  QRCode.associate = (models) => {
    QRCode.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
  };

  return QRCode;
};
