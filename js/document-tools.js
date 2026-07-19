/**
 * Multi-Tool Utility Web Application - Text & Image to PDF Builder Business Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initDocumentToolsTabs();
  initPDFBuilder();
  initJSONFormatter();
  initMarkdownEditor();
  initQRGenerator();
  initWordCounter();
  initURLEncoder();
});

function initPDFBuilder() {
  // Elements state list
  let pdfElements = [];

  // Tab buttons
  const textTabBtn = document.getElementById('pdf-add-text-tab');
  const imageTabBtn = document.getElementById('pdf-add-image-tab');
  
  // Panel forms
  const textPanel = document.getElementById('pdf-text-panel');
  const imagePanel = document.getElementById('pdf-image-panel');

  // Input elements
  const textInput = document.getElementById('pdf-text-input');
  const addTextBtn = document.getElementById('pdf-add-text-btn');
  const imageUploadZone = document.getElementById('pdf-upload-zone');
  const imageFileInput = document.getElementById('pdf-file-input');

  // Queue Elements list
  const elementsCountEl = document.getElementById('pdf-elements-count');
  const elementsListEl = document.getElementById('pdf-elements-list');
  const listEmptyPlaceholder = document.getElementById('pdf-list-empty');
  const generatePdfBtn = document.getElementById('pdf-generate-btn');

  // Switch tabs (Form input toggle)
  textTabBtn.addEventListener('click', () => {
    setActiveTab(textTabBtn, imageTabBtn, textPanel, imagePanel);
  });

  imageTabBtn.addEventListener('click', () => {
    setActiveTab(imageTabBtn, textTabBtn, imagePanel, textPanel);
  });

  function setActiveTab(activeBtn, inactiveBtn, activePanel, inactivePanel) {
    activeBtn.classList.add('text-indigo-400', 'bg-indigo-500/5', 'border-indigo-500/20');
    activeBtn.classList.remove('text-slate-400', 'hover:text-slate-200', 'border-transparent');
    inactiveBtn.classList.remove('text-indigo-400', 'bg-indigo-500/5', 'border-indigo-500/20');
    inactiveBtn.classList.add('text-slate-400', 'hover:text-slate-200', 'border-transparent');
    activePanel.classList.remove('hidden');
    inactivePanel.classList.add('hidden');
  }

  // Add text element button handler
  addTextBtn.addEventListener('click', () => {
    const textVal = textInput.value.trim();
    if (!textVal) {
      showToast('Please enter some text before adding.', 'warning');
      return;
    }

    // Add to list
    pdfElements.push({
      id: generateUUID(),
      type: 'text',
      value: textVal,
      name: textVal.substring(0, 45) + (textVal.length > 45 ? '...' : '')
    });

    // Reset input
    textInput.value = '';
    
    // Refresh UI
    renderElementsList();
    showToast('Text block added to document.', 'success');
  });

  // Drag and drop for PDF images upload
  imageUploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    imageUploadZone.classList.add('drag-over');
  });

  imageUploadZone.addEventListener('dragleave', () => {
    imageUploadZone.classList.remove('drag-over');
  });

  imageUploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    imageUploadZone.classList.remove('drag-over');
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageFiles(e.dataTransfer.files);
    }
  });

  imageFileInput.addEventListener('change', () => {
    if (imageFileInput.files && imageFileInput.files.length > 0) {
      handleImageFiles(imageFileInput.files);
    }
  });

  /**
   * Process multiple files and convert to dataURLs asynchronously
   */
  async function handleImageFiles(files) {
    let imagesAdded = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) {
        continue;
      }

      await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          pdfElements.push({
            id: generateUUID(),
            type: 'image',
            value: e.target.result, // base64 dataURL
            name: file.name
          });
          imagesAdded++;
          resolve();
        };
        reader.readAsDataURL(file);
      });
    }

    if (imagesAdded > 0) {
      renderElementsList();
      showToast(`Added ${imagesAdded} image(s) to the document.`, 'success');
    } else {
      showToast('No valid images were uploaded.', 'error');
    }
    
    // Reset file input value to allow uploading same file again
    imageFileInput.value = '';
  }

  /**
   * Render organizer list from pdfElements array
   */
  function renderElementsList() {
    // Clear list but save placeholder
    const listChildren = Array.from(elementsListEl.children);
    listChildren.forEach(child => {
      if (child.id !== 'pdf-list-empty') {
        child.remove();
      }
    });

    const count = pdfElements.length;
    elementsCountEl.innerText = `${count} Element${count === 1 ? '' : 's'}`;

    if (count === 0) {
      listEmptyPlaceholder.classList.remove('hidden');
      elementsListEl.classList.add('flex', 'items-center', 'justify-center');
      generatePdfBtn.setAttribute('disabled', 'true');
      generatePdfBtn.classList.add('opacity-50', 'cursor-not-allowed');
      return;
    }

    listEmptyPlaceholder.classList.add('hidden');
    elementsListEl.classList.remove('flex', 'items-center', 'justify-center');
    generatePdfBtn.removeAttribute('disabled');
    generatePdfBtn.classList.remove('opacity-50', 'cursor-not-allowed');

    // Build DOM elements for each list item
    pdfElements.forEach((element, index) => {
      const card = document.createElement('div');
      card.className = 'pdf-item-card flex items-center justify-between p-4 rounded-xl border border-slate-800/80 bg-slate-900/40 relative';
      
      let previewHtml = '';
      if (element.type === 'text') {
        previewHtml = `
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <span class="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 text-sm font-semibold shrink-0">Aa</span>
            <div class="min-w-0">
              <span class="text-xs font-bold text-slate-300 block">Text Paragraph</span>
              <p class="text-[10px] text-slate-400 truncate mt-0.5">${escapeHTML(element.name)}</p>
            </div>
          </div>
        `;
      } else {
        previewHtml = `
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <div class="w-10 h-10 rounded border border-slate-700 bg-slate-950 overflow-hidden shrink-0">
              <img src="${element.value}" class="w-full h-full object-cover">
            </div>
            <div class="min-w-0">
              <span class="text-xs font-bold text-slate-300 block">Image Page</span>
              <p class="text-[10px] text-slate-400 truncate mt-0.5">${escapeHTML(element.name)}</p>
            </div>
          </div>
        `;
      }

      // Suffix sorting buttons
      const upDisabled = index === 0 ? 'disabled opacity-30 cursor-not-allowed' : '';
      const downDisabled = index === count - 1 ? 'disabled opacity-30 cursor-not-allowed' : '';

      card.innerHTML = `
        ${previewHtml}
        <div class="flex items-center gap-1.5 shrink-0 ml-4">
          <!-- Move Up -->
          <button class="btn-move-up p-1.5 rounded-lg border border-slate-800 hover:border-slate-700 hover:bg-slate-800/50 text-slate-400 hover:text-white transition cursor-pointer" ${upDisabled} data-index="${index}" title="Move Up">
            🔼
          </button>
          <!-- Move Down -->
          <button class="btn-move-down p-1.5 rounded-lg border border-slate-800 hover:border-slate-700 hover:bg-slate-800/50 text-slate-400 hover:text-white transition cursor-pointer" ${downDisabled} data-index="${index}" title="Move Down">
            🔽
          </button>
          <!-- Delete -->
          <button class="btn-delete-element p-1.5 rounded-lg border border-rose-950/40 hover:border-rose-500/50 hover:bg-rose-500/10 text-rose-400 transition cursor-pointer" data-index="${index}" title="Delete">
            ❌
          </button>
        </div>
      `;

      elementsListEl.appendChild(card);
    });

    // Attach listeners to newly created buttons
    document.querySelectorAll('.btn-move-up').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(btn.getAttribute('data-index'));
        if (index > 0) {
          // Swap indices
          const temp = pdfElements[index];
          pdfElements[index] = pdfElements[index - 1];
          pdfElements[index - 1] = temp;
          renderElementsList();
        }
      });
    });

    document.querySelectorAll('.btn-move-down').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.getAttribute('data-index'));
        if (index < pdfElements.length - 1) {
          // Swap indices
          const temp = pdfElements[index];
          pdfElements[index] = pdfElements[index + 1];
          pdfElements[index + 1] = temp;
          renderElementsList();
        }
      });
    });

    document.querySelectorAll('.btn-delete-element').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.getAttribute('data-index'));
        pdfElements.splice(index, 1);
        renderElementsList();
        showToast('Element removed.', 'info');
      });
    });
  }

  // Generate & Save PDF listener
  generatePdfBtn.addEventListener('click', compilePDF);

  /**
   * PDF Compilation logic using jsPDF
   */
  async function compilePDF() {
    if (pdfElements.length === 0) return;

    // Loading states
    generatePdfBtn.setAttribute('disabled', 'true');
    generatePdfBtn.classList.add('opacity-50', 'cursor-not-allowed');
    const originalText = generatePdfBtn.querySelector('span').innerText;
    generatePdfBtn.querySelector('span').innerText = 'Compiling PDF...';

    showToast('Compiling document pages...', 'info');

    try {
      const { jsPDF } = window.jspdf;
      // standard A4 layout in portrait
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });

      const pageHeight = doc.internal.pageSize.getHeight(); // ~297mm
      const pageWidth = doc.internal.pageSize.getWidth(); // ~210mm
      const margin = 15; // 15mm margins
      const printWidth = pageWidth - (margin * 2); // ~180mm
      const printHeight = pageHeight - (margin * 2); // ~267mm

      for (let index = 0; index < pdfElements.length; index++) {
        const element = pdfElements[index];

        // If not the very first element, add a new page
        if (index > 0) {
          doc.addPage();
        }

        if (element.type === 'text') {
          // Render plain text elements supporting page overflows
          doc.setFont("helvetica", "normal");
          doc.setFontSize(11);
          doc.setTextColor(30, 41, 59); // deep slate slate-900

          const lines = doc.splitTextToSize(element.value, printWidth);
          const lineSpacing = 6;
          let cursorY = margin;

          for (let l = 0; l < lines.length; l++) {
            if (cursorY + lineSpacing > pageHeight - margin) {
              doc.addPage();
              cursorY = margin;
            }
            doc.text(lines[l], margin, cursorY);
            cursorY += lineSpacing;
          }
        } else if (element.type === 'image') {
          // Render images elements fitting cleanly inside print dimensions
          const img = new Image();
          img.src = element.value;
          
          await new Promise(resolve => {
            img.onload = resolve;
          });

          let w = img.width;
          let h = img.height;

          // Aspect ratio scaling
          const wRatio = printWidth / w;
          const hRatio = printHeight / h;
          const scale = Math.min(wRatio, hRatio);

          const dWidth = w * scale;
          const dHeight = h * scale;

          // Centering offsets
          const xOffset = margin + (printWidth - dWidth) / 2;
          const yOffset = margin + (printHeight - dHeight) / 2;

          // Extract format from DataURL if possible, default to JPEG
          const mimeMatch = element.value.match(/^data:(image\/[a-z0-9]+);base64,/);
          let format = 'JPEG';
          if (mimeMatch && mimeMatch[1]) {
            const extracted = mimeMatch[1].split('/')[1].toUpperCase();
            if (['PNG', 'JPEG', 'JPG', 'WEBP'].includes(extracted)) {
              format = extracted;
            }
          }

          doc.addImage(element.value, format, xOffset, yOffset, dWidth, dHeight);
        }
      }

      showToast('Saving file...', 'info');
      doc.save(`nova_document_${Date.now()}.pdf`);
      showToast('PDF compiled successfully!', 'success');

    } catch (err) {
      console.error(err);
      showToast('Could not compile PDF. Try smaller images.', 'error');
    } finally {
      // Re-enable
      generatePdfBtn.removeAttribute('disabled');
      generatePdfBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      generatePdfBtn.querySelector('span').innerText = originalText;
    }
  }

  // Simple Helpers
  function generateUUID() {
    return 'id-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now();
  }

  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

