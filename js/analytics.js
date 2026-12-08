/** Initializes Google Analytics only after the stored consent choice is accepted. */
window.NovaAnalytics = {
  initialize() {
    if (window.__novaAnalyticsInitialized) return;
    if (document.querySelector('script[data-nova-analytics="ga4"]')) {
      window.__novaAnalyticsInitialized = true;
      return;
    }

    window.__novaAnalyticsInitialized = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-T1RG4JVM2Q');

    const script = document.createElement('script');
    script.dataset.novaAnalytics = 'ga4';
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-T1RG4JVM2Q';
    document.head.appendChild(script);
  }
};
