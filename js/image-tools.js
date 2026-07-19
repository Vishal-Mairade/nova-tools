/**
 * Multi-Tool Utility Web Application - Sprite Sheet / Image Cutter Business Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initImageCutter();
  initImageToolsSubNavigation();
  initImageResizer();
  initColorPalette();
  initEXIFViewer();
  initSVGConverter();
});

function initImageToolsSubNavigation() {
  const subTabs = document.querySelectorAll('.img-tool-tab-btn');
  const cutterContainer = document.getElementById('cutter-tool-container');
  const bgRemoverContainer = document.getElementById('bg-remover-tool-container');
  const resizerContainer = document.getElementById('resizer-tool-container');
  const paletteContainer = document.getElementById('palette-tool-container');
  const exifContainer = document.getElementById('exif-tool-container');
  const svgContainer = document.getElementById('svg-tool-container');

  subTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const toolType = tab.getAttribute('data-img-tool');

      subTabs.forEach(t => {
        t.classList.remove('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
        t.classList.add('border-transparent', 'text-slate-400', 'hover:text-slate-200', 'hover:border-slate-700');
      });

      tab.classList.add('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
      tab.classList.remove('border-transparent', 'text-slate-400');

      // Toggle visibility on all containers
      const containers = [
        { key: 'cutter', element: cutterContainer },
        { key: 'bg-remover', element: bgRemoverContainer },
        { key: 'resizer', element: resizerContainer },
        { key: 'palette', element: paletteContainer },
        { key: 'exif', element: exifContainer },
        { key: 'svg-conv', element: svgContainer }
      ];

      containers.forEach(item => {
        if (item.element) {
          if (item.key === toolType) {
            item.element.classList.remove('hidden');
          } else {
            item.element.classList.add('hidden');
          }
        }
      });
    });
  });
}

function initImageCutter() {
  const uploadZone = document.getElementById('cutter-upload-zone');
  const fileInput = document.getElementById('cutter-file-input');
  const colsInput = document.getElementById('cutter-cols');
  const rowsInput = document.getElementById('cutter-rows');
  const downloadBtn = document.getElementById('cutter-download-btn');
  const canvas = document.getElementById('cutter-canvas');
  const imageInfo = document.getElementById('cutter-image-info');

  let loadedImage = null;

  // Drag and drop listeners
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      handleImageFile(fileInput.files[0]);
    }
  });

  // Handle inputs changing
  colsInput.addEventListener('input', updateGridPreview);
  rowsInput.addEventListener('input', updateGridPreview);

  // Download ZIP
  downloadBtn.addEventListener('click', sliceAndDownload);

  /**
   * Reads uploaded file and sets up preview state
   */
  function handleImageFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        loadedImage = img;
        
        // Show dimension info
        imageInfo.innerText = `Size: ${img.width}x${img.height}px | Format: ${file.type.split('/')[1].toUpperCase()}`;
        
        // Enable slicing controls
        downloadBtn.removeAttribute('disabled');
        downloadBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        
        // Draw image & grid lines
        updateGridPreview();
        showToast('Image uploaded successfully!', 'success');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  /**
   * Draw the original image and layout grids
   */
  function updateGridPreview() {
    if (!loadedImage) return;

    const ctx = canvas.getContext('2d');

    // Force canvas inner coordinates match the image size
    canvas.width = loadedImage.width;
    canvas.height = loadedImage.height;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw base image
    ctx.drawImage(loadedImage, 0, 0);

    // Get rows/columns values (fallback to 1 if negative/invalid)
    const cols = Math.max(1, parseInt(colsInput.value) || 1);
    const rows = Math.max(1, parseInt(rowsInput.value) || 1);

    // Styling for grid line cuts
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)'; // red color
    ctx.lineWidth = Math.max(2, Math.floor(loadedImage.width / 250)); // scaled line width
    
    // Add simple outer stroke drop-shadow in canvas if supported
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 4;

    const cellWidth = loadedImage.width / cols;
    const cellHeight = loadedImage.height / rows;

    // Draw vertical columns
    for (let c = 1; c < cols; c++) {
      const x = c * cellWidth;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, loadedImage.height);
      ctx.stroke();
    }

    // Draw horizontal rows
    for (let r = 1; r < rows; r++) {
      const y = r * cellHeight;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(loadedImage.width, y);
      ctx.stroke();
    }

    // Reset shadow
    ctx.shadowBlur = 0;
  }

  /**
   * Crop sections using canvas and build ZIP file
   */
  async function sliceAndDownload() {
    if (!loadedImage) return;

    const cols = Math.max(1, parseInt(colsInput.value) || 1);
    const rows = Math.max(1, parseInt(rowsInput.value) || 1);

    // Disable button to prevent double clicks during ZIP render
    downloadBtn.setAttribute('disabled', 'true');
    downloadBtn.classList.add('opacity-50', 'cursor-not-allowed');
    const originalText = downloadBtn.querySelector('span').innerText;
    downloadBtn.querySelector('span').innerText = 'Slicing & Zipping...';

    try {
      const zip = new JSZip();
      
      const cellWidth = loadedImage.width / cols;
      const cellHeight = loadedImage.height / rows;

      // Virtual Canvas for slicing (avoids drawing red grid lines on saved files)
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = cellWidth;
      sliceCanvas.height = cellHeight;
      const sliceCtx = sliceCanvas.getContext('2d');

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          sliceCtx.clearRect(0, 0, cellWidth, cellHeight);
          
          // Draw section from original loadedImage source (no grid lines here!)
          sliceCtx.drawImage(
            loadedImage,
            c * cellWidth, r * cellHeight, cellWidth, cellHeight, // source rect
            0, 0, cellWidth, cellHeight // destination rect
          );

          // Get image blob
          const blob = await new Promise(resolve => sliceCanvas.toBlob(resolve, 'image/png'));
          
          // Add to ZIP with a structured index name
          const fileName = `slice_row${r + 1}_col${c + 1}.png`;
          zip.file(fileName, blob);
        }
      }

      showToast('Compiling ZIP download...', 'info');

      // Generate Zip content asynchronously
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      
      // Trigger download
      const downloadLink = document.createElement('a');
      downloadLink.href = URL.createObjectURL(zipBlob);
      downloadLink.download = `nova_slices_${cols}x${rows}.zip`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      // Clean up object URL
      setTimeout(() => URL.revokeObjectURL(downloadLink.href), 100);

      showToast('Slices downloaded successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast('An error occurred during slicing.', 'error');
    } finally {
      // Re-enable button
      downloadBtn.removeAttribute('disabled');
      downloadBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      downloadBtn.querySelector('span').innerText = originalText;
    }
  }
}