/**
 * Controller for subnavigation within Document Tools section
 */
function initDocumentToolsTabs() {
  const tabs = document.querySelectorAll('.doc-tool-tab-btn');
  const containers = document.querySelectorAll('.doc-tool-container');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTool = tab.getAttribute('data-doc-tool');

      // Update active tab styling
      tabs.forEach(t => {
        t.classList.remove('text-indigo-400', 'bg-indigo-500/5', 'border-indigo-500');
        t.classList.add('text-slate-400', 'hover:text-slate-200', 'hover:border-slate-700', 'border-transparent');
      });
      tab.classList.add('text-indigo-400', 'bg-indigo-500/5', 'border-indigo-500');
      tab.classList.remove('text-slate-400', 'hover:text-slate-200', 'hover:border-slate-700', 'border-transparent');

      // Toggle container panels
      containers.forEach(container => {
        if (container.id === `${targetTool}-tool-container`) {
          container.classList.remove('hidden');
        } else {
          container.classList.add('hidden');
        }
      });
    });
  });
}

/**
 * JSON Formatter, Highlighter, and Coordinate-based syntax validator
 */
function initJSONFormatter() {
  const jsonInput = document.getElementById('json-input');
  const jsonOutput = document.getElementById('json-output');
  const jsonStatus = document.getElementById('json-status');
  const jsonErrorPanel = document.getElementById('json-error-panel');
  const jsonErrorMessage = document.getElementById('json-error-message');
  const formatBtn = document.getElementById('json-format-btn');
  const clearBtn = document.getElementById('json-clear-btn');
  const copyBtn = document.getElementById('json-copy-btn');

  jsonInput.addEventListener('input', validateJSONLive);

  formatBtn.addEventListener('click', () => {
    const rawVal = jsonInput.value.trim();
    if (!rawVal) {
      showToast('Please enter some JSON first.', 'warning');
      return;
    }
    try {
      const parsed = JSON.parse(rawVal);
      const formatted = JSON.stringify(parsed, null, 2);
      jsonOutput.innerHTML = colorizeJson(formatted);
      
      // Update Status UI
      jsonStatus.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Validated';
      jsonStatus.className = 'px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-emerald-500/30 bg-emerald-500/5 text-emerald-400';
      jsonErrorPanel.classList.add('hidden');
      
      showToast('JSON formatted successfully!', 'success');
    } catch (err) {
      console.error(err);
      
      const lineText = getJsonErrorLine(rawVal, err);
      jsonErrorMessage.innerText = `${lineText}: ${err.message}`;
      jsonErrorPanel.classList.remove('hidden');
      
      // Update Status UI
      jsonStatus.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Invalid';
      jsonStatus.className = 'px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-rose-500/30 bg-rose-500/5 text-rose-400';
      
      showToast('Invalid JSON syntax detected.', 'error');
    }
  });

  clearBtn.addEventListener('click', () => {
    jsonInput.value = '';
    jsonOutput.innerHTML = 'Your pretty JSON will appear here...';
    jsonErrorPanel.classList.add('hidden');
    jsonStatus.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Empty';
    jsonStatus.className = 'px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-slate-800 bg-slate-900/50 text-slate-400';
    showToast('Input cleared.', 'info');
  });

  copyBtn.addEventListener('click', () => {
    const formattedText = jsonOutput.innerText;
    if (!formattedText || formattedText.startsWith('Your pretty JSON')) {
      showToast('Nothing to copy yet.', 'warning');
      return;
    }
    navigator.clipboard.writeText(formattedText).then(() => {
      showToast('Copied formatted JSON to clipboard!', 'success');
    }).catch(err => {
      console.error('Copy error', err);
      showToast('Failed to copy JSON.', 'error');
    });
  });

  function validateJSONLive() {
    const rawVal = jsonInput.value.trim();
    if (!rawVal) {
      jsonStatus.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Empty';
      jsonStatus.className = 'px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-slate-800 bg-slate-900/50 text-slate-400';
      jsonErrorPanel.classList.add('hidden');
      return;
    }
    try {
      JSON.parse(rawVal);
      jsonStatus.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Valid';
      jsonStatus.className = 'px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-emerald-500/30 bg-emerald-500/5 text-emerald-400';
      jsonErrorPanel.classList.add('hidden');
    } catch (err) {
      jsonStatus.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Invalid';
      jsonStatus.className = 'px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-rose-500/30 bg-rose-500/5 text-rose-400';
    }
  }

  function getJsonErrorLine(rawJson, err) {
    const posMatch = err.message.match(/at position (\d+)/);
    if (posMatch && posMatch[1]) {
      const position = parseInt(posMatch[1]);
      const lines = rawJson.substring(0, position).split('\n');
      return `Line ${lines.length}`;
    }
    const lineMatch = err.message.match(/line (\d+)/i);
    if (lineMatch && lineMatch[1]) {
      return `Line ${lineMatch[1]}`;
    }
    return 'JSON Syntax Error';
  }

  function colorizeJson(json) {
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, function (match) {
      let cls = 'text-amber-400'; // number
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'text-indigo-400 font-semibold'; // key
        } else {
          cls = 'text-emerald-400'; // string
        }
      } else if (/true|false/.test(match)) {
        cls = 'text-purple-400'; // boolean
      } else if (/null/.test(match)) {
        cls = 'text-slate-500'; // null
      }
      return '<span class="' + cls + '">' + match + '</span>';
    });
  }
}

