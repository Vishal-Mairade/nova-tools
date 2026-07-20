/**
 * Multi-Tool Utility Web Application - Calculators Business Logic & UI Handlers
 */

document.addEventListener('DOMContentLoaded', () => {
  // Navigation / Tab Switcher Logic
  initNavigation();

  // Initialize Calculators
  initAgeCalculator();
  initLoanCalculator();
  initPercentageCalculator();
  initCurrencyConverter();
  initDCACalculator();
  initDiscountCalculator();
  initUnitConverter();
});

/**
 * Client-Side Tab Navigation Logic
 */
function initNavigation() {
  const tabButtons = document.querySelectorAll('.sidebar-nav-btn');
  const sections = document.querySelectorAll('.app-section');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetSection = button.getAttribute('data-target');

      // Update Active Navigation State
      tabButtons.forEach(btn => {
        btn.classList.remove('bg-indigo-600/20', 'text-indigo-400', 'border-l-4', 'border-indigo-500');
        btn.classList.add('text-slate-400', 'hover:bg-slate-800/50', 'hover:text-slate-200');
      });
      
      button.classList.add('bg-indigo-600/20', 'text-indigo-400', 'border-l-4', 'border-indigo-500');
      button.classList.remove('text-slate-400', 'hover:bg-slate-800/50', 'hover:text-slate-200');

      // Update Section Visibility
      sections.forEach(sec => {
        if (sec.id === targetSection) {
          sec.classList.remove('hidden');
        } else {
          sec.classList.add('hidden');
        }
      });
    });
  });

  // Calculator Sub-Tabs Switcher (Age, EMI, Percentage)
  const calcSubTabs = document.querySelectorAll('.calc-tab-btn');
  const calcForms = document.querySelectorAll('.calculator-card');

  calcSubTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetCalc = tab.getAttribute('data-calc');

      calcSubTabs.forEach(t => {
        t.classList.remove('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
        t.classList.add('border-transparent', 'text-slate-400', 'hover:text-slate-200', 'hover:border-slate-700');
      });

      tab.classList.add('border-indigo-500', 'text-indigo-400', 'bg-indigo-500/5');
      tab.classList.remove('border-transparent', 'text-slate-400');

      calcForms.forEach(form => {
        if (form.id === `${targetCalc}-calc-container`) {
          form.classList.remove('hidden');
        } else {
          form.classList.add('hidden');
        }
      });
    });
  });
}

/**
 * Age Calculator logic and UI handlers
 */