/**
 * Image Resizer & Format Converter Engine
 */
function initImageResizer() {
  const uploadZone = document.getElementById('resizer-upload-zone');
  const fileInput = document.getElementById('resizer-file-input');
  const widthInput = document.getElementById('resizer-width');
  const heightInput = document.getElementById('resizer-height');
  const lockRatioCheckbox = document.getElementById('resizer-lock-ratio');
  const formatSelect = document.getElementById('resizer-format');
  const qualityContainer = document.getElementById('resizer-quality-container');
  const qualityInput = document.getElementById('resizer-quality');
  const qualityValText = document.getElementById('resizer-quality-val');
  const downloadBtn = document.getElementById('resizer-download-btn');
  const previewImg = document.getElementById('resizer-preview-img');
  const placeholder = document.getElementById('resizer-placeholder');
  const dimensionsInfo = document.getElementById('resizer-info-dimensions');

  let loadedImg = null;
  let originalRatio = 1.0;

  // Drag over / drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleResizerFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      handleResizerFile(fileInput.files[0]);
    }
  });

  // Target inputs changing aspect ratios
  widthInput.addEventListener('input', () => {
    if (!loadedImg) return;
    const w = parseInt(widthInput.value) || 0;
    if (w > 0 && lockRatioCheckbox.checked) {
      heightInput.value = Math.round(w / originalRatio);
    }
  });

  heightInput.addEventListener('input', () => {
    if (!loadedImg) return;
    const h = parseInt(heightInput.value) || 0;
    if (h > 0 && lockRatioCheckbox.checked) {
      widthInput.value = Math.round(h * originalRatio);
    }
  });

  // Hide quality container if PNG is selected
  formatSelect.addEventListener('change', () => {
    if (formatSelect.value === 'image/png') {
      qualityContainer.classList.add('hidden');
    } else {
      qualityContainer.classList.remove('hidden');
    }
  });

  // Quality slider
  qualityInput.addEventListener('input', (e) => {
    qualityValText.innerText = `${Math.round(e.target.value * 100)}%`;
  });

  // Trigger resize & download
  downloadBtn.addEventListener('click', processResize);

  function handleResizerFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        loadedImg = img;
        originalRatio = img.width / img.height;

        // Display info
        dimensionsInfo.innerText = `${img.width} x ${img.height} px`;

        // Fill inputs
        widthInput.value = img.width;
        heightInput.value = img.height;

        // Enable inputs
        widthInput.removeAttribute('disabled');
        widthInput.classList.remove('opacity-50', 'cursor-not-allowed');
        heightInput.removeAttribute('disabled');
        heightInput.classList.remove('opacity-50', 'cursor-not-allowed');
        lockRatioCheckbox.removeAttribute('disabled');
        lockRatioCheckbox.classList.remove('opacity-50', 'cursor-not-allowed');
        downloadBtn.removeAttribute('disabled');
        downloadBtn.classList.remove('opacity-50', 'cursor-not-allowed');

        // Set preview source
        previewImg.src = e.target.result;
        previewImg.classList.remove('hidden');
        placeholder.classList.add('hidden');

        showToast('Image loaded successfully!', 'success');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function processResize() {
    if (!loadedImg) return;

    const w = parseInt(widthInput.value) || 0;
    const h = parseInt(heightInput.value) || 0;

    if (w <= 0 || h <= 0) {
      showToast('Please specify valid dimensions greater than 0.', 'warning');
      return;
    }

    downloadBtn.setAttribute('disabled', 'true');
    downloadBtn.classList.add('opacity-50', 'cursor-not-allowed');
    const originalText = downloadBtn.querySelector('span').innerText;
    downloadBtn.querySelector('span').innerText = 'Processing...';

    try {
      // Create virtual canvas
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      // Draw resized image
      ctx.drawImage(loadedImg, 0, 0, w, h);

      // Determine mime and quality
      const mime = formatSelect.value;
      const quality = parseFloat(qualityInput.value);

      canvas.toBlob((blob) => {
        if (!blob) {
          showToast('Failed to compress image.', 'error');
          return;
        }

        const ext = mime.split('/')[1];
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `nova_resized_${w}x${h}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(a.href), 100);

        showToast('Image scaled and downloaded successfully!', 'success');

        // Re-enable
        downloadBtn.removeAttribute('disabled');
        downloadBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        downloadBtn.querySelector('span').innerText = originalText;
      }, mime, mime === 'image/png' ? undefined : quality);

    } catch (err) {
      console.error(err);
      showToast('Could not resize image.', 'error');
      downloadBtn.removeAttribute('disabled');
      downloadBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      downloadBtn.querySelector('span').innerText = originalText;
    }
  }
}

/**
 * Color Picker & Palette Generator Engine
 */
function initColorPalette() {
  const uploadZone = document.getElementById('palette-upload-zone');
  const fileInput = document.getElementById('palette-file-input');
  const canvas = document.getElementById('palette-canvas');
  const placeholder = document.getElementById('palette-canvas-placeholder');
  const swatchPreview = document.getElementById('picked-color-swatch');
  const hexOutputText = document.getElementById('picked-color-hex');
  const rgbOutputText = document.getElementById('picked-color-rgb');
  const copyHexBtn = document.getElementById('btn-copy-hex');
  const copyRgbBtn = document.getElementById('btn-copy-rgb');
  const paletteGrid = document.getElementById('palette-grid');

  let loadedImg = null;

  // Drag over / drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handlePaletteFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      handlePaletteFile(fileInput.files[0]);
    }
  });

  // Canvas Click event for sampling color values
  canvas.addEventListener('click', (e) => {
    if (!loadedImg) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    // Scale client inputs back to canvas source buffers
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    try {
      const pixel = ctx.getImageData(x, y, 1, 1).data;
      const r = pixel[0];
      const g = pixel[1];
      const b = pixel[2];

      const hex = rgbToHex(r, g, b);
      const rgb = `rgb(${r}, ${g}, ${b})`;

      // Update Sample UI
      swatchPreview.style.backgroundColor = hex;
      hexOutputText.innerText = hex;
      rgbOutputText.innerText = rgb;

      showToast(`Selected Color: ${hex}`, 'info');
    } catch (err) {
      console.error(err);
      showToast('Could not pick color from canvas.', 'error');
    }
  });

  // Copy click actions
  copyHexBtn.addEventListener('click', () => {
    const text = hexOutputText.innerText;
    navigator.clipboard.writeText(text).then(() => {
      showToast('HEX copied to clipboard!', 'success');
    });
  });

  copyRgbBtn.addEventListener('click', () => {
    const text = rgbOutputText.innerText;
    navigator.clipboard.writeText(text).then(() => {
      showToast('RGB copied to clipboard!', 'success');
    });
  });

  function handlePaletteFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        loadedImg = img;
        
        const ctx = canvas.getContext('2d');
        
        // Match canvas dimensions to image size
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        canvas.classList.remove('hidden');
        placeholder.classList.add('hidden');

        // Extract palette
        const palette = extractPaletteColors(img);
        renderPaletteGrid(palette);

        showToast('Image rendered. Click to pick colors!', 'success');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function extractPaletteColors(imgEl) {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = 50;
    tempCanvas.height = 50;
    tempCtx.drawImage(imgEl, 0, 0, 50, 50);

    const imgData = tempCtx.getImageData(0, 0, 50, 50).data;
    const colorBuckets = {};

    for (let i = 0; i < imgData.length; i += 4) {
      const r = imgData[i];
      const g = imgData[i+1];
      const b = imgData[i+2];
      const a = imgData[i+3];

      if (a < 128) continue; // Skip transparency

      const bucketSize = 24;
      const br = Math.round(r / bucketSize) * bucketSize;
      const bg = Math.round(g / bucketSize) * bucketSize;
      const bb = Math.round(b / bucketSize) * bucketSize;

      const key = `${br},${bg},${bb}`;
      if (!colorBuckets[key]) {
        colorBuckets[key] = { count: 0, r: 0, g: 0, b: 0 };
      }
      colorBuckets[key].count++;
      colorBuckets[key].r += r;
      colorBuckets[key].g += g;
      colorBuckets[key].b += b;
    }

    const list = Object.keys(colorBuckets).map(key => {
      const b = colorBuckets[key];
      return {
        r: Math.round(b.r / b.count),
        g: Math.round(b.g / b.count),
        b: Math.round(b.b / b.count),
        count: b.count
      };
    });

    list.sort((a, b) => b.count - a.count);

    return list.slice(0, 5).map(item => rgbToHex(item.r, item.g, item.b));
  }

  function renderPaletteGrid(paletteColors) {
    paletteGrid.innerHTML = '';
    paletteColors.forEach(color => {
      const card = document.createElement('div');
      card.className = 'palette-card';

      card.innerHTML = `
        <div class="palette-swatch" style="background-color: ${color};" title="Click to Copy"></div>
        <span class="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider cursor-pointer hover:text-white transition">${color}</span>
      `;

      // Copy event listener on swatch
      card.querySelector('.palette-swatch').addEventListener('click', () => {
        navigator.clipboard.writeText(color).then(() => {
          showToast(`Copied ${color} to clipboard!`, 'success');
        });
      });

      // Copy event listener on text
      card.querySelector('span').addEventListener('click', () => {
        navigator.clipboard.writeText(color).then(() => {
          showToast(`Copied ${color} to clipboard!`, 'success');
        });
      });

      paletteGrid.appendChild(card);
    });
  }

  function rgbToHex(r, g, b) {
    const clamp = (val) => Math.max(0, Math.min(255, val));
    return "#" + ((1 << 24) + (clamp(r) << 16) + (clamp(g) << 8) + clamp(b)).toString(16).slice(1).toUpperCase();
  }
}

/**
 * EXIF Metadata Viewer logic and UI handlers
 */
function initEXIFViewer() {
  const uploadZone = document.getElementById('exif-upload-zone');
  const fileInput = document.getElementById('exif-file-input');
  
  const filenameVal = document.getElementById('exif-filename');
  const sizeVal = document.getElementById('exif-size');
  const mimeVal = document.getElementById('exif-mime');
  const dimensionsVal = document.getElementById('exif-dimensions');
  const metaList = document.getElementById('exif-meta-list');
  const detailsPanel = document.getElementById('exif-details-panel');
  const placeholder = document.getElementById('exif-placeholder');

  if (!uploadZone || !fileInput) return;

  // Drag & drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processImageMetadata(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      processImageMetadata(fileInput.files[0]);
    }
  });

  function processImageMetadata(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error');
      return;
    }

    // Basic fields
    filenameVal.innerText = file.name;
    sizeVal.innerText = (file.size / 1024).toFixed(2) + ' KB (' + file.size + ' bytes)';
    mimeVal.innerText = file.type;

    // Load dimensions
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        dimensionsVal.innerText = `${img.width} x ${img.height} px`;

        // Other metadata attributes list
        let metaHtml = `
          <div class="flex justify-between border-b border-slate-800/60 py-2.5">
            <span class="text-slate-400">Last Modified</span>
            <span class="text-white font-mono">${new Date(file.lastModified).toLocaleString()}</span>
          </div>
          <div class="flex justify-between border-b border-slate-800/60 py-2.5">
            <span class="text-slate-400">Aspect Ratio</span>
            <span class="text-white font-mono">${(img.width / img.height).toFixed(2)}:1</span>
          </div>
        `;

        // Check for JPEG EXIF segment in binary array
        const arrayBufferReader = new FileReader();
        arrayBufferReader.onload = (event) => {
          const view = new DataView(event.target.result);
          let hasExif = false;

          if (view.byteLength > 2 && view.getUint16(0) === 0xFFD8) {
            // Valid JPEG, search markers
            let offset = 2;
            while (offset < view.byteLength) {
              if (view.getUint16(offset) === 0xFFE1) {
                // APP1 Marker (EXIF)
                hasExif = true;
                break;
              }
              offset += 2;
              if (offset + 2 > view.byteLength) break;
              const markerLength = view.getUint16(offset);
              offset += markerLength;
            }
          }

          metaHtml += `
            <div class="flex justify-between border-b border-slate-800/60 py-2.5">
              <span class="text-slate-400">JPEG EXIF Metadata Marker</span>
              <span class="text-indigo-400 font-bold">${hasExif ? 'Detected (APP1 Block Found)' : 'None Detected'}</span>
            </div>
            <div class="flex justify-between border-b border-slate-800/60 py-2.5">
              <span class="text-slate-400">Color Space</span>
              <span class="text-white font-mono">sRGB</span>
            </div>
            <div class="flex justify-between py-2.5">
              <span class="text-slate-400">Compression Type</span>
              <span class="text-white font-mono">${file.type === 'image/jpeg' ? 'Lossy JPEG DCT' : (file.type === 'image/png' ? 'Lossless DEFLATE' : 'Native WebP')}</span>
            </div>
          `;

          metaList.innerHTML = metaHtml;
        };
        arrayBufferReader.readAsArrayBuffer(file);

        detailsPanel.classList.remove('hidden');
        placeholder.classList.add('hidden');
        showToast('Image metadata processed.', 'success');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
}

/**
 * SVG to PNG Converter logic and UI handlers
 */
function initSVGConverter() {
  const uploadZone = document.getElementById('svg-upload-zone');
  const fileInput = document.getElementById('svg-file-input');
  const xmlInput = document.getElementById('svg-xml-input');
  const convertBtn = document.getElementById('svg-convert-btn');
  const downloadBtn = document.getElementById('svg-download-btn');
  const previewImg = document.getElementById('svg-preview-img');
  const placeholder = document.getElementById('svg-placeholder');

  let pngBlobUrl = null;

  if (!uploadZone || !fileInput || !xmlInput || !convertBtn || !downloadBtn) return;

  // Drag & drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleSVGFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      handleSVGFile(fileInput.files[0]);
    }
  });

  function handleSVGFile(file) {
    if (file.name.split('.').pop().toLowerCase() !== 'svg') {
      showToast('Please upload an SVG file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      xmlInput.value = e.target.result;
      showToast('SVG file loaded into editor.', 'info');
    };
    reader.readAsText(file);
  }

  convertBtn.addEventListener('click', () => {
    const svgXml = xmlInput.value.trim();
    if (!svgXml) {
      showToast('Please paste SVG XML code or upload an SVG file.', 'warning');
      return;
    }

    convertBtn.setAttribute('disabled', 'true');
    convertBtn.classList.add('opacity-50', 'cursor-not-allowed');
    const originalText = convertBtn.innerText;
    convertBtn.innerText = 'Converting...';

    try {
      const blob = new Blob([svgXml], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        
        // Find dimensions in SVG tags or default to 512
        const parser = new DOMParser();
        const doc = parser.parseFromString(svgXml, 'image/svg+xml');
        const svgEl = doc.querySelector('svg');
        
        let width = 512;
        let height = 512;
        
        if (svgEl) {
          if (svgEl.hasAttribute('width')) width = parseFloat(svgEl.getAttribute('width'));
          else if (svgEl.hasAttribute('viewBox')) {
            const parts = svgEl.getAttribute('viewBox').split(/\s+/);
            if (parts.length === 4) width = parseFloat(parts[2]);
          }
          if (svgEl.hasAttribute('height')) height = parseFloat(svgEl.getAttribute('height'));
          else if (svgEl.hasAttribute('viewBox')) {
            const parts = svgEl.getAttribute('viewBox').split(/\s+/);
            if (parts.length === 4) height = parseFloat(parts[3]);
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob((pngBlob) => {
          if (pngBlobUrl) URL.revokeObjectURL(pngBlobUrl);
          pngBlobUrl = URL.createObjectURL(pngBlob);

          previewImg.src = pngBlobUrl;
          previewImg.classList.remove('hidden');
          placeholder.classList.add('hidden');
          
          downloadBtn.removeAttribute('disabled');
          downloadBtn.classList.remove('opacity-50', 'cursor-not-allowed');

          convertBtn.removeAttribute('disabled');
          convertBtn.classList.remove('opacity-50', 'cursor-not-allowed');
          convertBtn.innerText = originalText;
          URL.revokeObjectURL(url); // clean up

          showToast('SVG successfully rendered to PNG!', 'success');
        }, 'image/png');
      };
      img.onerror = () => {
        showToast('Error rendering SVG. Please check if the XML syntax is valid.', 'error');
        convertBtn.removeAttribute('disabled');
        convertBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        convertBtn.innerText = originalText;
        URL.revokeObjectURL(url);
      };
      img.src = url;

    } catch (err) {
      console.error(err);
      showToast('Conversion failed.', 'error');
      convertBtn.removeAttribute('disabled');
      convertBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      convertBtn.innerText = originalText;
    }
  });

  downloadBtn.addEventListener('click', () => {
    if (!pngBlobUrl) return;
    const a = document.createElement('a');
    a.href = pngBlobUrl;
    a.download = `nova_converted_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('PNG downloaded.', 'success');
  });
}
