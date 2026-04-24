// AyurChain Web Portal - Simplified Version
class AyurChainApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:3000';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSampleData();
    }

    setupEventListeners() {
        // QR Scanner button
        const qrBtn = document.getElementById('qr-scanner-btn');
        if (qrBtn) {
            qrBtn.addEventListener('click', () => this.openQRScanner());
        }

        // QR Code input
        const qrInput = document.getElementById('qr-input');
        if (qrInput) {
            qrInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.lookupProduct(qrInput.value);
                }
            });
        }

        // Lookup button
        const lookupBtn = document.getElementById('lookup-btn');
        if (lookupBtn) {
            lookupBtn.addEventListener('click', () => {
                const qrCode = document.getElementById('qr-input').value;
                this.lookupProduct(qrCode);
            });
        }
    }

    loadSampleData() {
        // Load sample provenance data for demonstration
        this.sampleProvenance = {
            id: "PROV_ASH_001_20241015",
            productId: "PROD_ASH_001_20241015",
            qrCode: "AYURCHAIN_ASH20241015_1734567890",
            productName: "Ashwagandha Powder - Premium Grade",
            batchNumber: "ASH20241015",
            manufactureDate: "2024-10-23T10:00:00Z",
            expiryDate: "2026-10-23T10:00:00Z",
            supplyChain: {
                collection: {
                    collectorId: "FARM001",
                    collectorName: "Rajesh Kumar",
                    location: {
                        latitude: 22.9734,
                        longitude: 77.6561,
                        address: "Organic Farm, Madhya Pradesh, India",
                        region: "Madhya Pradesh"
                    },
                    collectionDate: "2024-10-15T08:30:00Z",
                    species: "Ashwagandha",
                    quantity: 25
                },
                processing: [
                    {
                        processorId: "PROC001",
                        processorName: "GreenHerbs Processing Unit",
                        stepType: "Cleaning and Sorting",
                        processDate: "2024-10-16T09:00:00Z",
                        location: "Bhopal, Madhya Pradesh"
                    },
                    {
                        processorId: "PROC001",
                        processorName: "GreenHerbs Processing Unit",
                        stepType: "Drying",
                        processDate: "2024-10-17T10:00:00Z",
                        location: "Bhopal, Madhya Pradesh"
                    },
                    {
                        processorId: "PROC001",
                        processorName: "GreenHerbs Processing Unit",
                        stepType: "Grinding",
                        processDate: "2024-10-20T11:00:00Z",
                        location: "Bhopal, Madhya Pradesh"
                    },
                    {
                        processorId: "PROC001",
                        processorName: "GreenHerbs Processing Unit",
                        stepType: "Packaging",
                        processDate: "2024-10-21T12:00:00Z",
                        location: "Bhopal, Madhya Pradesh"
                    }
                ],
                quality: [
                    {
                        labId: "LAB001",
                        labName: "AYUSH Certified Lab",
                        testType: "Physical Tests",
                        testDate: "2024-10-22T14:00:00Z",
                        passed: true,
                        grade: "A"
                    },
                    {
                        labId: "LAB001",
                        labName: "AYUSH Certified Lab",
                        testType: "Chemical Tests",
                        testDate: "2024-10-22T15:00:00Z",
                        passed: true,
                        grade: "A"
                    },
                    {
                        labId: "LAB001",
                        labName: "AYUSH Certified Lab",
                        testType: "Microbiological Tests",
                        testDate: "2024-10-22T16:00:00Z",
                        passed: true,
                        grade: "A"
                    },
                    {
                        labId: "LAB001",
                        labName: "AYUSH Certified Lab",
                        testType: "DNA Barcoding",
                        testDate: "2024-10-22T17:00:00Z",
                        passed: true,
                        grade: "A"
                    }
                ]
            },
            compliance: {
                organicCertification: true,
                fairTrade: true,
                sustainability: true,
                regulatoryCompliance: true,
                certifications: ["NPOP Organic", "AYUSH Certified", "FSSAI Approved"]
            }
        };
    }

    openQRScanner() {
        const modal = document.getElementById('qr-scanner-modal');
        if (modal) {
            modal.style.display = 'block';
            this.initializeQRScanner();
        }
    }

    closeQRScanner() {
        const modal = document.getElementById('qr-scanner-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    initializeQRScanner() {
        const qrReader = document.getElementById('qr-reader');
        if (qrReader) {
            qrReader.innerHTML = `
                <div style="text-align: center; padding: 2rem;">
                    <h4>QR Code Scanner</h4>
                    <p>Camera access required for QR code scanning</p>
                    <p>For demo purposes, you can enter a QR code manually:</p>
                    <input type="text" id="manual-qr-input" placeholder="Enter QR code" style="padding: 0.5rem; margin: 1rem; width: 300px;">
                    <br>
                    <button onclick="app.lookupManualQR()" style="padding: 0.5rem 1rem; background: #2E7D32; color: white; border: none; border-radius: 4px; cursor: pointer;">Lookup Product</button>
                </div>
            `;
        }
    }

    lookupManualQR() {
        const qrCode = document.getElementById('manual-qr-input').value;
        if (qrCode) {
            this.lookupProduct(qrCode);
            this.closeQRScanner();
        }
    }

    async lookupProduct(qrCode) {
        if (!qrCode) {
            this.showError('Please enter a QR code');
            return;
        }

        try {
            // For demo purposes, use sample data
            if (qrCode === 'AYURCHAIN_ASH20241015_1734567890' || qrCode === 'demo') {
                this.displayProvenance(this.sampleProvenance);
            } else {
                // Try to fetch from API
                const response = await fetch(`${this.apiBaseUrl}/api/provenance/qr/${qrCode}`);
                if (response.ok) {
                    const data = await response.json();
                    this.displayProvenance(data);
                } else {
                    this.showError('Product not found. Using sample data for demonstration.');
                    this.displayProvenance(this.sampleProvenance);
                }
            }
        } catch (error) {
            console.error('Error looking up product:', error);
            this.showError('Error looking up product. Using sample data for demonstration.');
            this.displayProvenance(this.sampleProvenance);
        }
    }

    displayProvenance(provenance) {
        const modal = document.getElementById('provenance-modal');
        const content = document.getElementById('provenance-content');
        
        if (!modal || !content) return;

        content.innerHTML = this.generateProvenanceHTML(provenance);
        modal.style.display = 'block';
    }

    closeProvenanceModal() {
        const modal = document.getElementById('provenance-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    generateProvenanceHTML(provenance) {
        return `
            <div class="provenance-header">
                <h2>${provenance.productName}</h2>
                <p>Batch: ${provenance.batchNumber} | Manufactured: ${new Date(provenance.manufactureDate).toLocaleDateString()}</p>
            </div>

            <div class="provenance-timeline">
                <h3>Supply Chain Journey</h3>
                
                <!-- Collection Event -->
                <div class="timeline-item">
                    <div class="timeline-content">
                        <div class="timeline-title">🌿 Collection</div>
                        <div class="timeline-date">${new Date(provenance.supplyChain.collection.collectionDate).toLocaleDateString()}</div>
                        <div class="timeline-details">
                            <p><strong>Collector:</strong> ${provenance.supplyChain.collection.collectorName} (${provenance.supplyChain.collection.collectorId})</p>
                            <p><strong>Species:</strong> ${provenance.supplyChain.collection.species}</p>
                            <p><strong>Quantity:</strong> ${provenance.supplyChain.collection.quantity} kg</p>
                            <p><strong>Location:</strong> ${provenance.supplyChain.collection.location.address}</p>
                            <p><strong>Coordinates:</strong> ${provenance.supplyChain.collection.location.latitude.toFixed(4)}°N, ${provenance.supplyChain.collection.location.longitude.toFixed(4)}°E</p>
                        </div>
                    </div>
                </div>

                <!-- Processing Steps -->
                ${provenance.supplyChain.processing.map(step => `
                    <div class="timeline-item">
                        <div class="timeline-content">
                            <div class="timeline-title">⚙️ ${step.stepType}</div>
                            <div class="timeline-date">${new Date(step.processDate).toLocaleDateString()}</div>
                            <div class="timeline-details">
                                <p><strong>Processor:</strong> ${step.processorName} (${step.processorId})</p>
                                <p><strong>Location:</strong> ${step.location}</p>
                            </div>
                        </div>
                    </div>
                `).join('')}

                <!-- Quality Tests -->
                ${provenance.supplyChain.quality.map(test => `
                    <div class="timeline-item">
                        <div class="timeline-content">
                            <div class="timeline-title">🔬 ${test.testType}</div>
                            <div class="timeline-date">${new Date(test.testDate).toLocaleDateString()}</div>
                            <div class="timeline-details">
                                <p><strong>Lab:</strong> ${test.labName} (${test.labId})</p>
                                <p><strong>Result:</strong> ${test.passed ? '✅ Passed' : '❌ Failed'}</p>
                                <p><strong>Grade:</strong> ${test.grade}</p>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>

            <!-- Compliance Status -->
            <div class="compliance-section">
                <h3>Compliance & Certifications</h3>
                <div class="compliance-grid">
                    <div class="compliance-item ${provenance.compliance.organicCertification ? 'compliant' : 'non-compliant'}">
                        <strong>Organic Certification:</strong> ${provenance.compliance.organicCertification ? '✅ Yes' : '❌ No'}
                    </div>
                    <div class="compliance-item ${provenance.compliance.fairTrade ? 'compliant' : 'non-compliant'}">
                        <strong>Fair Trade:</strong> ${provenance.compliance.fairTrade ? '✅ Yes' : '❌ No'}
                    </div>
                    <div class="compliance-item ${provenance.compliance.sustainability ? 'compliant' : 'non-compliant'}">
                        <strong>Sustainability:</strong> ${provenance.compliance.sustainability ? '✅ Yes' : '❌ No'}
                    </div>
                    <div class="compliance-item ${provenance.compliance.regulatoryCompliance ? 'compliant' : 'non-compliant'}">
                        <strong>Regulatory Compliance:</strong> ${provenance.compliance.regulatoryCompliance ? '✅ Yes' : '❌ No'}
                    </div>
                </div>
                <div class="certifications">
                    <h4>Certifications:</h4>
                    <ul>
                        ${provenance.compliance.certifications.map(cert => `<li>${cert}</li>`).join('')}
                    </ul>
                </div>
            </div>

            <!-- Map Section -->
            <div class="map-section">
                <h3>Collection Location</h3>
                <div id="provenance-map" class="map-container">
                    <p>Interactive map showing collection location</p>
                    <p><strong>Coordinates:</strong> ${provenance.supplyChain.collection.location.latitude.toFixed(6)}°N, ${provenance.supplyChain.collection.location.longitude.toFixed(6)}°E</p>
                </div>
            </div>
        `;
    }

    showError(message) {
        const toast = document.getElementById('error-toast');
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

    showSuccess(message) {
        const toast = document.getElementById('success-toast');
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

// Global functions for HTML onclick events
function closeQRScanner() {
    if (window.app) {
        window.app.closeQRScanner();
    }
}

function closeProvenanceModal() {
    if (window.app) {
        window.app.closeProvenanceModal();
    }
}

function hideToast() {
    document.querySelectorAll('.toast').forEach(toast => {
        toast.style.display = 'none';
    });
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AyurChainApp();
});






