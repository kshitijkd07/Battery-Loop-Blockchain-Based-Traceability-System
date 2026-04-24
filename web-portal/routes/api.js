const express = require('express');
const router = express.Router();

// Proxy API calls to the main API server
const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'web-portal-api-proxy',
    timestamp: new Date().toISOString()
  });
});

// Debug endpoint to see what the browser sends
router.post('/debug', (req, res) => {
  console.log('🔍 [DEBUG] Received request:');
  console.log('🔍 [DEBUG] Method:', req.method);
  console.log('🔍 [DEBUG] URL:', req.url);
  console.log('🔍 [DEBUG] Headers:', req.headers);
  console.log('🔍 [DEBUG] Raw body:', req.rawBody);
  console.log('🔍 [DEBUG] Parsed body:', req.body);
  console.log('🔍 [DEBUG] Body type:', typeof req.body);

  // Check for specific battery registration fields
  if (req.body && typeof req.body === 'object') {
    console.log('🔍 [DEBUG] Battery fields check:');
    console.log('🔍 [DEBUG] batteryId:', req.body.batteryId, 'type:', typeof req.body.batteryId);
    console.log('🔍 [DEBUG] oemId:', req.body.oemId, 'type:', typeof req.body.oemId);
    console.log('🔍 [DEBUG] model:', req.body.model, 'type:', typeof req.body.model);
    console.log('🔍 [DEBUG] chemistry:', req.body.chemistry, 'type:', typeof req.body.chemistry);
    console.log('🔍 [DEBUG] capacityKwh:', req.body.capacityKwh, 'type:', typeof req.body.capacityKwh);
    console.log('🔍 [DEBUG] voltageV:', req.body.voltageV, 'type:', typeof req.body.voltageV);
    console.log('🔍 [DEBUG] manufacturingDate:', req.body.manufacturingDate, 'type:', typeof req.body.manufacturingDate);
  }

  res.json({
    method: req.method,
    url: req.url,
    headers: req.headers,
    rawBody: req.rawBody,
    parsedBody: req.body,
    bodyType: typeof req.body,
    timestamp: new Date().toISOString()
  });
});

// Handle OPTIONS requests for CORS preflight
router.options('*', (req, res) => {
  console.log(`🔄 [PROXY] OPTIONS ${req.originalUrl} - CORS preflight`);
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  res.sendStatus(200);
});

// Proxy all other requests to the main API
router.use('*', async (req, res) => {
  console.log(`🔄 [PROXY] ${req.method} ${req.originalUrl} - Starting proxy request`);
  console.log(`🔄 [PROXY] Raw body:`, req.rawBody);
  console.log(`🔄 [PROXY] Parsed body:`, req.body);
  console.log(`🔄 [PROXY] Body type:`, typeof req.body);
  console.log(`🔄 [PROXY] Content-Type:`, req.headers['content-type']);
  console.log(`🔄 [PROXY] Content-Length:`, req.headers['content-length']);
  console.log(`🔄 [PROXY] All headers:`, req.headers);

  try {
    const url = API_BASE_URL + req.originalUrl;
    console.log(`🔄 [PROXY] Forwarding to: ${url}`);

    // Prepare headers
    const headers = {
      'Accept': req.headers['accept'] || 'application/json',
      'User-Agent': req.headers['user-agent'] || 'Web-Portal-Proxy/1.0'
    };

    // Only set Content-Type if we have a body
    if (req.headers['content-type']) {
      headers['Content-Type'] = req.headers['content-type'];
    }

    // Prepare request options
    const requestOptions = {
      method: req.method,
      headers: headers
    };

    // Add body for non-GET/HEAD requests
    if (!['GET', 'HEAD'].includes(req.method) && req.body && Object.keys(req.body).length > 0) {
      requestOptions.body = JSON.stringify(req.body);
      console.log(`🔄 [PROXY] Sending body:`, requestOptions.body);
    }

    console.log(`🔄 [PROXY] Final request options:`, {
      method: requestOptions.method,
      headers: requestOptions.headers,
      hasBody: !!requestOptions.body
    });

    // Forward the request to the main API server
    console.log(`🔄 [PROXY] Making fetch request...`);
    const response = await fetch(url, requestOptions);
    console.log(`✅ [PROXY] Response status:`, response.status);

    let data;
    try {
      data = await response.json();
      console.log(`✅ [PROXY] Response data:`, data);
    } catch (jsonError) {
      console.log(`⚠️ [PROXY] Response is not JSON, getting text instead`);
      data = { error: 'Non-JSON response', text: await response.text() };
      console.log(`✅ [PROXY] Response text:`, data.text);
    }

    // Forward the response
    console.log(`✅ [PROXY] Forwarding response with status:`, response.status);
    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] API proxy error:', error);
    console.error('❌ [PROXY] Error stack:', error.stack);
    res.status(500).json({
      error: 'API Proxy Error',
      message: 'Failed to register battery',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Marketplace listings
router.get('/marketplace/listings', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Getting marketplace listings, query:', req.query);

    const apiUrl = `${API_BASE_URL}/api/marketplace/listings${req.url.split('/listings')[1] || ''}`;
    console.log('🔄 [PROXY] Forwarding to:', apiUrl);

    const response = await fetch(apiUrl, {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    const data = await response.json();
    console.log('✅ [PROXY] Marketplace listings response:', data.success ? `${data.data.length} listings` : 'Error');

    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] Marketplace listings error:', error);
    res.status(500).json({
      error: 'API Proxy Error',
      message: 'Failed to get marketplace listings',
      details: error.message
    });
  }
});

// Create marketplace listing
router.post('/marketplace/list', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Creating marketplace listing:', req.body);

    const apiUrl = `${API_BASE_URL}/api/marketplace/list`;
    console.log('🔄 [PROXY] Forwarding to:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();
    console.log('✅ [PROXY] Create listing response:', data);

    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] Create listing error:', error);
    res.status(500).json({
      error: 'API Proxy Error',
      message: 'Failed to create marketplace listing',
      details: error.message
    });
  }
});

// Request custody transfer
router.post('/marketplace/:id/request', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Requesting custody transfer for listing:', req.params.id, req.body);

    const apiUrl = `${API_BASE_URL}/api/marketplace/${req.params.id}/request`;
    console.log('🔄 [PROXY] Forwarding to:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();
    console.log('✅ [PROXY] Custody request response:', data);

    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] Custody request error:', error);
    res.status(500).json({
      error: 'API Proxy Error',
      message: 'Failed to request custody transfer',
      details: error.message
    });
  }
});

