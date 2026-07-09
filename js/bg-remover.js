/**
 * Multi-Tool Utility Web Application - AI Background Remover ESM Logic
 */

import { removeBackground } from 'https://cdn.jsdelivr.net/npm/@imgly/background-removal/+esm';

document.addEventListener('DOMContentLoaded', () => {
  initBGRemover();
});

function initBGRemover() {
  const uploadZone = document.getElementById('bg-remover-upload-zone');
  const fileInput = document.getElementById('bg-remover-file-input');
  
  // Progress elements
  const progressContainer = document.getElementById('bg-remover-progress-container');
  const progressBar = document.getElementById('bg-remover-progress-bar');
  const progressText = document.getElementById('bg-remover-progress-text');
  const progressPercentText = document.getElementById('bg-remover-progress-percent');

  // Results elements
  const resultsContainer = document.getElementById('bg-remover-results');
  const originalPreview = document.getElementById('bg-remover-original-preview');
  const outputPreview = document.getElementById('bg-remover-output-preview');
  const downloadBtn = document.getElementById('bg-remover-download-btn');

  let selectedFile = null;

  // Drag over and drop handlers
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
      processSelectedImage(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      processSelectedImage(fileInput.files[0]);
    }
  });

  // Automated Test Hook
  const titleEl = document.getElementById('bg-remover-title');
  if (titleEl) {
    titleEl.addEventListener('click', async () => {
      try {
        showToast('Test hook: Fetching mock image...', 'info');
        const response = await fetch('mock_sprite_sheet_1783497041828.png');
        const blob = await response.blob();
        const file = new File([blob], 'mock_sprite_sheet_1783497041828.png', { type: 'image/png' });
        processSelectedImage(file);
      } catch (err) {
        console.error('Test hook error:', err);
        showToast('Test hook image fetch failed.', 'error');
      }
    });
  }

  /**
   * Reads target file, shows original preview and triggers removal
   */
  function processSelectedImage(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error');
      return;
    }

    selectedFile = file;

    // Show initial original preview image
    const reader = new FileReader();
    reader.onload = (e) => {
      originalPreview.src = e.target.result;
      
      // Clear output preview
      outputPreview.removeAttribute('src');
      
      // Hide results initially, show progress
      resultsContainer.classList.add('hidden');
      
      // Trigger local processing
      runBackgroundRemoval();
    };
    reader.readAsDataURL(file);
  }

  /**
   * Run client-side segmentation with progress tracking
   */
  async function runBackgroundRemoval() {
    if (!selectedFile) return;

    // Show progress panel
    progressContainer.classList.remove('hidden');
    updateProgress(0, 'Initializing local AI model (WASM)...');

    const config = {
      progress: (key, current, total) => {
        const percent = Math.round((current / total) * 100);
        let resourceName = 'neural net weights';
        
        if (key.includes('ort-wasm')) {
          resourceName = 'WASM compiler core';
        } else if (key.includes('model.onnx') || key.includes('model.json')) {
          resourceName = 'image segmentation model (35MB)';
        }
        
        updateProgress(percent, `Downloading ${resourceName}...`);
      }
    };

    try {
      showToast('Loading AI segmentation assets...', 'info');

      // Call imgly removeBackground
      const processedBlob = await removeBackground(selectedFile, config);

      updateProgress(100, 'Finishing up processing...');

      // Build output download references
      const url = URL.createObjectURL(processedBlob);
      outputPreview.src = url;
      
      downloadBtn.onclick = (e) => {
        e.preventDefault();
        const a = document.createElement('a');
        a.href = url;
        a.download = `nova_no_bg_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Transparent PNG downloaded!', 'success');
      };

      // Show results, hide progress panel
      progressContainer.classList.add('hidden');
      resultsContainer.classList.remove('hidden');
      
      showToast('Background removed successfully!', 'success');
    } catch (err) {
      console.error(err);
      progressContainer.classList.add('hidden');
      showToast('Could not process image. Check model loading permissions.', 'error');
    }
  }

  function updateProgress(percent, text) {
    progressBar.style.width = `${percent}%`;
    progressPercentText.innerText = `${percent}%`;
    progressText.innerText = text;
  }

  // Simple copy of standard Toast alert system
  function showToast(message, type = 'info') {
    const existingContainer = document.getElementById('toast-container');
    if (existingContainer) {
      existingContainer.remove();
    }

    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 md:px-0';
    document.body.appendChild(container);

    const toast = document.createElement('div');
    
    let bgColor = 'bg-slate-900';
    let borderColor = 'border-slate-700';
    let textColor = 'text-slate-100';
    let icon = 'ℹ️';

    if (type === 'success') {
      bgColor = 'bg-slate-900/90';
      borderColor = 'border-emerald-500/50';
      textColor = 'text-emerald-300';
      icon = '✅';
    } else if (type === 'error') {
      bgColor = 'bg-slate-900/90';
      borderColor = 'border-rose-500/50';
      textColor = 'text-rose-300';
      icon = '🚨';
    } else if (type === 'info') {
      bgColor = 'bg-slate-900/90';
      borderColor = 'border-indigo-500/50';
      textColor = 'text-indigo-300';
      icon = '✨';
    }

    toast.className = `flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-md transition-all duration-300 transform translate-y-2 opacity-0 glow-indigo ${bgColor} ${borderColor} ${textColor}`;
    toast.innerHTML = `
      <span class="text-lg">${icon}</span>
      <p class="text-sm font-medium">${message}</p>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
    }, 10);

    setTimeout(() => {
      toast.classList.add('translate-y-2', 'opacity-0');
      setTimeout(() => {
        container.remove();
      }, 300);
    }, 3500);
  }
}
