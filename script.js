const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const browseLink = document.getElementById('browse-link');
const previewContainer = document.getElementById('preview-container');
const imagePreview = document.getElementById('image-preview');
const fileInfo = document.getElementById('file-info');
const formatSelect = document.getElementById('format-select');
const convertBtn = document.getElementById('convert-btn');
const btnText = document.getElementById('btn-text');
const loader = document.getElementById('loader');
const statusMessage = document.getElementById('status-message');
const resultContainer = document.getElementById('result-container');
const downloadLink = document.getElementById('download-link');
const qualitySlider = document.getElementById('quality-slider');
const qualityValue = document.getElementById('quality-value');

let selectedFile = null;

// Handle Browse Link Click
browseLink.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});

// Drag and Drop Events
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    
    if (e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
    }
});

// Handle File Input Change
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        showStatus('Please upload an image file.', 'error');
        return;
    }

    selectedFile = file;
    
    // UI Updates
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        previewContainer.style.display = 'block';
        fileInfo.textContent = `${file.name} (${(file.size / 1024).toFixed(2)} KB)`;
        convertBtn.disabled = false;
        resultContainer.style.display = 'none';
        statusMessage.textContent = '';
    };
    reader.readAsDataURL(file);
}

// Handle Quality Slider
qualitySlider.addEventListener('input', (e) => {
    qualityValue.textContent = `${e.target.value}%`;
});

// Convert Button Click handler (Pure Client-Side Conversion)
convertBtn.addEventListener('click', async () => {
    if (!selectedFile) return;

    const targetFormat = formatSelect.value;
    const quality = qualitySlider.value / 100;
    
    // Prepare UI for conversion
    setLoading(true);
    showStatus('Processing image locally...', 'success');
    resultContainer.style.display = 'none';

    try {
        // 1. Create a canvas and load the image
        const img = new Image();
        const reader = new FileReader();
        
        reader.onload = (e) => {
            img.src = e.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                canvas.width = img.width;
                canvas.height = img.height;
                
                // 2. Handle background for JPG (no transparency)
                if (targetFormat === 'jpg') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                
                // 3. Draw the original image onto the canvas
                ctx.drawImage(img, 0, 0);
                
                // 4. Convert canvas to Blob
                let mimeType = `image/${targetFormat}`;
                if (targetFormat === 'jpg') mimeType = 'image/jpeg';
                
                canvas.toBlob((blob) => {
                    if (blob) {
                        const url = URL.createObjectURL(blob);
                        
                        // 5. Prepare download
                        downloadLink.href = url;
                        downloadLink.download = `converted-${Date.now()}.${targetFormat}`;
                        
                        // Finalize UI
                        setLoading(false);
                        showStatus('Image converted successfully!', 'success');
                        resultContainer.style.display = 'block';
                    } else {
                        throw new Error('Canvas to Blob conversion failed.');
                    }
                }, mimeType, quality);
            };
        };
        reader.readAsDataURL(selectedFile);
        
    } catch (error) {
        console.error('Conversion failed:', error);
        setLoading(false);
        showStatus(`Conversion failed: ${error.message}`, 'error');
    }
});

function setLoading(isLoading) {
    convertBtn.disabled = isLoading;
    btnText.style.display = isLoading ? 'none' : 'inline';
    loader.style.display = isLoading ? 'block' : 'none';
}

function showStatus(text, type) {
    statusMessage.textContent = text;
    statusMessage.className = type === 'success' ? 'status-success' : 'status-error';
}

// Drop zone click triggers file input
dropZone.addEventListener('click', () => {
    fileInput.click();
});
