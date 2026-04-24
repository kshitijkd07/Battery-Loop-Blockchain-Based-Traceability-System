const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

// Test database connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ B-LOOP Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

// Import models
const Battery = require('./Battery');
const BatteryRegistration = require('./BatteryRegistration');
const BatteryHealthReport = require('./BatteryHealthReport');
const RefurbishmentProcess = require('./RefurbishmentProcess');
const RecyclingProcess = require('./RecyclingProcess');
const SecondLifeDeployment = require('./SecondLifeDeployment');
const LedgerBlock = require('./LedgerBlock');
const DigitalPassport = require('./DigitalPassport');
const MarketplaceListing = require('./MarketplaceListing');
const ComplianceReport = require('./ComplianceReport');
const Actor = require('./Actor');
const QRCode = require('./QRCode');

// Initialize models
const models = {
  Battery: Battery(sequelize),
  BatteryRegistration: BatteryRegistration(sequelize),
  BatteryHealthReport: BatteryHealthReport(sequelize),
  RefurbishmentProcess: RefurbishmentProcess(sequelize),
  RecyclingProcess: RecyclingProcess(sequelize),
  SecondLifeDeployment: SecondLifeDeployment(sequelize),
  LedgerBlock: LedgerBlock(sequelize),
  DigitalPassport: DigitalPassport(sequelize),
  MarketplaceListing: MarketplaceListing(sequelize),
  ComplianceReport: ComplianceReport(sequelize),
  Actor: Actor(sequelize),
  QRCode: QRCode(sequelize),
  sequelize,
  Sequelize,
};

// Define associations
Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

// Sync database (create tables)
const syncDB = async () => {
  try {
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('✅ Database synchronized successfully');
  } catch (error) {
    console.error('❌ Database synchronization failed:', error);
  }
};

module.exports = {
  ...models,
  connectDB,
  syncDB,
};


