let selectedFile = null;

// Tab switching
function switchTab(tabName) {
    // Remove active class from all tabs
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });

    // Add active class to selected tab
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');

    // Clear any previous status messages
    hideStatus();
}

// Load sample data
function loadSampleData() {
    const sampleData = `[
  {
    "name": "Sai",
    "email": "Sai@google.com",
    "role": "Developer"
  },
  {
    "name": "kiran",
    "email": "kiran@google.com",
    "role": "Designer"
  }
]`;
    document.getElementById('jsonInput').value = sampleData;
}

// Clear JSON input
function clearJsonInput() {
    document.getElementById('jsonInput').value = '';
    hideStatus();
}

// Convert JSON to Excel
async function convertJsonToExcel() {
    const jsonInput = document.getElementById('jsonInput').value.trim();
    
    if (!jsonInput) {
        showStatus('Please enter JSON data', 'error');
        return;
    }

    // Validate JSON
    try {
        JSON.parse(jsonInput);
    } catch (e) {
        showStatus('Invalid JSON format. Please check your data.', 'error');
        return;
    }

    updateStep(2);
    showStatus('Converting...', 'info');

    try {
        const formData = new FormData();
        formData.append('jsonData', jsonInput);

        const response = await fetch('/convert/', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Conversion failed');
        }

        // Download the file
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'converted.xlsx';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        updateStep(3);
        showStatus('Conversion successful! File downloaded.', 'success');
    } catch (error) {
        updateStep(1);
        showStatus(error.message, 'error');
    }
}

// File upload handling
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        selectedFile = file;
        displayFileInfo(file);
    }
}

// Display file information
function displayFileInfo(file) {
    const fileName = document.getElementById('fileName');
    const fileType = document.getElementById('fileType');
    const fileSize = document.getElementById('fileSize');
    const fileInfo = document.getElementById('fileInfo');
    const convertBtn = document.getElementById('convertFileBtn');

    fileName.textContent = file.name;
    fileType.textContent = file.name.split('.').pop().toUpperCase();
    fileSize.textContent = formatFileSize(file.size);

    fileInfo.style.display = 'block';
    convertBtn.style.display = 'inline-block';
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Convert uploaded file
async function convertFile() {
    if (!selectedFile) {
        showStatus('Please select a file first', 'error');
        return;
    }

    updateStep(2);
    showStatus('Converting...', 'info');

    try {
        const formData = new FormData();
        formData.append('file', selectedFile);

        const response = await fetch('/convert/', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Conversion failed');
        }

        // Download the file
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        // Determine output filename based on input
        const inputExt = selectedFile.name.split('.').pop().toLowerCase();
        const outputFilename = inputExt === 'json' ? 'converted.xlsx' : 'converted.json';
        a.download = outputFilename;
        
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        updateStep(3);
        showStatus('Conversion successful! File downloaded.', 'success');
    } catch (error) {
        updateStep(1);
        showStatus(error.message, 'error');
    }
}

// Clear file selection
function clearFile() {
    selectedFile = null;
    document.getElementById('fileInput').value = '';
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('convertFileBtn').style.display = 'none';
    hideStatus();
    updateStep(1);
}

// Drag and drop functionality
const uploadArea = document.getElementById('uploadArea');

uploadArea.addEventListener('click', () => {
    document.getElementById('fileInput').click();
});

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        const fileInput = document.getElementById('fileInput');
        
        // Create a new FileList-like object
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInput.files = dataTransfer.files;
        
        selectedFile = file;
        displayFileInfo(file);
    }
});

// Update progress steps
function updateStep(stepNumber) {
    document.querySelectorAll('.step').forEach((step, index) => {
        if (index + 1 <= stepNumber) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
}

// Show status message
function showStatus(message, type) {
    const statusElement = document.getElementById('statusMessage');
    statusElement.textContent = message;
    statusElement.className = `status-message ${type}`;
}

// Hide status message
function hideStatus() {
    const statusElement = document.getElementById('statusMessage');
    statusElement.className = 'status-message';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateStep(1);
});
