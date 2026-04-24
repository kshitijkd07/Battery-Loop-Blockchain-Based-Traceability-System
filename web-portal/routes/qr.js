const express = require('express');
const router = express.Router();

// QR code generation and lookup routes
router.get('/generate/:productId', (req, res) => {
  const { productId } = req.params;
  const qrCode = `AYURCHAIN_${productId}_${Date.now()}`;
  
  res.json({
    success: true,
    data: {
      qrCode,
      productId,
      generatedAt: new Date().toISOString()
    }
  });
});

router.get('/lookup/:qrCode', (req, res) => {
  const { qrCode } = req.params;
  
  // Mock response for demonstration
  if (qrCode === 'AYURCHAIN_ASH20241015_1734567890' || qrCode === 'demo') {
    res.json({
      success: true,
      data: {
        id: 'PROV_001',
        productId: 'PROD_001',
        qrCode: qrCode,
        productName: 'Ashwagandha Powder - Premium Grade',
        batchNumber: 'ASH20241015',
        status: 'ACTIVE',
        found: true
      }
    });
  } else {
    res.status(404).json({
      success: false,
      message: 'Product not found',
      found: false
    });
  }
});

module.exports = router;






