/**
 * NovaTools - Premium UX & Compliance Enhancements
 * Handles Global Search, Recently Used History Dashboard, and Cookie Consent
 */

const toolsList = [
  { id: "age-calc", name: "Age Calculator", sectionId: "calculators-section", tabAttr: "age", containerId: "age-calc-container", category: "Calculators", icon: "📅", desc: "Calculate exact chronological age and milestones." },
  { id: "emi-calc", name: "Loan & EMI Calculator", sectionId: "calculators-section", tabAttr: "emi", containerId: "emi-calc-container", category: "Calculators", icon: "💰", desc: "Analyze mortgage repayments and amortization." },
  { id: "pct-calc", name: "Percentage Calculator", sectionId: "calculators-section", tabAttr: "pct", containerId: "pct-calc-container", category: "Calculators", icon: "📊", desc: "Compute percentages and relative proportions." },
  { id: "currency-calc", name: "Currency & Crypto Converter", sectionId: "calculators-section", tabAttr: "currency", containerId: "currency-calc-container", category: "Calculators", icon: "💱", desc: "Convert foreign exchange fiat and cryptocurrencies." },
  { id: "dca-calc", name: "DCA Investment Simulator", sectionId: "calculators-section", tabAttr: "dca", containerId: "dca-calc-container", category: "Calculators", icon: "📈", desc: "Compounding returns and dollar cost averaging." },
  { id: "discount-calc", name: "Discount & Sales Tax", sectionId: "calculators-section", tabAttr: "discount", containerId: "discount-calc-container", category: "Calculators", icon: "🏷️", desc: "Calculate final price with discounts and sales tax." },
  { id: "unit-calc", name: "Unit Converter", sectionId: "calculators-section", tabAttr: "unit", containerId: "unit-calc-container", category: "Calculators", icon: "📏", desc: "Convert length, weight, and temperature units instantly." },
  { id: "cutter-tool", name: "Sprite Sheet Cutter", sectionId: "image-tools-section", tabAttr: "cutter", containerId: "cutter-tool-container", category: "Image Tools", icon: "✂️", desc: "Slice sprite sheets and texture atlases." },
  { id: "bg-remover-tool", name: "AI Background Remover", sectionId: "image-tools-section", tabAttr: "bg-remover", containerId: "bg-remover-tool-container", category: "Image Tools", icon: "🤖", desc: "Erase backgrounds locally using WASM model." },
  { id: "resizer-tool", name: "Image Resizer", sectionId: "image-tools-section", tabAttr: "resizer", containerId: "resizer-tool-container", category: "Image Tools", icon: "🖼️", desc: "Scale dimensions and transcode image formats." },
  { id: "palette-tool", name: "Color Palette & Picker", sectionId: "image-tools-section", tabAttr: "palette", containerId: "palette-tool-container", category: "Image Tools", icon: "🎨", desc: "Pick colors from pixels and extract dominant tones." },
  { id: "exif-tool", name: "EXIF Metadata Viewer", sectionId: "image-tools-section", tabAttr: "exif", containerId: "exif-tool-container", category: "Image Tools", icon: "ℹ️", desc: "Extract metadata and details from local images." },
  { id: "svg-tool", name: "SVG to PNG Converter", sectionId: "image-tools-section", tabAttr: "svg-conv", containerId: "svg-tool-container", category: "Image Tools", icon: "🔄", desc: "Convert vector SVG graphics into PNG raster images." },
  { id: "pdf-tool", name: "PDF Builder", sectionId: "document-tools-section", tabAttr: "pdf", containerId: "pdf-tool-container", category: "Document Tools", icon: "📝", desc: "Merge images and text into structured PDFs." },
  { id: "json-tool", name: "JSON Formatter", sectionId: "document-tools-section", tabAttr: "json", containerId: "json-tool-container", category: "Document Tools", icon: "💻", desc: "Format, validate, and pretty-print JSON code." },
  { id: "markdown-tool", name: "Markdown Editor", sectionId: "document-tools-section", tabAttr: "markdown", containerId: "markdown-tool-container", category: "Document Tools", icon: "📝", desc: "Edit markdown text with real-time HTML rendering." },
  { id: "qr-tool", name: "QR Generator", sectionId: "document-tools-section", tabAttr: "qr", containerId: "qr-tool-container", category: "Document Tools", icon: "🔳", desc: "Create high-definition customizable QR codes." },
  { id: "word-counter-tool", name: "Word & Character Counter", sectionId: "document-tools-section", tabAttr: "word-counter", containerId: "word-counter-tool-container", category: "Document Tools", icon: "🧮", desc: "Live character, word, paragraph, and reading time counter." },
  { id: "url-tool", name: "URL Encoder/Decoder", sectionId: "document-tools-section", tabAttr: "url-encode", containerId: "url-encode-tool-container", category: "Document Tools", icon: "🔗", desc: "Encode or decode query string parameters in real-time." }
];

