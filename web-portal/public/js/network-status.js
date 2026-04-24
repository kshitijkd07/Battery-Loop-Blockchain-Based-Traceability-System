// Network Status Manager for AyurChain
class NetworkStatusManager {
    constructor() {
        this.apiUrl = 'http://localhost:3000';
        this.webPortalUrl = 'http://localhost:3001';
        this.status = {
            api: false,
            blockchain: false,
            webPortal: false,
            lastCheck: null
        };
        this.callbacks = [];
        this.checkInterval = null;
    }

    // Register callback for status updates
    onStatusChange(callback) {
        this.callbacks.push(callback);
    }

    // Check all services
    async checkAllServices() {
        const results = await Promise.allSettled([
            this.checkAPI(),
            this.checkWebPortal()
        ]);

        const [apiResult, webPortalResult] = results;
        
        this.status.api = apiResult.status === 'fulfilled' && apiResult.value.api;
        this.status.blockchain = apiResult.status === 'fulfilled' && apiResult.value.blockchain;
        this.status.webPortal = webPortalResult.status === 'fulfilled' && webPortalResult.value;
        this.status.lastCheck = new Date();

        // Notify callbacks
        this.callbacks.forEach(callback => callback(this.status));
        
        return this.status;
    }

    // Check API server and blockchain
    async checkAPI() {
        try {
            const response = await fetch(`${this.apiUrl}/health`);
            if (!response.ok) {
                return { api: false, blockchain: false };
            }
            
            const data = await response.json();
            return {
                api: data.status === 'healthy',
                blockchain: data.services?.fabric === 'connected'
            };
        } catch (error) {
            console.error('API check failed:', error);
            return { api: false, blockchain: false };
        }
    }

    // Check web portal
    async checkWebPortal() {
        try {
            const response = await fetch(`${this.webPortalUrl}/health`);
            return response.ok;
        } catch (error) {
            console.error('Web portal check failed:', error);
            return false;
        }
    }

    // Start automatic checking
    startAutoCheck(intervalMs = 30000) {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
        }
        
        // Check immediately
        this.checkAllServices();
        
        // Then check periodically
        this.checkInterval = setInterval(() => {
            this.checkAllServices();
        }, intervalMs);
    }

    // Stop automatic checking
    stopAutoCheck() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }
    }

    // Get current status
    getStatus() {
        return this.status;
    }

    // Check if system is fully operational
    isFullyOperational() {
        return this.status.api && this.status.blockchain && this.status.webPortal;
    }

    // Check if system is partially operational
    isPartiallyOperational() {
        return this.status.api || this.status.webPortal;
    }

    // Get status message
    getStatusMessage() {
        if (this.isFullyOperational()) {
            return 'All systems operational';
        } else if (this.status.api && this.status.blockchain) {
            return 'API and blockchain operational, web portal offline';
        } else if (this.status.api) {
            return 'API operational, blockchain offline';
        } else if (this.status.webPortal) {
            return 'Web portal operational, API offline';
        } else {
            return 'All systems offline';
        }
    }

    // Get status color for UI
    getStatusColor() {
        if (this.isFullyOperational()) {
            return '#28a745'; // Green
        } else if (this.isPartiallyOperational()) {
            return '#ffc107'; // Yellow
        } else {
            return '#dc3545'; // Red
        }
    }
}

// Global network status manager instance
window.networkStatus = new NetworkStatusManager();

// Auto-start checking when page loads
document.addEventListener('DOMContentLoaded', function() {
    window.networkStatus.startAutoCheck();
});

// Utility functions for easy use in HTML
window.updateNetworkStatus = function(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const status = window.networkStatus.getStatus();
    const message = window.networkStatus.getStatusMessage();
    const color = window.networkStatus.getStatusColor();
    
    element.textContent = message;
    element.style.color = color;
};

window.getNetworkStatus = function() {
    return window.networkStatus.getStatus();
};

window.isNetworkOnline = function() {
    return window.networkStatus.isFullyOperational();
};