// Supply Chain Transfer Endpoints
router.post('/batteries/:id/transfer-to-company', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Transferring battery to company:', req.params.id, req.body);

    const apiUrl = `${API_BASE_URL}/api/batteries/${req.params.id}/transfer-to-company`;
    console.log('🔄 [PROXY] Forwarding to:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();
    console.log('✅ [PROXY] Transfer to company response:', data);

    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] Transfer to company error:', error);
    res.status(500).json({
      error: 'API Proxy Error',
      message: 'Failed to transfer battery to company',
      details: error.message
    });
  }
});

router.post('/batteries/:id/transfer-to-customer', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Transferring battery to customer:', req.params.id, req.body);

    const apiUrl = `${API_BASE_URL}/api/batteries/${req.params.id}/transfer-to-customer`;
    console.log('🔄 [PROXY] Forwarding to:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();
    console.log('✅ [PROXY] Transfer to customer response:', data);

    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] Transfer to customer error:', error);
    res.status(500).json({
      error: 'API Proxy Error',
      message: 'Failed to transfer battery to customer',
      details: error.message
    });
  }
});

router.get('/batteries/:id/supply-chain', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Getting supply chain for battery:', req.params.id);

    const apiUrl = `${API_BASE_URL}/api/batteries/${req.params.id}/supply-chain`;
    console.log('🔄 [PROXY] Forwarding to:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    const data = await response.json();
    console.log('✅ [PROXY] Supply chain response:', data);

    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] Supply chain error:', error);
    res.status(500).json({
      error: 'API Proxy Error',
      message: 'Failed to get supply chain history',
      details: error.message
    });
  }
});

// Get all batteries
router.get('/batteries', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Getting all batteries, query:', req.query);
    const queryString = new URLSearchParams(req.query).toString();
    const apiUrl = `${API_BASE_URL}/api/batteries${queryString ? '?' + queryString : ''}`;
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] API proxy error for batteries:', error);
    res.status(500).json({ error: 'API Proxy Error', message: 'Failed to get batteries', details: error.message });
  }
});

// Get battery passport
router.get('/passports/:shortCode', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Getting passport for short code:', req.params.shortCode);
    const apiUrl = `${API_BASE_URL}/api/passports/${req.params.shortCode}`;
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] API proxy error for passport:', error);
    res.status(500).json({ error: 'API Proxy Error', message: 'Failed to get passport', details: error.message });
  }
});

// Also support the old endpoint for backward compatibility
router.get('/batteries/passport/:code', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Getting passport for code (legacy):', req.params.code);
    const apiUrl = `${API_BASE_URL}/api/passports/${req.params.code}`;
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] API proxy error for passport (legacy):', error);
    res.status(500).json({ error: 'API Proxy Error', message: 'Failed to get passport', details: error.message });
  }
});

// Search by batch ID - return all batteries in batch
router.get('/batches/:batchId', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Getting batch information for:', req.params.batchId);
    const apiUrl = `${API_BASE_URL}/api/passports/${req.params.batchId}`;
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] API proxy error for batch:', error);
    res.status(500).json({ error: 'API Proxy Error', message: 'Failed to get batch information', details: error.message });
  }
});

// Get all actors
router.get('/actors', async (req, res) => {
  try {
    console.log('🔄 [PROXY] Getting all actors, query:', req.query);
    const queryString = new URLSearchParams(req.query).toString();
    const apiUrl = `${API_BASE_URL}/api/actors${queryString ? '?' + queryString : ''}`;
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error('❌ [PROXY] API proxy error for actors:', error);
    res.status(500).json({ error: 'API Proxy Error', message: 'Failed to get actors', details: error.message });
  }
});

module.exports = router;






