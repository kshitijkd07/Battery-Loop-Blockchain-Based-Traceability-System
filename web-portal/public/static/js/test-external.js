// External JavaScript for AyurChain test page
document.addEventListener('DOMContentLoaded', function() {
    console.log('External JS loaded');
    
    // Get button elements
    const testBtn = document.getElementById('testBtn');
    const loadBtn = document.getElementById('loadBtn');
    const clearBtn = document.getElementById('clearBtn');
    
    // Add event listeners
    testBtn.addEventListener('click', testAPI);
    loadBtn.addEventListener('click', loadCollections);
    clearBtn.addEventListener('click', clearResult);
});

function showResult(content, isError = false) {
    const resultDiv = document.getElementById('result');
    const contentDiv = document.getElementById('resultContent');
    
    resultDiv.style.display = 'block';
    resultDiv.className = 'result ' + (isError ? 'error' : 'success');
    contentDiv.innerHTML = content;
}

function clearResult() {
    document.getElementById('result').style.display = 'none';
}

async function testAPI() {
    showResult('Testing API connection...');
    
    try {
        const response = await fetch('http://localhost:3000/api/collections');
        const data = await response.json();
        
        showResult(`
            <strong>API Test Successful!</strong><br>
            Status: ${response.status}<br>
            Collections: ${data.data ? data.data.length : 0}<br>
            Success: ${data.success}<br>
            Time: ${new Date().toLocaleString()}
        `);
    } catch (error) {
        showResult(`<strong>API Test Failed!</strong><br>Error: ${error.message}`, true);
    }
}

async function loadCollections() {
    showResult('Loading collections...');
    
    try {
        const response = await fetch('http://localhost:3000/api/collections');
        const data = await response.json();
        
        if (data.success && data.data && data.data.length > 0) {
            let html = `<strong>Collections (${data.data.length}):</strong><br><br>`;
            data.data.forEach((item, index) => {
                html += `
                    <div style="margin: 10px 0; padding: 10px; border: 1px solid #ccc; background: white;">
                        <strong>${index + 1}. ${item.species || 'Unknown'}</strong><br>
                        ID: ${item.id || 'N/A'}<br>
                        Collector: ${item.collectorId || 'N/A'}<br>
                        Quantity: ${item.quantity || 0} ${item.unit || ''}<br>
                        Location: ${item.latitude || 'N/A'}, ${item.longitude || 'N/A'}<br>
                        Status: ${item.status || 'N/A'}
                    </div>
                `;
            });
            showResult(html);
        } else {
            showResult('No collections found');
        }
    } catch (error) {
        showResult(`<strong>Error loading collections:</strong><br>${error.message}`, true);
    }
}





