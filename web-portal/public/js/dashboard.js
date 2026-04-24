// AyurChain Stakeholder Dashboard
class AyurChainDashboard {
    constructor() {
        this.apiBaseUrl = 'http://localhost:3000';
        this.charts = {};
        this.data = {
            collections: [],
            processing: [],
            quality: [],
            provenance: []
        };
        this.init();
    }

    async init() {
        await this.loadData();
        this.renderDashboard();
        this.setupEventListeners();
        this.startAutoRefresh();
    }

    async loadData() {
        try {
            // Load all data in parallel
            const [collections, processing, quality, provenance] = await Promise.all([
                this.fetchData('/api/collections'),
                this.fetchData('/api/processing'),
                this.fetchData('/api/quality'),
                this.fetchData('/api/provenance')
            ]);

            this.data.collections = collections.data || [];
            this.data.processing = processing.data || [];
            this.data.quality = quality.data || [];
            this.data.provenance = provenance.data || [];

        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showError('Failed to load dashboard data');
        }
    }

    async fetchData(endpoint) {
        const response = await fetch(`${this.apiBaseUrl}${endpoint}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    }

    renderDashboard() {
        this.renderOverviewCards();
        this.renderCollectionChart();
        this.renderQualityMetrics();
        this.renderSupplyChainMap();
        this.renderRecentActivity();
        this.renderComplianceStatus();
    }

    renderOverviewCards() {
        const cardsContainer = document.getElementById('overview-cards');
        if (!cardsContainer) return;

        const stats = this.calculateStats();
        
        cardsContainer.innerHTML = `
            <div class="stat-card">
                <div class="stat-icon">🌿</div>
                <div class="stat-content">
                    <h3>${stats.totalCollections}</h3>
                    <p>Total Collections</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">⚙️</div>
                <div class="stat-content">
                    <h3>${stats.totalProcessing}</h3>
                    <p>Processing Steps</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🔬</div>
                <div class="stat-content">
                    <h3>${stats.totalTests}</h3>
                    <p>Quality Tests</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📦</div>
                <div class="stat-content">
                    <h3>${stats.totalProducts}</h3>
                    <p>Products Tracked</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">✅</div>
                <div class="stat-content">
                    <h3>${stats.complianceRate}%</h3>
                    <p>Compliance Rate</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🌍</div>
                <div class="stat-content">
                    <h3>${stats.activeRegions}</h3>
                    <p>Active Regions</p>
                </div>
            </div>
        `;
    }

    calculateStats() {
        const collections = this.data.collections;
        const processing = this.data.processing;
        const quality = this.data.quality;
        const provenance = this.data.provenance;

        const totalCollections = collections.length;
        const totalProcessing = processing.length;
        const totalTests = quality.length;
        const totalProducts = provenance.length;

        const passedTests = quality.filter(test => test.Record?.testResults?.passed).length;
        const complianceRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;

        const uniqueRegions = new Set(collections.map(c => c.Record?.location?.region || 'Unknown')).size;
        const activeRegions = uniqueRegions;

        return {
            totalCollections,
            totalProcessing,
            totalTests,
            totalProducts,
            complianceRate,
            activeRegions
        };
    }

    renderCollectionChart() {
        const chartContainer = document.getElementById('collection-chart');
        if (!chartContainer) return;

        const ctx = document.createElement('canvas');
        chartContainer.appendChild(ctx);

        const collectionsBySpecies = this.getCollectionsBySpecies();
        
        this.charts.collection = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(collectionsBySpecies),
                datasets: [{
                    data: Object.values(collectionsBySpecies),
                    backgroundColor: [
                        '#2E7D32',
                        '#4CAF50',
                        '#8BC34A',
                        '#CDDC39',
                        '#FFEB3B',
                        '#FFC107',
                        '#FF9800',
                        '#FF5722',
                        '#795548',
                        '#607D8B'
                    ],
                    borderWidth: 2,
                    borderColor: '#FFFFFF'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Collections by Species',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    getCollectionsBySpecies() {
        const speciesCount = {};
        this.data.collections.forEach(collection => {
            const species = collection.Record?.species || 'Unknown';
            speciesCount[species] = (speciesCount[species] || 0) + 1;
        });
        return speciesCount;
    }

    renderQualityMetrics() {
        const metricsContainer = document.getElementById('quality-metrics');
        if (!metricsContainer) return;

        const qualityData = this.getQualityMetrics();
        
        metricsContainer.innerHTML = `
            <div class="metrics-grid">
                <div class="metric-item">
                    <div class="metric-value">${qualityData.passRate}%</div>
                    <div class="metric-label">Pass Rate</div>
                </div>
                <div class="metric-item">
                    <div class="metric-value">${qualityData.avgGrade}</div>
                    <div class="metric-label">Average Grade</div>
                </div>
                <div class="metric-item">
                    <div class="metric-value">${qualityData.totalTests}</div>
                    <div class="metric-label">Total Tests</div>
                </div>
                <div class="metric-item">
                    <div class="metric-value">${qualityData.failedTests}</div>
                    <div class="metric-label">Failed Tests</div>
                </div>
            </div>
        `;
    }

    getQualityMetrics() {
        const tests = this.data.quality;
        const totalTests = tests.length;
        const passedTests = tests.filter(test => test.Record?.testResults?.passed).length;
        const passRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
        const failedTests = totalTests - passedTests;

        const grades = tests.map(test => test.Record?.testResults?.overallGrade).filter(Boolean);
        const avgGrade = grades.length > 0 ? this.calculateAverageGrade(grades) : 'N/A';

        return {
            passRate,
            avgGrade,
            totalTests,
            failedTests
        };
    }

    calculateAverageGrade(grades) {
        const gradeValues = { 'A': 4, 'B': 3, 'C': 2, 'D': 1, 'F': 0 };
        const totalValue = grades.reduce((sum, grade) => sum + (gradeValues[grade] || 0), 0);
        const avgValue = totalValue / grades.length;
        
        if (avgValue >= 3.5) return 'A';
        if (avgValue >= 2.5) return 'B';
        if (avgValue >= 1.5) return 'C';
        if (avgValue >= 0.5) return 'D';
        return 'F';
    }

    renderSupplyChainMap() {
        const mapContainer = document.getElementById('supply-chain-map');
        if (!mapContainer) return;

        // Initialize Leaflet map
        const map = L.map('supply-chain-map').setView([20.5937, 78.9629], 5); // Center on India

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        // Add collection points
        this.data.collections.forEach(collection => {
            const lat = collection.Record?.latitude;
            const lng = collection.Record?.longitude;
            const species = collection.Record?.species;
            
            if (lat && lng) {
                const marker = L.marker([lat, lng]).addTo(map);
                marker.bindPopup(`
                    <strong>${species}</strong><br>
                    Collector: ${collection.Record?.collectorId}<br>
                    Date: ${new Date(collection.Record?.collectionDate).toLocaleDateString()}<br>
                    Quantity: ${collection.Record?.quantity} ${collection.Record?.unit}
                `);
            }
        });

        // Store map reference
        this.map = map;
    }

    renderRecentActivity() {
        const activityContainer = document.getElementById('recent-activity');
        if (!activityContainer) return;

        const activities = this.getRecentActivities();
        
        activityContainer.innerHTML = `
            <h3>Recent Activity</h3>
            <div class="activity-list">
                ${activities.map(activity => `
                    <div class="activity-item">
                        <div class="activity-icon">${activity.icon}</div>
                        <div class="activity-content">
                            <div class="activity-title">${activity.title}</div>
                            <div class="activity-time">${activity.time}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getRecentActivities() {
        const activities = [];
        
        // Add recent collections
        this.data.collections.slice(0, 5).forEach(collection => {
            activities.push({
                icon: '🌿',
                title: `New collection: ${collection.Record?.species}`,
                time: this.formatTimeAgo(collection.Record?.createdAt)
            });
        });

        // Add recent processing steps
        this.data.processing.slice(0, 3).forEach(step => {
            activities.push({
                icon: '⚙️',
                title: `Processing: ${step.Record?.stepType}`,
                time: this.formatTimeAgo(step.Record?.createdAt)
            });
        });

        // Add recent quality tests
        this.data.quality.slice(0, 3).forEach(test => {
            activities.push({
                icon: '🔬',
                title: `Quality test: ${test.Record?.testType}`,
                time: this.formatTimeAgo(test.Record?.createdAt)
            });
        });

        return activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10);
    }

    renderComplianceStatus() {
        const complianceContainer = document.getElementById('compliance-status');
        if (!complianceContainer) return;

        const compliance = this.getComplianceStatus();
        
        complianceContainer.innerHTML = `
            <h3>Compliance Status</h3>
            <div class="compliance-grid">
                <div class="compliance-item">
                    <div class="compliance-label">Organic Certification</div>
                    <div class="compliance-value ${compliance.organic ? 'compliant' : 'non-compliant'}">
                        ${compliance.organic ? '✅ Compliant' : '❌ Non-compliant'}
                    </div>
                </div>
                <div class="compliance-item">
                    <div class="compliance-label">Fair Trade</div>
                    <div class="compliance-value ${compliance.fairTrade ? 'compliant' : 'non-compliant'}">
                        ${compliance.fairTrade ? '✅ Compliant' : '❌ Non-compliant'}
                    </div>
                </div>
                <div class="compliance-item">
                    <div class="compliance-label">Sustainability</div>
                    <div class="compliance-value ${compliance.sustainability ? 'compliant' : 'non-compliant'}">
                        ${compliance.sustainability ? '✅ Compliant' : '❌ Non-compliant'}
                    </div>
                </div>
                <div class="compliance-item">
                    <div class="compliance-label">Regulatory</div>
                    <div class="compliance-value ${compliance.regulatory ? 'compliant' : 'non-compliant'}">
                        ${compliance.regulatory ? '✅ Compliant' : '❌ Non-compliant'}
                    </div>
                </div>
            </div>
        `;
    }

    getComplianceStatus() {
        const provenance = this.data.provenance;
        
        let organic = 0, fairTrade = 0, sustainability = 0, regulatory = 0;
        let total = provenance.length;

        provenance.forEach(prov => {
            if (prov.Record?.compliance?.organicCertification) organic++;
            if (prov.Record?.compliance?.fairTrade) fairTrade++;
            if (prov.Record?.compliance?.sustainability) sustainability++;
            if (prov.Record?.compliance?.regulatoryCompliance) regulatory++;
        });

        return {
            organic: organic / total > 0.8,
            fairTrade: fairTrade / total > 0.8,
            sustainability: sustainability / total > 0.8,
            regulatory: regulatory / total > 0.8
        };
    }

    setupEventListeners() {
        // Refresh button
        const refreshBtn = document.getElementById('refresh-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshData());
        }

        // Filter buttons
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e.target.dataset.filter));
        });

        // Export buttons
        const exportBtns = document.querySelectorAll('.export-btn');
        exportBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.exportData(e.target.dataset.format));
        });
    }

    async refreshData() {
        const refreshBtn = document.getElementById('refresh-btn');
        if (refreshBtn) {
            refreshBtn.disabled = true;
            refreshBtn.textContent = 'Refreshing...';
        }

        await this.loadData();
        this.renderDashboard();

        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.textContent = 'Refresh';
        }

        this.showSuccess('Dashboard refreshed successfully');
    }

    handleFilter(filter) {
        // Implement filtering logic
        console.log('Filtering by:', filter);
    }

    exportData(format) {
        // Implement export logic
        console.log('Exporting data as:', format);
    }

    startAutoRefresh() {
        // Refresh data every 5 minutes
        setInterval(() => {
            this.refreshData();
        }, 5 * 60 * 1000);
    }

    formatTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
        return `${Math.floor(diffInSeconds / 86400)} days ago`;
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showToast(message, type) {
        const toast = document.getElementById(`${type}-toast`);
        if (toast) {
            const messageEl = toast.querySelector('.toast-message');
            if (messageEl) {
                messageEl.textContent = message;
            }
            toast.style.display = 'block';
            setTimeout(() => {
                toast.style.display = 'none';
            }, 5000);
        }
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AyurChainDashboard();
});






