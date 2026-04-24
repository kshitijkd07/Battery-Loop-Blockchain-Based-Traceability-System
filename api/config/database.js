const { Sequelize } = require('sequelize');
const path = require('path');

// Determine if we're running on Supabase or locally
const isSupabase = process.env.SUPABASE_URL || process.env.DATABASE_URL;

let sequelize;

if (isSupabase || process.env.NODE_ENV === 'production') {
  // Production: PostgreSQL on Supabase
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    protocol: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    define: {
      timestamps: true,
      underscored: true,
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });
} else {
  // Development: SQLite
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../database/bloop.db'),
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    define: {
      timestamps: true,
      underscored: true,
    },
  });
}

// Test database connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    const dialect = sequelize.getDialect();
    console.log(`✅ ${dialect.toUpperCase()} Database connected successfully`);
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

module.exports = sequelize;
module.exports.connectDB = connectDB;