document.addEventListener('DOMContentLoaded', () => {
  initSearch();
  initRecentHistory();
  initCookieConsent();
  trackManualClicks();
});

/**
 * Real-time Search Logic in Sidebar
 */
function initSearch() {
  const searchInput = document.getElementById('tool-search');
  if (!searchInput) return;

  // Create search results dropdown container in DOM if it doesn't exist
  let resultsBox = document.getElementById('search-results-box');
  if (!resultsBox) {
    resultsBox = document.createElement('div');
    resultsBox = document.createElement('div');
    resultsBox.id = 'search-results-box';
    resultsBox.className = 'absolute left-0 right-0 mt-2 z-50 max-h-72 overflow-y-auto rounded-2xl border border-slate-800 bg-[#0e1322]/95 backdrop-blur-md shadow-2xl p-2 hidden';
    searchInput.parentNode.appendChild(resultsBox);
  }

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase().trim();
    if (!query) {
      resultsBox.classList.add('hidden');
      return;
    }

    const matches = toolsList.filter(tool => 
      tool.name.toLowerCase().includes(query) || 
      tool.category.toLowerCase().includes(query) ||
      tool.desc.toLowerCase().includes(query)
    );

    if (matches.length === 0) {
      resultsBox.innerHTML = `
        <div class="px-4 py-3 text-xs text-slate-500 italic">No matching utilities found</div>
      `;
    } else {
      resultsBox.innerHTML = matches.map(tool => `
        <button data-tool-id="${tool.id}" class="search-result-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-indigo-600/10 text-left transition group cursor-pointer">
          <span class="text-lg bg-indigo-500/10 p-1.5 rounded-lg border border-indigo-500/20 group-hover:bg-indigo-500/20 group-hover:border-indigo-500/40 transition">${tool.icon}</span>
          <div class="min-w-0 flex-1">
            <span class="block text-xs font-bold text-white group-hover:text-indigo-400 transition">${tool.name}</span>
            <span class="block text-[10px] text-slate-400 truncate">${tool.category} • ${tool.desc}</span>
          </div>
        </button>
      `).join('');

      // Add click handlers for results
      resultsBox.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
          const toolId = item.getAttribute('data-tool-id');
          activateTool(toolId);
          searchInput.value = '';
          resultsBox.classList.add('hidden');
        });
      });
    }
    resultsBox.classList.remove('hidden');
  });

  // Hide search suggestions box on clicking outside
  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !resultsBox.contains(e.target)) {
      resultsBox.classList.add('hidden');
    }
  });
}

/**
 * Handle Tool Navigation, State Switching & Highlight Glow Animations
 */
