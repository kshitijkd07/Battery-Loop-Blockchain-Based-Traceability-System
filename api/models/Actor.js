const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Actor = sequelize.define('Actor', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    actorId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'Human-readable actor identifier',
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(
        'OEM',
        'EV_OWNER',
        'SERVICE_CENTER',
        'COLLECTION_CENTER',
        'DIAGNOSTIC_CENTER',
        'REFURBISHER',
        'RECYCLER',
        'SECOND_LIFE_BUYER',
        'REGULATOR',
        'CERTIFICATION_BODY'
      ),
      allowNull: false,
    },

    // Contact Information
    email: {
      type: DataTypes.STRING(150),
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },

    // Address Information
    address: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Structured address information',
    },
    location: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'GPS coordinates and location data',
    },

    // Business Information
    registrationNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Business registration/GST number',
    },
    taxId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Tax identification number',
    },
    industry: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    // Certification & Compliance
    certifications: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'List of certifications and accreditations',
    },
    complianceStatus: {
      type: DataTypes.ENUM('VERIFIED', 'PENDING', 'SUSPENDED', 'REVOKED'),
      defaultValue: 'PENDING',
      allowNull: false,
    },
    eprRegistration: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'EPR registration status',
    },

    // Operational Data
    operatingHours: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Operating hours and availability',
    },
    serviceRadius: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Service radius in kilometers',
    },
    capabilities: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Services/capabilities offered',
    },

    // Performance Metrics
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      comment: 'Average rating (0-5)',
    },
    totalTransactions: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Total number of transactions',
    },
    successRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Transaction success rate percentage',
    },

    // Account Status
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED'),
      defaultValue: 'ACTIVE',
      allowNull: false,
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    suspendedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    suspensionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // Digital Identity
    publicKey: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Public key for digital signatures',
    },
    digitalCertificate: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Digital certificate data',
    },

    // Preferences & Settings
    notificationPreferences: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Notification preferences',
    },
    language: {
      type: DataTypes.STRING(10),
      defaultValue: 'en',
      comment: 'Preferred language',
    },

    // Audit Fields
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'User who created this actor',
    },
    approvedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'User who approved this actor',
    },

    // Metadata
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Additional actor metadata',
    },
  }, {
    tableName: 'actors',
    indexes: [
      {
        unique: true,
        fields: ['actor_id'],
      },
      {
        fields: ['type'],
      },
      {
        fields: ['email'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['compliance_status'],
      },
      {
        fields: ['location'], // JSON index for geospatial queries
      },
      {
        fields: ['rating'],
      },
      {
        fields: ['location'], // JSON index for geospatial queries
      },
    ],
  });

  // Instance methods
  Actor.prototype.isVerified = function() {
    return this.complianceStatus === 'VERIFIED' && this.status === 'ACTIVE';
  };

  Actor.prototype.canPerformTransaction = function() {
    return this.isVerified() && !this.suspendedAt;
  };

  Actor.prototype.suspend = function(reason) {
    this.status = 'SUSPENDED';
    this.suspendedAt = new Date();
    this.suspensionReason = reason;
  };

  Actor.prototype.reactivate = function() {
    this.status = 'ACTIVE';
    this.suspendedAt = null;
    this.suspensionReason = null;
  };

  Actor.prototype.updateRating = function(newRating) {
    const currentTotal = this.totalTransactions * (this.rating || 0);
    this.totalTransactions += 1;
    this.rating = (currentTotal + newRating) / this.totalTransactions;
  };

  // Class methods
  Actor.findByType = function(type, filters = {}) {
    return this.findAll({
      where: {
        type,
        status: 'ACTIVE',
        ...filters,
      },
      order: [
        ['rating', 'DESC'],
        ['totalTransactions', 'DESC'],
      ],
    });
  };

  Actor.findNearby = function(latitude, longitude, radius = 50, type = null) {
    // Simplified geospatial query - in production use PostGIS or similar
    const whereClause = {
      status: 'ACTIVE',
      location: {
        [sequelize.Op.ne]: null,
      },
    };

    if (type) whereClause.type = type;

    return this.findAll({
      where: whereClause,
      // In production, add proper distance calculation
      order: [['rating', 'DESC']],
      limit: 20,
    });
  };

  Actor.getComplianceStats = async function() {
    const [stats] = await this.sequelize.query(`
      SELECT
        type,
        COUNT(*) as total,
        COUNT(CASE WHEN compliance_status = 'VERIFIED' THEN 1 END) as verified,
        COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) as active,
        AVG(rating) as avg_rating
      FROM actors
      GROUP BY type
    `, { type: this.sequelize.QueryTypes.SELECT });

    return stats;
  };

  Actor.getTopPerformers = function(type, limit = 10) {
    return this.findAll({
      where: {
        type,
        status: 'ACTIVE',
        complianceStatus: 'VERIFIED',
      },
      order: [
        ['rating', 'DESC'],
        ['totalTransactions', 'DESC'],
      ],
      limit,
    });
  };

  // Specialized finder methods for B-LOOP ecosystem
  Actor.findOEMs = function() {
    return this.findByType('OEM');
  };

  Actor.findCollectionCenters = function(location = null, radius = 50) {
    if (location) {
      return this.findNearby(location.latitude, location.longitude, radius, 'COLLECTION_CENTER');
    }
    return this.findByType('COLLECTION_CENTER');
  };

  Actor.findRecyclers = function() {
    return this.findByType('RECYCLER');
  };

  Actor.findDiagnosticCenters = function() {
    return this.findByType('DIAGNOSTIC_CENTER');
  };

  Actor.findSecondLifeBuyers = function() {
    return this.findByType('SECOND_LIFE_BUYER');
  };

  // Association definitions will be added when all models are loaded
  Actor.associate = (models) => {
    // OEM relationships
    Actor.hasMany(models.Battery, {
      foreignKey: 'oemId',
      as: 'manufacturedBatteries',
    });

    // Service provider relationships
    Actor.hasMany(models.BatteryRegistration, {
      foreignKey: 'collectorId',
      as: 'collectedBatteries',
    });
    Actor.hasMany(models.BatteryHealthReport, {
      foreignKey: 'assessorId',
      as: 'assessedBatteries',
    });
    Actor.hasMany(models.RefurbishmentProcess, {
      foreignKey: 'refurbisherId',
      as: 'refurbishedBatteries',
    });
    Actor.hasMany(models.RecyclingProcess, {
      foreignKey: 'recyclerId',
      as: 'recycledBatteries',
    });

    // Marketplace relationships
    Actor.hasMany(models.MarketplaceListing, {
      foreignKey: 'sellerId',
      as: 'marketplaceListings',
    });

    // Compliance relationships
    Actor.hasMany(models.ComplianceReport, {
      foreignKey: 'oemId',
      as: 'complianceReports',
    });

    // Ledger relationships
    Actor.hasMany(models.LedgerBlock, {
      foreignKey: 'actorId',
      as: 'ledgerBlocks',
    });
  };

  return Actor;
};
