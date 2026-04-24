const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const MarketplaceListing = sequelize.define('MarketplaceListing', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    listingId: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'Human-readable listing identifier',
    },
    batteryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    sellerId: {
      type: DataTypes.UUID,
      allowNull: false,
      comment: 'Actor selling the battery',
    },
    listingType: {
      type: DataTypes.ENUM('END_OF_LIFE', 'SECOND_LIFE_ENERGY'),
      allowNull: false,
      comment: 'Type of marketplace listing',
    },

    // Pricing Information
    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      comment: 'Listing price',
    },
    currency: {
      type: DataTypes.ENUM('INR', 'USD', 'EUR'),
      defaultValue: 'INR',
      allowNull: false,
    },
    priceType: {
      type: DataTypes.ENUM('FIXED', 'NEGOTIABLE', 'AUCTION'),
      defaultValue: 'FIXED',
      allowNull: false,
    },
    minimumBid: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      comment: 'Minimum bid for auction listings',
    },

    // Battery Condition & Specifications
    batteryCondition: {
      type: DataTypes.ENUM('EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'DAMAGED'),
      allowNull: false,
      comment: 'Subjective condition assessment',
    },
    remainingCapacity: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Remaining capacity percentage',
    },
    healthScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'AI health score',
    },
    certified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether battery has recent certification',
    },

    // Second-Life Specific Fields
    secondLifeApplication: {
      type: DataTypes.ENUM(
        'SOLAR_STORAGE',
        'TELECOM_BACKUP',
        'EV_CHARGING_BUFFER',
        'MSME_ENERGY_STORAGE',
        'GRID_STABILIZATION',
        'RESIDENTIAL_STORAGE',
        'COMMERCIAL_BACKUP'
      ),
      allowNull: true,
      comment: 'Target application for second-life batteries',
    },
    powerRating: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
      comment: 'Power rating in kW',
    },
    energyCapacity: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
      comment: 'Usable energy capacity in kWh',
    },
    expectedLifespan: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Expected remaining lifespan in years',
    },

    // End-of-Life Specific Fields
    recyclingGrade: {
      type: DataTypes.ENUM('A', 'B', 'C', 'D'),
      allowNull: true,
      comment: 'Recycling grade',
    },
    materialComposition: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Estimated material composition',
    },
    hazardousWaste: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Contains hazardous materials',
    },

    // Location & Logistics
    location: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Current location coordinates and address',
    },
    pickupAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'Whether pickup service is available',
    },
    shippingAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether shipping is available',
    },

    // Listing Details
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      comment: 'Listing title',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Detailed description',
    },
    images: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Array of image URLs',
    },
    documents: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Supporting documents (certificates, reports, etc.)',
    },

    // Status & Lifecycle
    status: {
      type: DataTypes.ENUM('DRAFT', 'ACTIVE', 'PENDING', 'SOLD', 'EXPIRED', 'CANCELLED'),
      defaultValue: 'DRAFT',
      allowNull: false,
    },
    featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether listing is featured',
    },
    priority: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'),
      defaultValue: 'MEDIUM',
      comment: 'Listing priority for display',
    },

    // Timestamps
    listedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'When listing became active',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Listing expiration date',
    },
    soldAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'When listing was sold',
    },

    // Analytics
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of views',
    },
    inquiryCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of inquiries',
    },
    favoriteCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of favorites/bookmarks',
    },

    // Search & Filtering
    tags: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Search tags',
    },

    // Compliance
    eprCompliant: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'EPR compliance verified',
    },

    // Metadata
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Additional listing metadata',
    },
  }, {
    tableName: 'marketplace_listings',
    indexes: [
      {
        unique: true,
        fields: ['listing_id'],
      },
      {
        fields: ['battery_id'],
      },
      {
        fields: ['seller_id'],
      },
      {
        fields: ['listing_type'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['price'],
      },
      {
        fields: ['battery_condition'],
      },
      {
        fields: ['second_life_application'],
      },
      {
        fields: ['location'], // JSON index for location-based search
      },
      {
        fields: ['expires_at'],
      },
      {
        fields: ['created_at'],
      },
    ],
  });

  // Instance methods
  MarketplaceListing.prototype.isActive = function() {
    return this.status === 'ACTIVE' &&
           (!this.expiresAt || this.expiresAt > new Date());
  };

  MarketplaceListing.prototype.markAsSold = function(buyerId) {
    this.status = 'SOLD';
    this.soldAt = new Date();
    this.metadata = { ...this.metadata, buyerId };
  };

  MarketplaceListing.prototype.incrementView = function() {
    this.viewCount += 1;
    return this.save();
  };

  MarketplaceListing.prototype.incrementInquiry = function() {
    this.inquiryCount += 1;
    return this.save();
  };

  // Class methods
  MarketplaceListing.createEndOfLifeListing = async function(listingData) {
    const listingId = `EOL_${Date.now()}`;

    return this.create({
      ...listingData,
      listingId,
      listingType: 'END_OF_LIFE',
      title: listingData.title || `End-of-Life ${listingData.batteryModel || 'EV Battery'}`,
    });
  };

  MarketplaceListing.createSecondLifeListing = async function(listingData) {
    const listingId = `SL_${Date.now()}`;

    return this.create({
      ...listingData,
      listingId,
      listingType: 'SECOND_LIFE_ENERGY',
      title: listingData.title || `Second-Life ${listingData.secondLifeApplication || 'Energy Storage'} Battery`,
    });
  };

  MarketplaceListing.findActiveByType = async function(listingType, filters = {}) {
    const whereClause = {
      status: 'ACTIVE',
      listingType,
      ...filters,
    };

    // Add expiration check
    whereClause[sequelize.Op.or] = [
      { expiresAt: null },
      { expiresAt: { [sequelize.Op.gt]: new Date() } }
    ];

    return this.findAll({
      where: whereClause,
      include: [
        {
          model: sequelize.models.Battery,
          as: 'battery',
          attributes: ['id', 'batteryId', 'model', 'chemistry', 'capacityKwh'],
        },
        {
          model: sequelize.models.Actor,
          as: 'seller',
          attributes: ['id', 'name', 'type', 'location'],
        },
      ],
      order: [
        ['featured', 'DESC'],
        ['priority', 'DESC'],
        ['createdAt', 'DESC'],
      ],
    });
  };

  MarketplaceListing.searchListings = async function(searchParams) {
    const {
      listingType,
      minPrice,
      maxPrice,
      condition,
      application,
      location,
      radius = 50, // km
      query,
      certified,
      eprCompliant,
    } = searchParams;

    const whereClause = {
      status: 'ACTIVE',
    };

    if (listingType) whereClause.listingType = listingType;
    if (minPrice) whereClause.price = { [sequelize.Op.gte]: minPrice };
    if (maxPrice) whereClause.price = { ...whereClause.price, [sequelize.Op.lte]: maxPrice };
    if (condition) whereClause.batteryCondition = condition;
    if (application) whereClause.secondLifeApplication = application;
    if (certified !== undefined) whereClause.certified = certified;
    if (eprCompliant !== undefined) whereClause.eprCompliant = eprCompliant;

    // Text search
    if (query) {
      whereClause[sequelize.Op.or] = [
        { title: { [sequelize.Op.iLike]: `%${query}%` } },
        { description: { [sequelize.Op.iLike]: `%${query}%` } },
        { tags: { [sequelize.Op.contains]: [query] } },
      ];
    }

    // Location-based search (simplified - in production use PostGIS)
    if (location) {
      // This is a simplified location search
      // In production, implement proper geospatial queries
      whereClause.location = {
        [sequelize.Op.ne]: null, // Has location data
      };
    }

    return this.findAll({
      where: whereClause,
      include: [
        {
          model: sequelize.models.Battery,
          as: 'battery',
        },
        {
          model: sequelize.models.Actor,
          as: 'seller',
        },
      ],
      order: [
        ['featured', 'DESC'],
        ['createdAt', 'DESC'],
      ],
      limit: 50, // Pagination would be implemented
    });
  };

  MarketplaceListing.getMarketAnalytics = async function(listingType = null) {
    const whereClause = listingType ? { listingType } : {};

    const [analytics] = await this.sequelize.query(`
      SELECT
        COUNT(*) as total_listings,
        COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) as active_listings,
        AVG(price) as avg_price,
        MIN(price) as min_price,
        MAX(price) as max_price,
        COUNT(CASE WHEN sold_at IS NOT NULL THEN 1 END) as sold_count,
        AVG(CASE WHEN sold_at IS NOT NULL THEN price END) as avg_sold_price
      FROM marketplace_listings
      WHERE ${listingType ? `listing_type = '${listingType}' AND ` : ''} created_at >= CURRENT_DATE - INTERVAL '30 days'
    `, { type: sequelize.QueryTypes.SELECT });

    return analytics;
  };

  MarketplaceListing.associate = (models) => {
    MarketplaceListing.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
    MarketplaceListing.belongsTo(models.Actor, {
      foreignKey: 'sellerId',
      as: 'seller',
    });
  };

  return MarketplaceListing;
};