function activateTool(toolId) {
  const tool = toolsList.find(t => t.id === toolId);
  if (!tool) return;

  // 1. Activate Parent Section
  const sections = document.querySelectorAll('.app-section');
  sections.forEach(sec => {
    if (sec.id === tool.sectionId) {
      sec.classList.remove('hidden');
    } else {
      sec.classList.add('hidden');
    }
  });

  // 2. Update Sidebar Navigation State
  const tabButtons = document.querySelectorAll('.sidebar-nav-btn');
  tabButtons.forEach(btn => {
    const target = btn.getAttribute('data-target');
    if (target === tool.sectionId) {
      btn.classList.add('bg-indigo-600/20', 'text-indigo-400', 'border-l-4', 'border-indigo-500');
      btn.classList.remove('text-slate-400', 'hover:bg-slate-800/50', 'hover:text-slate-200');
    } else {
      btn.classList.remove('bg-indigo-600/20', 'text-indigo-400', 'border-l-4', 'border-indigo-500');
      btn.classList.add('text-slate-400', 'hover:bg-slate-800/50', 'hover:text-slate-200');
    }
  });

  // 3. Update Sub-tabs visibility & Active styling
  if (tool.sectionId === 'calculators-section') {
    const subTabs = document.querySelectorAll('.calc-tab-btn');
    const cards = document.querySelectorAll('.calculator-card');
    
    subTabs.forEach(tab => {
      const calc = tab.getAttribute('data-calc');
      if (calc === tool.tabAttr) {
        tab.classList.add('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
        tab.classList.remove('border-transparent', 'text-slate-400');
      } else {
        tab.classList.remove('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
        tab.classList.add('border-transparent', 'text-slate-400', 'hover:text-slate-200', 'hover:border-slate-700');
      }
    });

    cards.forEach(card => {
      if (card.id === tool.containerId) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });

  } else if (tool.sectionId === 'image-tools-section') {
    const subTabs = document.querySelectorAll('.img-tool-tab-btn');
    const containers = [
      'cutter-tool-container',
      'bg-remover-tool-container',
      'resizer-tool-container',
      'palette-tool-container',
      'exif-tool-container',
      'svg-tool-container'
    ];

    subTabs.forEach(tab => {
      const attr = tab.getAttribute('data-img-tool');
      if (attr === tool.tabAttr) {
        tab.classList.add('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
        tab.classList.remove('border-transparent', 'text-slate-400');
      } else {
        tab.classList.remove('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
        tab.classList.add('border-transparent', 'text-slate-400', 'hover:text-slate-200', 'hover:border-slate-700');
      }
    });

    containers.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        if (id === tool.containerId) el.classList.remove('hidden');
        else el.classList.add('hidden');
      }
    });

  } else if (tool.sectionId === 'document-tools-section') {
    const subTabs = document.querySelectorAll('.doc-tool-tab-btn');
    const containers = [
      'pdf-tool-container',
      'json-tool-container',
      'markdown-tool-container',
      'qr-tool-container',
      'word-counter-tool-container',
      'url-encode-tool-container'
    ];

    subTabs.forEach(tab => {
      const attr = tab.getAttribute('data-doc-tool');
      if (attr === tool.tabAttr) {
        tab.classList.add('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
        tab.classList.remove('border-transparent', 'text-slate-400');
      } else {
        tab.classList.remove('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
        tab.classList.add('border-transparent', 'text-slate-400', 'hover:text-slate-200', 'hover:border-slate-700');
      }
    });

    containers.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        if (id === tool.containerId) el.classList.remove('hidden');
        else el.classList.add('hidden');
      }
    });
  }

  // 4. Smooth scroll and add glow ring effect
  const targetContainer = document.getElementById(tool.containerId);
  if (targetContainer) {
    targetContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    targetContainer.classList.add('tool-highlight-glow');
    setTimeout(() => {
      targetContainer.classList.remove('tool-highlight-glow');
    }, 4500);
  }

  // 5. Add to localStorage history logs
  addToHistory(toolId);
}

/**
 * Recently Used History Dashboard Management (localStorage)
 */
function initRecentHistory() {
  renderRecentDashboard();
}

function addToHistory(toolId) {
  let history = [];
  try {
    const raw = localStorage.getItem('recent_tools');
    if (raw) history = JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }

  // Filter out existing index of this tool to move it to first position
  history = history.filter(id => id !== toolId);
  history.unshift(toolId);

  // Limit list to last 4 unique items
  if (history.length > 4) {
    history = history.slice(0, 4);
  }

  localStorage.setItem('recent_tools', JSON.stringify(history));
  renderRecentDashboard();
}