function initAgeCalculator() {
  const dobInput = document.getElementById('age-dob');
  const calculateBtn = document.getElementById('age-calculate-btn');
  const ageResults = document.getElementById('age-results');
  
  // Elements for displays
  const ageYears = document.getElementById('age-years');
  const ageMonths = document.getElementById('age-months');
  const ageDays = document.getElementById('age-days');
  
  // Extra detailed metrics elements
  const totalMonthsEl = document.getElementById('age-total-months');
  const totalWeeksEl = document.getElementById('age-total-weeks');
  const totalDaysEl = document.getElementById('age-total-days');
  const nextBirthdayEl = document.getElementById('age-next-birthday');

  calculateBtn.addEventListener('click', () => {
    const dobValue = dobInput.value;
    if (!dobValue) {
      showToast('Please enter a valid date of birth.', 'warning');
      return;
    }

    const dob = new Date(dobValue);
    const today = new Date();
    
    // Set hours to 0 to compare exact dates without time bias
    dob.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    if (dob > today) {
      showToast('Date of birth cannot be in the future.', 'error');
      return;
    }

    // Calculation Logic
    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    let days = today.getDate() - dob.getDate();

    if (days < 0) {
      months--;
      // Find the number of days in the previous month
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    // Total metrics calculations
    const diffTime = today.getTime() - dob.getTime();
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = (today.getFullYear() - dob.getFullYear()) * 12 + (today.getMonth() - dob.getMonth());

    // Next Birthday calculation
    const nextBday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
    if (today > nextBday) {
      nextBday.setFullYear(today.getFullYear() + 1);
    }
    const nextBdayDiff = nextBday.getTime() - today.getTime();
    const daysToNextBday = Math.ceil(nextBdayDiff / (1000 * 60 * 60 * 24));

    // Update main UI counters with subtle animations
    animateValue(ageYears, parseInt(ageYears.innerText) || 0, years, 800);
    animateValue(ageMonths, parseInt(ageMonths.innerText) || 0, months, 800);
    animateValue(ageDays, parseInt(ageDays.innerText) || 0, days, 800);

    // Update detailed cards
    totalMonthsEl.innerText = totalMonths.toLocaleString();
    totalWeeksEl.innerText = totalWeeks.toLocaleString();
    totalDaysEl.innerText = totalDays.toLocaleString();

    if (daysToNextBday === 365 || daysToNextBday === 0) {
      nextBirthdayEl.innerText = "Today! 🎉 Happy Birthday!";
    } else {
      nextBirthdayEl.innerText = `${daysToNextBday} Days left`;
    }

    // Reveal results panel
    ageResults.classList.remove('opacity-0', 'pointer-events-none');
    ageResults.classList.add('opacity-100');
  });
}

/**
 * Loan/EMI Calculator logic and UI handlers
 */
function initLoanCalculator() {
  const principalInput = document.getElementById('emi-principal');
  const interestInput = document.getElementById('emi-interest');
  const tenureInput = document.getElementById('emi-tenure');
  const tenureType = document.getElementById('emi-tenure-type');
  const calculateBtn = document.getElementById('emi-calculate-btn');

  // Outputs
  const emiOutput = document.getElementById('emi-monthly-payment');
  const totalInterestOutput = document.getElementById('emi-total-interest');
  const totalPaymentOutput = document.getElementById('emi-total-payment');
  const emiResults = document.getElementById('emi-results');

  // Doughnut Chart Elements
  const pRing = document.getElementById('chart-principal-ring');
  const iRing = document.getElementById('chart-interest-ring');
  const pPercentText = document.getElementById('chart-principal-percent');
  const iPercentText = document.getElementById('chart-interest-percent');

  calculateBtn.addEventListener('click', () => {
    const principal = parseFloat(principalInput.value);
    const annualInterest = parseFloat(interestInput.value);
    let tenure = parseFloat(tenureInput.value);

    if (isNaN(principal) || principal <= 0) {
      showToast('Please enter a valid loan amount (Principal).', 'warning');
      return;
    }
    if (isNaN(annualInterest) || annualInterest < 0) {
      showToast('Please enter a valid interest rate.', 'warning');
      return;
    }
    if (isNaN(tenure) || tenure <= 0) {
      showToast('Please enter a valid tenure period.', 'warning');
      return;
    }

    // Normalize tenure to months
    const totalMonths = tenureType.value === 'years' ? tenure * 12 : tenure;
    
    // Monthly interest rate
    const monthlyRate = annualInterest / 12 / 100;

    let monthlyEmi = 0;
    let totalPayment = 0;
    let totalInterest = 0;

    if (monthlyRate === 0) {
      monthlyEmi = principal / totalMonths;
      totalPayment = principal;
      totalInterest = 0;
    } else {
      monthlyEmi = (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
                   (Math.pow(1 + monthlyRate, totalMonths) - 1);
      totalPayment = monthlyEmi * totalMonths;
      totalInterest = totalPayment - principal;
    }

    // Render results text with animations
    animateMoney(emiOutput, 0, monthlyEmi, 1000);
    animateMoney(totalInterestOutput, 0, totalInterest, 1000);
    animateMoney(totalPaymentOutput, 0, totalPayment, 1000);

    // Update Doughnut Chart (Principal vs Interest)
    const principalPercentage = (principal / totalPayment) * 100;
    const interestPercentage = (totalInterest / totalPayment) * 100;

    // Ring SVG properties (Circumference of r=40 is ~251.2)
    const circumference = 2 * Math.PI * 40; 
    
    // Principal starts at top (stroke-dashoffset: 0)
    // Interest wraps remaining
    const principalOffset = circumference - (principalPercentage / 100) * circumference;
    const interestOffset = circumference - (interestPercentage / 100) * circumference;

    // Set transition delay and trigger ring updates
    pRing.style.strokeDasharray = `${circumference}`;
    pRing.style.strokeDashoffset = `${principalOffset}`;
    
    iRing.style.strokeDasharray = `${circumference}`;
    iRing.style.strokeDashoffset = `${interestOffset}`;
    // Rotate the interest ring to start where principal ends
    iRing.style.transform = `rotate(${(principalPercentage / 100) * 360 - 90}deg)`;

    // Update percents
    pPercentText.innerText = `${principalPercentage.toFixed(1)}%`;
    iPercentText.innerText = `${interestPercentage.toFixed(1)}%`;

    // Make results panel visible
    emiResults.classList.remove('opacity-0', 'pointer-events-none');
    emiResults.classList.add('opacity-100');
  });
}

/**
 * Percentage Calculator logic and UI handlers
 */
function initPercentageCalculator() {
  // Calculator 1: What is X% of Y
  const calc1X = document.getElementById('pct1-x');
  const calc1Y = document.getElementById('pct1-y');
  const calc1Result = document.getElementById('pct1-result');

  // Calculator 2: X is what % of Y
  const calc2X = document.getElementById('pct2-x');
  const calc2Y = document.getElementById('pct2-y');
  const calc2Result = document.getElementById('pct2-result');

  // Real-time calculations as user types
  const handleCalc1 = () => {
    const x = parseFloat(calc1X.value);
    const y = parseFloat(calc1Y.value);

    if (isNaN(x) || isNaN(y)) {
      calc1Result.value = '';
      return;
    }

    const res = (x / 100) * y;
    calc1Result.value = formatDecimal(res);
  };

  const handleCalc2 = () => {
    const x = parseFloat(calc2X.value);
    const y = parseFloat(calc2Y.value);

    if (isNaN(x) || isNaN(y)) {
      calc2Result.value = '';
      return;
    }
    if (y === 0) {
      calc2Result.value = 'Cannot divide by 0';
      return;
    }

    const res = (x / y) * 100;
    calc2Result.value = `${formatDecimal(res)}%`;
  };

  // Add event listeners for instant feedback
  calc1X.addEventListener('input', handleCalc1);
  calc1Y.addEventListener('input', handleCalc1);
  calc2X.addEventListener('input', handleCalc2);
  calc2Y.addEventListener('input', handleCalc2);
}

/**
 * UI & Calculation Helper Utilities
 */

// Helper to format decimals beautifully
function formatDecimal(val) {
  if (Number.isInteger(val)) return val;
  // If it's a floating point, keep up to 4 decimals, but trim trailing zeros
  return parseFloat(val.toFixed(4));
}

// Animate general numeric value changes
function animateValue(obj, start, end, duration) {
  if (start === end) {
    obj.innerText = end;
    return;
  }
  
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    obj.innerText = Math.floor(progress * (end - start) + start);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// Animate currency values
function animateMoney(obj, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const current = progress * (end - start) + start;
    obj.innerText = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(current);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// Toast Alert System for micro-feedback
function showToast(message, type = 'info') {
  // Clean existing toasts if any
  const existingContainer = document.getElementById('toast-container');
  if (existingContainer) {
    existingContainer.remove();
  }

  // Create toast container
  const container = document.createElement('div');
  container.id = 'toast-container';
  container.className = 'fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 md:px-0';
  document.body.appendChild(container);

  const toast = document.createElement('div');
  
  // Theme styling based on status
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
  } else if (type === 'warning') {
    bgColor = 'bg-slate-900/90';
    borderColor = 'border-amber-500/50';
    textColor = 'text-amber-300';
    icon = '⚠️';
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

  // Trigger animation frame
  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  // Auto remove after 3.5s
  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => {
      container.remove();
    }, 300);
  }, 3500);
}

/**
 * Currency and Crypto Conversion Simulator
 */
function initCurrencyConverter() {
  const amountInput = document.getElementById('currency-amount');
  const fromSelect = document.getElementById('currency-from');
  const toSelect = document.getElementById('currency-to');
  const swapBtn = document.getElementById('currency-swap-btn');
  const syncBtn = document.getElementById('currency-sync-btn');
  const resultVal = document.getElementById('currency-result-val');
  const timestampVal = document.getElementById('currency-timestamp-val');

  let exchangeRates = null;

  // Swap From and To selects
  swapBtn.addEventListener('click', () => {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;
    calculateConversion();
  });

  amountInput.addEventListener('input', calculateConversion);
  fromSelect.addEventListener('change', calculateConversion);
  toSelect.addEventListener('change', calculateConversion);
  syncBtn.addEventListener('click', forceSyncRates);

  // Initial loading
  loadExchangeRates();

  async function loadExchangeRates(forceSync = false) {
    timestampVal.innerText = 'Syncing...';
    try {
      exchangeRates = await fetchExchangeRates(forceSync);
      
      const cachedTime = localStorage.getItem('exchange_rates_timestamp');
      if (cachedTime) {
        const date = new Date(parseInt(cachedTime));
        timestampVal.innerText = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' (' + date.toLocaleDateString() + ')';
      } else {
        timestampVal.innerText = 'Live Rates';
      }
      
      calculateConversion();
      if (forceSync) {
        showToast('Rates synced successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      timestampVal.innerText = 'Offline Mode';
      showToast('Rates sync failed. Using offline rates.', 'error');
    }
  }

  async function forceSyncRates() {
    await loadExchangeRates(true);
  }

  function calculateConversion() {
    if (!exchangeRates) return;

    const amount = parseFloat(amountInput.value) || 0;
    const fromSymbol = fromSelect.value;
    const toSymbol = toSelect.value;

    if (amount <= 0) {
      resultVal.innerText = '0.00';
      return;
    }

    const fromRate = exchangeRates[fromSymbol];
    const toRate = exchangeRates[toSymbol];

    if (!fromRate || !toRate) {
      resultVal.innerText = 'Rate Error';
      return;
    }

    // Convert from Symbol -> USD base -> to Symbol
    const valueInUSD = amount / fromRate;
    const finalValue = valueInUSD * toRate;

    // Formatting decimal rules
    let decimals = 2;
    if (toSymbol === 'BTC') decimals = 6;
    else if (toSymbol === 'ETH') decimals = 5;
    else if (toSymbol === 'SOL') decimals = 4;
    else if (finalValue < 0.1) decimals = 4;

    resultVal.innerText = finalValue.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }) + ' ' + toSymbol;
  }

  async function fetchExchangeRates(forceSync = false) {
    const cacheKey = 'exchange_rates_data';
    const timestampKey = 'exchange_rates_timestamp';
    const cachedData = localStorage.getItem(cacheKey);
    const cachedTime = localStorage.getItem(timestampKey);
    
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    
    if (!forceSync && cachedData && cachedTime && (now - parseInt(cachedTime) < oneDay)) {
      return JSON.parse(cachedData);
    }
    
    const rates = { USD: 1.0 };
    
    // Fetch Fiat Rates
    try {
      const fiatRes = await fetch('https://open.er-api.com/v6/latest/USD');
      const fiatData = await fiatRes.json();
      if (fiatData && fiatData.rates) {
        Object.assign(rates, fiatData.rates);
      }
    } catch (err) {
      console.error(err);
    }

    // Fetch Crypto Rates
    try {
      const cryptoRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd');
      const cryptoData = await cryptoRes.json();
      if (cryptoData) {
        if (cryptoData.bitcoin && cryptoData.bitcoin.usd) {
          rates['BTC'] = 1 / cryptoData.bitcoin.usd;
        }
        if (cryptoData.ethereum && cryptoData.ethereum.usd) {
          rates['ETH'] = 1 / cryptoData.ethereum.usd;
        }
        if (cryptoData.solana && cryptoData.solana.usd) {
          rates['SOL'] = 1 / cryptoData.solana.usd;
        }
      }
    } catch (err) {
      console.error(err);
      // Hardcoded offline rates in case of network errors
      rates['BTC'] = rates['BTC'] || (1 / 61500);
      rates['ETH'] = rates['ETH'] || (1 / 3400);
      rates['SOL'] = rates['SOL'] || (1 / 140);
    }

    if (rates['USD'] && Object.keys(rates).length > 2) {
      localStorage.setItem(cacheKey, JSON.stringify(rates));
      localStorage.setItem(timestampKey, now.toString());
    }

    return rates;
  }
}

/**
 * DCA Investment Simulator Compounding Logic
 */
function initDCACalculator() {
  const amountInput = document.getElementById('dca-amount');
  const frequencySelect = document.getElementById('dca-frequency');
  const yearsInput = document.getElementById('dca-years');
  const assetSelect = document.getElementById('dca-asset');
  const returnInput = document.getElementById('dca-return');

  // Outputs
  const totalInvestedOutput = document.getElementById('dca-total-invested');
  const futureValOutput = document.getElementById('dca-future-val');
  const profitOutput = document.getElementById('dca-profit');
  const roiOutput = document.getElementById('dca-roi');
  const milestoneTable = document.getElementById('dca-milestone-table');

  const inputs = [amountInput, frequencySelect, yearsInput, assetSelect, returnInput];
  inputs.forEach(input => {
    input.addEventListener('input', calculateDCA);
  });

  // Target Asset return preset switches
  assetSelect.addEventListener('change', () => {
    const val = assetSelect.value;
    if (val === 'BTC') returnInput.value = 35; // historical crypto return preset
    else if (val === 'ETH') returnInput.value = 30;
    else if (val === 'SOL') returnInput.value = 45;
    else if (val === 'CUSTOM') returnInput.value = 12;
    calculateDCA();
  });

  // Trigger initial calculation
  calculateDCA();

  function calculateDCA() {
    const amount = parseFloat(amountInput.value) || 0;
    const frequency = parseInt(frequencySelect.value); // 12 (monthly) or 52 (weekly)
    const years = parseFloat(yearsInput.value) || 0;
    const annualReturn = parseFloat(returnInput.value) || 0;

    if (amount <= 0 || years <= 0 || annualReturn <= 0) {
      totalInvestedOutput.innerText = '$0.00';
      futureValOutput.innerText = '$0.00';
      profitOutput.innerText = '$0.00';
      roiOutput.innerText = '0.00%';
      milestoneTable.innerHTML = `<tr><td colspan="4" class="px-4 py-8 text-center text-slate-500 italic">Enter parameters to simulate compounding...</td></tr>`;
      return;
    }

    const totalPeriods = Math.ceil(years * frequency);
    const periodicRate = (annualReturn / 100) / frequency;

    // Compounding Future Value of Annuity: FV = P * (((1 + r)^n - 1) / r) * (1 + r)
    // Here we assume payments at start of period
    const compoundFactor = ((Math.pow(1 + periodicRate, totalPeriods) - 1) / periodicRate) * (1 + periodicRate);
    const futureValue = amount * compoundFactor;
    const totalInvested = amount * totalPeriods;
    const netProfit = futureValue - totalInvested;
    const roi = (netProfit / totalInvested) * 100;

    // Update statistics UI
    totalInvestedOutput.innerText = formatCurrency(totalInvested);
    futureValOutput.innerText = formatCurrency(futureValue);
    profitOutput.innerText = formatCurrency(netProfit);
    roiOutput.innerText = roi.toFixed(2) + '%';

    // Populate Year-by-Year progress table
    let tableRows = '';
    const periodsPerYear = frequency;

    for (let y = 1; y <= Math.ceil(years); y++) {
      const currentYearPeriods = Math.min(totalPeriods, y * periodsPerYear);
      const currentYearFactor = ((Math.pow(1 + periodicRate, currentYearPeriods) - 1) / periodicRate) * (1 + periodicRate);
      const yearFV = amount * currentYearFactor;
      const yearInvested = amount * currentYearPeriods;
      const yearProfit = yearFV - yearInvested;

      tableRows += `
        <tr class="border-b border-slate-900/50 hover:bg-slate-900/20 text-slate-300 font-mono">
          <td class="px-4 py-3 font-semibold text-white">Year ${y}</td>
          <td class="px-4 py-3">${formatCurrency(yearInvested)}</td>
          <td class="px-4 py-3 text-indigo-300 font-bold">${formatCurrency(yearFV)}</td>
          <td class="px-4 py-3 text-emerald-400 font-semibold">${formatCurrency(yearProfit)}</td>
        </tr>
      `;
    }

    milestoneTable.innerHTML = tableRows;
  }

  function formatCurrency(val) {
    return '$' + val.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}

/**
 * Discount & Sales Tax Calculator logic and UI handlers
 */
function initDiscountCalculator() {
  const priceInput = document.getElementById('discount-price');
  const discountInput = document.getElementById('discount-pct');
  const taxInput = document.getElementById('discount-tax');
  const currencyInput = document.getElementById('discount-currency');

  const finalOutput = document.getElementById('discount-final-val');
  const savingsOutput = document.getElementById('discount-savings-val');
  const taxOutput = document.getElementById('discount-tax-val');

  if (!priceInput || !discountInput || !taxInput) return;

  const calculate = () => {
    const price = parseFloat(priceInput.value) || 0;
    const discount = parseFloat(discountInput.value) || 0;
    const tax = parseFloat(taxInput.value) || 0;
    const symbol = currencyInput ? currencyInput.value : '$';

    const savings = price * (discount / 100);
    const discountedPrice = price - savings;
    const taxAmount = discountedPrice * (tax / 100);
    const finalPrice = discountedPrice + taxAmount;

    savingsOutput.innerText = symbol + savings.toFixed(2);
    taxOutput.innerText = symbol + taxAmount.toFixed(2);
    finalOutput.innerText = symbol + finalPrice.toFixed(2);
  };

  priceInput.addEventListener('input', calculate);
  discountInput.addEventListener('input', calculate);
  taxInput.addEventListener('input', calculate);
  if (currencyInput) {
    currencyInput.addEventListener('change', calculate);
  }

  // Initial calculation
  calculate();
}

/**
 * Unit Converter logic and UI handlers
 */
function initUnitConverter() {
  const categorySelect = document.getElementById('unit-category');
  const fromSelect = document.getElementById('unit-from');
  const toSelect = document.getElementById('unit-to');
  const inputVal = document.getElementById('unit-input-val');
  const outputVal = document.getElementById('unit-output-val');

  if (!categorySelect || !fromSelect || !toSelect || !inputVal || !outputVal) return;

  const unitOptions = {
    length: [
      { value: 'm', label: 'Meters (m)' },
      { value: 'ft', label: 'Feet (ft)' },
      { value: 'in', label: 'Inches (in)' },
      { value: 'cm', label: 'Centimeters (cm)' }
    ],
    weight: [
      { value: 'kg', label: 'Kilograms (kg)' },
      { value: 'lb', label: 'Pounds (lb)' },
      { value: 'oz', label: 'Ounces (oz)' },
      { value: 'g', label: 'Grams (g)' }
    ],
    temperature: [
      { value: 'C', label: 'Celsius (°C)' },
      { value: 'F', label: 'Fahrenheit (°F)' },
      { value: 'K', label: 'Kelvin (K)' }
    ]
  };

  const populateUnits = () => {
    const category = categorySelect.value;
    const options = unitOptions[category] || [];

    fromSelect.innerHTML = options.map((opt, index) => 
      `<option value="${opt.value}" ${index === 0 ? 'selected' : ''}>${opt.label}</option>`
    ).join('');

    toSelect.innerHTML = options.map((opt, index) => 
      `<option value="${opt.value}" ${index === 1 ? 'selected' : ''}>${opt.label}</option>`
    ).join('');

    convert();
  };

  const convert = () => {
    const category = categorySelect.value;
    const fromUnit = fromSelect.value;
    const toUnit = toSelect.value;
    const value = parseFloat(inputVal.value);

    if (isNaN(value)) {
      outputVal.innerText = '0.00';
      return;
    }

    let result = 0;

    if (category === 'length') {
      // Common base: meters
      const toMeters = { m: 1, ft: 0.3048, in: 0.0254, cm: 0.01 };
      const meters = value * toMeters[fromUnit];
      result = meters / toMeters[toUnit];
    } else if (category === 'weight') {
      // Common base: kilograms
      const toKg = { kg: 1, lb: 0.45359237, oz: 0.028349523125, g: 0.001 };
      const kg = value * toKg[fromUnit];
      result = kg / toKg[toUnit];
    } else if (category === 'temperature') {
      if (fromUnit === toUnit) {
        result = value;
      } else if (fromUnit === 'C') {
        result = toUnit === 'F' ? (value * 9/5 + 32) : (value + 273.15);
      } else if (fromUnit === 'F') {
        result = toUnit === 'C' ? ((value - 32) * 5/9) : ((value - 32) * 5/9 + 273.15);
      } else if (fromUnit === 'K') {
        result = toUnit === 'C' ? (value - 273.15) : ((value - 273.15) * 9/5 + 32);
      }
    }

    outputVal.innerText = result.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4
    });
  };

  categorySelect.addEventListener('change', populateUnits);
  fromSelect.addEventListener('change', convert);
  toSelect.addEventListener('change', convert);
  inputVal.addEventListener('input', convert);

  // Initial population
  populateUnits();
}
