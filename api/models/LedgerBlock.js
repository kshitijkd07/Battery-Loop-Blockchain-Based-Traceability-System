const { DataTypes } = require('sequelize');
const crypto = require('crypto');

module.exports = (sequelize) => {
  const LedgerBlock = sequelize.define('LedgerBlock', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    blockId: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      unique: true,
      allowNull: false,
      comment: 'Sequential block number',
    },
    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
    batteryId: {
      type: DataTypes.UUID,
      allowNull: false,
      comment: 'Battery this block relates to',
    },
    eventType: {
      type: DataTypes.ENUM(
        'BATTERY_REGISTRATION',
        'HEALTH_ASSESSMENT',
        'COLLECTION_EVENT',
        'REFURBISHMENT_START',
        'REFURBISHMENT_COMPLETE',
        'RECYCLING_START',
        'RECYCLING_COMPLETE',
        'SECOND_LIFE_DEPLOYMENT',
        'OWNERSHIP_TRANSFER',
        'MARKETPLACE_LISTING',
        'MARKETPLACE_SALE',
        'COMPLIANCE_REPORT',
        'DISPOSAL'
      ),
      allowNull: false,
    },
    eventPayload: {
      type: DataTypes.JSON,
      allowNull: false,
      comment: 'Complete event data payload',
    },
    prevHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
      comment: 'SHA-256 hash of previous block',
    },
    currentHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      comment: 'SHA-256 hash of current block',
    },
    actorId: {
      type: DataTypes.UUID,
      allowNull: false,
      comment: 'Actor who created this block',
    },
    actorSignature: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'Digital signature of the actor',
    },
    nonce: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Proof-of-work nonce (simplified)',
    },
    isValid: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'Block validity status',
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'When this block was verified',
    },
    transactionId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: 'External transaction ID for audit',
    },
  }, {
    tableName: 'ledger_blocks',
    indexes: [
      {
        unique: true,
        fields: ['block_id'],
      },
      {
        fields: ['battery_id'],
      },
      {
        fields: ['event_type'],
      },
      {
        fields: ['actor_id'],
      },
      {
        fields: ['current_hash'],
      },
      {
        fields: ['timestamp'],
      },
    ],
  });

  // Instance methods
  LedgerBlock.prototype.calculateHash = function() {
    const data = {
      blockId: this.blockId,
      timestamp: this.timestamp.toISOString(),
      batteryId: this.batteryId,
      eventType: this.eventType,
      eventPayload: JSON.stringify(this.eventPayload),
      prevHash: this.prevHash || '',
      actorId: this.actorId,
      nonce: this.nonce,
    };

    const dataString = JSON.stringify(data);
    return crypto.createHash('sha256').update(dataString).digest('hex');
  };

  LedgerBlock.prototype.verifyHash = function() {
    const calculatedHash = this.calculateHash();
    return calculatedHash === this.currentHash;
  };

  LedgerBlock.prototype.sign = function(privateKey) {
    // Simplified signature for demo - in production use proper key management
    const signData = this.currentHash + this.timestamp.toISOString();
    this.actorSignature = crypto.createHash('sha256').update(signData).digest('hex');
  };

  LedgerBlock.prototype.verifySignature = function(publicKey) {
    // Simplified verification for demo
    const expectedSignData = this.currentHash + this.timestamp.toISOString();
    const expectedSignature = crypto.createHash('sha256').update(expectedSignData).digest('hex');
    return expectedSignature === this.actorSignature;
  };

  // Class methods
  LedgerBlock.createBlock = async function(batteryId, eventType, eventPayload, actorId) {
    // Get the next block ID
    const lastBlock = await this.findOne({
      order: [['blockId', 'DESC']],
    });

    const blockId = lastBlock ? lastBlock.blockId + 1 : 1;
    const prevHash = lastBlock ? lastBlock.currentHash : 'GENESIS_BLOCK_HASH';

    // Create block instance
    const block = this.build({
      blockId,
      batteryId,
      eventType,
      eventPayload,
      prevHash,
      actorId,
      // Initialize with temporary hash
      currentHash: '',
    });

    // Calculate actual hash
    block.currentHash = block.calculateHash();

    // Sign the block
    block.sign('demo-private-key'); // In production, use actual private key

    return block;
  };

  LedgerBlock.verifyChain = async function(batteryId) {
    const blocks = await this.findAll({
      where: { batteryId },
      order: [['blockId', 'ASC']],
    });

    if (blocks.length === 0) return true;

    // Verify genesis block (first block)
    if (!blocks[0].verifyHash()) {
      console.error(`Block ${blocks[0].blockId} hash verification failed`);
      return false;
    }

    // Verify chain integrity
    for (let i = 1; i < blocks.length; i++) {
      const currentBlock = blocks[i];
      const prevBlock = blocks[i - 1];

      // Check if previous hash matches
      if (currentBlock.prevHash !== prevBlock.currentHash) {
        console.error(`Block ${currentBlock.blockId} previous hash mismatch`);
        return false;
      }

      // Check if current block hash is valid
      if (!currentBlock.verifyHash()) {
        console.error(`Block ${currentBlock.blockId} hash verification failed`);
        return false;
      }
    }

    return true;
  };

  LedgerBlock.getChainForBattery = async function(batteryId) {
    const blocks = await this.findAll({
      where: { batteryId },
      order: [['blockId', 'ASC']],
      include: [{
        model: sequelize.models.Actor,
        as: 'actor',
        attributes: ['id', 'name', 'type'],
      }],
    });

    return blocks;
  };

  LedgerBlock.associate = (models) => {
    LedgerBlock.belongsTo(models.Battery, {
      foreignKey: 'batteryId',
      as: 'battery',
    });
    LedgerBlock.belongsTo(models.Actor, {
      foreignKey: 'actorId',
      as: 'actor',
    });
  };

  return LedgerBlock;
};