function renderRecentDashboard() {
  const cardContainer = document.getElementById('recent-tools-card');
  if (!cardContainer) return;

  let history = [];
  try {
    const raw = localStorage.getItem('recent_tools');
    if (raw) history = JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }

  // Hide dashboard card if history is empty
  if (history.length === 0) {
    cardContainer.classList.add('hidden');
    return;
  }

  const matches = history.map(id => toolsList.find(t => t.id === id)).filter(Boolean);

  if (matches.length === 0) {
    cardContainer.classList.add('hidden');
    return;
  }

  let htmlContent = `
    <div class="glass-panel rounded-3xl p-6 glow-indigo border border-indigo-500/10 mb-8">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <span class="text-indigo-400 font-bold">⏱️</span>
          <h2 class="text-sm font-bold uppercase tracking-wider text-slate-300">Recently Used Utilities</h2>
        </div>
        <button id="clear-history-btn" class="text-[10px] uppercase font-bold text-slate-500 hover:text-rose-400 transition cursor-pointer">Clear History</button>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
  `;

  htmlContent += matches.map(tool => `
    <button data-history-id="${tool.id}" class="history-tool-btn glass-card p-4 rounded-2xl flex flex-col items-start gap-2 text-left transition hover:-translate-y-1 hover:border-indigo-500/30 cursor-pointer">
      <span class="text-2xl bg-indigo-500/5 p-2 rounded-xl border border-indigo-500/10">${tool.icon}</span>
      <div>
        <span class="block text-xs font-bold text-white">${tool.name}</span>
        <span class="block text-[9px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">${tool.category}</span>
      </div>
    </button>
  `).join('');

  htmlContent += `
      </div>
    </div>
  `;

  cardContainer.innerHTML = htmlContent;
  cardContainer.classList.remove('hidden');

  // Bind click navigate events
  cardContainer.querySelectorAll('.history-tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const toolId = btn.getAttribute('data-history-id');
      activateTool(toolId);
    });
  });

  // Bind clear history
  const clearBtn = document.getElementById('clear-history-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      localStorage.removeItem('recent_tools');
      renderRecentDashboard();
    });
  }
}

/**
 * Handle tracking when users click tabs manually on the page
 */
function trackManualClicks() {
  document.addEventListener('click', (e) => {
    // Check Calculators Tabs
    const calcBtn = e.target.closest('.calc-tab-btn');
    if (calcBtn) {
      const calcVal = calcBtn.getAttribute('data-calc');
      const tool = toolsList.find(t => t.sectionId === 'calculators-section' && t.tabAttr === calcVal);
      if (tool) addToHistory(tool.id);
      return;
    }

    // Check Image Tools Tabs
    const imgBtn = e.target.closest('.img-tool-tab-btn');
    if (imgBtn) {
      const imgVal = imgBtn.getAttribute('data-img-tool');
      const tool = toolsList.find(t => t.sectionId === 'image-tools-section' && t.tabAttr === imgVal);
      if (tool) addToHistory(tool.id);
      return;
    }

    // Check Document Tools Tabs
    const docBtn = e.target.closest('.doc-tool-tab-btn');
    if (docBtn) {
      const docVal = docBtn.getAttribute('data-doc-tool');
      const tool = toolsList.find(t => t.sectionId === 'document-tools-section' && t.tabAttr === docVal);
      if (tool) addToHistory(tool.id);
      return;
    }
  });

  // Load the initial active tool into history on page load
  setTimeout(() => {
    // Calculators is active by default, and Age is active tab by default
    const activeSection = document.querySelector('.app-section:not(.hidden)');
    if (activeSection && activeSection.id === 'calculators-section') {
      const activeCard = document.querySelector('.calculator-card:not(.hidden)');
      if (activeCard) {
        const matchingTool = toolsList.find(t => t.containerId === activeCard.id);
        if (matchingTool) addToHistory(matchingTool.id);
      }
    }
  }, 100);
}

/**
 * Client-side Cookie Consent Notice Banner Manager
 */
function initCookieConsent() {
  const banner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('cookie-accept-btn');
  const declineBtn = document.getElementById('cookie-decline-btn');
  const settingsBtn = document.getElementById('privacy-settings-btn');
  if (!banner || !acceptBtn || !declineBtn) return;

  const getChoice = () => {
    try {
      const choice = localStorage.getItem('cookie_consent_choice');
      return choice === 'accepted' || choice === 'declined' ? choice : null;
    } catch (error) {
      return null;
    }
  };

  const showBanner = () => {
    banner.classList.remove('hidden');
    requestAnimationFrame(() => banner.classList.remove('translate-y-20', 'opacity-0'));
  };

  if (!getChoice()) {
    showBanner();
  }

  acceptBtn.addEventListener('click', () => {
    saveChoice('accepted');
  });

  declineBtn.addEventListener('click', () => {
    saveChoice('declined');
  });

  if (settingsBtn) settingsBtn.addEventListener('click', showBanner);

  function saveChoice(choice) {
    try {
      localStorage.setItem('cookie_consent_choice', choice);
    } catch (error) {
      // Keep the banner visible and fail closed if the choice cannot be saved.
      showBanner();
      return;
    }

    window.dispatchEvent(new Event('nova-consent-choice'));
    banner.classList.add('translate-y-20', 'opacity-0');
    setTimeout(() => {
      banner.classList.add('hidden');
    }, 500);
  }
}