/**
 * Markdown to HTML split live editor engine
 */
function initMarkdownEditor() {
  const mdInput = document.getElementById('md-input');
  const mdOutput = document.getElementById('md-output');
  const clearBtn = document.getElementById('md-clear-btn');
  const copyBtn = document.getElementById('md-copy-btn');

  mdInput.addEventListener('input', () => {
    const val = mdInput.value.trim();
    if (!val) {
      mdOutput.innerHTML = '<p class="text-slate-500 text-sm italic">Live preview of your markdown will render here...</p>';
      return;
    }
    mdOutput.innerHTML = parseMarkdown(mdInput.value);
  });

  clearBtn.addEventListener('click', () => {
    mdInput.value = '';
    mdOutput.innerHTML = '<p class="text-slate-500 text-sm italic">Live preview of your markdown will render here...</p>';
    showToast('Markdown editor cleared.', 'info');
  });

  copyBtn.addEventListener('click', () => {
    const htmlOutput = mdOutput.innerHTML;
    if (htmlOutput.includes('Live preview of your markdown')) {
      showToast('No HTML content to copy.', 'warning');
      return;
    }
    navigator.clipboard.writeText(htmlOutput).then(() => {
      showToast('HTML copied to clipboard!', 'success');
    }).catch(err => {
      console.error(err);
      showToast('Could not copy HTML.', 'error');
    });
  });

  function parseMarkdown(mdText) {
    let html = mdText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
      
    // Code blocks (multiline)
    html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
      return `<pre><code>${code.trim()}</code></pre>`;
    });
    
    // Headings (using anchors)
    html = html.replace(/^###### (.*?)$/gm, '<h6>$1</h6>');
    html = html.replace(/^##### (.*?)$/gm, '<h5>$1</h5>');
    html = html.replace(/^#### (.*?)$/gm, '<h4>$1</h4>');
    html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');
    
    // Blockquotes
    html = html.replace(/^&gt; (.*?)$/gm, '<blockquote>$1</blockquote>');
    
    // Unordered Lists
    html = html.replace(/^\- (.*?)$/gm, '<li>$1</li>');
    html = html.replace(/^\* (.*?)$/gm, '<li>$1</li>');
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Italics
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Inline code
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');
    
    // Links
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');
    
    // Paragraph compilation
    const blocks = html.split(/\n\n+/);
    html = blocks.map(block => {
      block = block.trim();
      if (!block) return '';
      if (block.startsWith('<h') || block.startsWith('<pre') || block.startsWith('<blockquote') || block.startsWith('<li')) {
        return block;
      }
      return `<p>${block.replace(/\n/g, '<br>')}</p>`;
    }).join('\n');
    
    return html;
  }
}

/**
 * QR Code generator with foreground/background selectors and high-res canvas exports
 */
function initQRGenerator() {
  const qrInput = document.getElementById('qr-input');
  const qrColorDark = document.getElementById('qr-color-dark');
  const qrColorLight = document.getElementById('qr-color-light');
  const qrColorDarkHex = document.getElementById('qr-color-dark-hex');
  const qrColorLightHex = document.getElementById('qr-color-light-hex');
  const qrSize = document.getElementById('qr-size');
  const qrSizeVal = document.getElementById('qr-size-val');
  const qrCanvas = document.getElementById('qr-canvas');
  const downloadBtn = document.getElementById('qr-download-btn');

  qrInput.addEventListener('input', generateQRCode);
  qrColorDark.addEventListener('input', (e) => {
    qrColorDarkHex.innerText = e.target.value.toUpperCase();
    generateQRCode();
  });
  qrColorLight.addEventListener('input', (e) => {
    qrColorLightHex.innerText = e.target.value.toUpperCase();
    generateQRCode();
  });
  qrSize.addEventListener('input', (e) => {
    qrSizeVal.innerText = `${e.target.value} x ${e.target.value} px`;
    generateQRCode();
  });

  downloadBtn.addEventListener('click', () => {
    const dataURL = qrCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataURL;
    a.download = `nova_qr_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('QR Code downloaded as PNG!', 'success');
  });

  // Initial draw
  setTimeout(generateQRCode, 150);

  function generateQRCode() {
    const textVal = qrInput.value.trim();
    if (!textVal) return;

    const size = parseInt(qrSize.value);
    const darkColor = qrColorDark.value;
    const lightColor = qrColorLight.value;

    if (window.QRCode) {
      window.QRCode.toCanvas(qrCanvas, textVal, {
        width: size,
        margin: 2,
        color: {
          dark: darkColor,
          light: lightColor
        },
        errorCorrectionLevel: 'H'
      }, function (err) {
        if (err) {
          console.error(err);
          showToast('Failed to generate QR Code.', 'error');
        }
      });
    }
  }
}

/**
 * Word & Character Counter logic and UI handlers
 */
function initWordCounter() {
  const textInput = document.getElementById('word-input');
  const wordCount = document.getElementById('word-count-val');
  const charCount = document.getElementById('char-count-val');
  const paraCount = document.getElementById('para-count-val');
  const readingTime = document.getElementById('reading-time-val');

  if (!textInput || !wordCount || !charCount || !paraCount || !readingTime) return;

  textInput.addEventListener('input', () => {
    const text = textInput.value;
    
    // Character count (including spaces)
    const chars = text.length;

    // Word count (split by spaces/whitespace, filtering out empty strings)
    const wordsArray = text.trim().split(/\s+/).filter(w => w.length > 0);
    const words = wordsArray.length;

    // Paragraph count (split by double/multiple newlines, filter empty blocks)
    const paragraphsArray = text.split(/\n+/).filter(p => p.trim().length > 0);
    const paragraphs = paragraphsArray.length;

    // Reading time (average 200 words per minute)
    const minutes = words / 200;
    const seconds = Math.round(minutes * 60);
    let timeStr = '0s';
    if (seconds >= 60) {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      timeStr = `${m}m ${s}s`;
    } else {
      timeStr = `${seconds}s`;
    }

    wordCount.innerText = words;
    charCount.innerText = chars;
    paraCount.innerText = paragraphs;
    readingTime.innerText = timeStr;
  });
}

/**
 * URL Encoder/Decoder logic and UI handlers
 */
function initURLEncoder() {
  const rawInput = document.getElementById('url-raw-input');
  const encodedOutput = document.getElementById('url-encoded-output');
  const clearBtn = document.getElementById('url-clear-btn');

  if (!rawInput || !encodedOutput || !clearBtn) return;

  // Track event loops to prevent infinite recursive calls
  let isUpdating = false;

  rawInput.addEventListener('input', () => {
    if (isUpdating) return;
    isUpdating = true;
    try {
      const val = rawInput.value;
      encodedOutput.value = encodeURIComponent(val);
    } catch (err) {
      console.error(err);
    }
    isUpdating = false;
  });

  encodedOutput.addEventListener('input', () => {
    if (isUpdating) return;
    isUpdating = true;
    try {
      const val = encodedOutput.value;
      rawInput.value = decodeURIComponent(val);
    } catch (err) {
      // Don't crash on invalid/incomplete percent-encoded sequences
    }
    isUpdating = false;
  });

  clearBtn.addEventListener('click', () => {
    rawInput.value = '';
    encodedOutput.value = '';
    showToast('URL Encoder cleared.', 'info');
  });
}

