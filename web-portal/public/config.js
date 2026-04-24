// B-LOOP Frontend Configuration
// This file provides the API base URL for different environments

window.BLOOP_CONFIG = {
  // API base URL - will be set by the deployment environment
  API_BASE: window.location.protocol + '//' + window.location.hostname + ':3000',

  // For Railway deployment, the API and frontend are on the same domain
  // For local development, API is on port 3000, frontend on port 3001
  getApiUrl: function() {
    // If we're on localhost, use localhost:3000 for API
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:3000';
    }

    // For Railway/production, API is on the same domain (no port)
    return window.location.protocol + '//' + window.location.hostname;
  }
};

// Set the API base URL
window.BLOOP_CONFIG.API_BASE = window.BLOOP_CONFIG.getApiUrl();




