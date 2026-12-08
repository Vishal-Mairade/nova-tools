/** Connects the existing consent choice to optional third-party integrations. */
(function () {
  let integrationsInitialized = false;
  let initializationPending = false;

  function getConsentChoice() {
    try {
      return localStorage.getItem('cookie_consent_choice');
    } catch (error) {
      return null;
    }
  }

  function applyConsentChoice() {
    const choice = getConsentChoice();
    if (choice === 'accepted') {
      if (integrationsInitialized || initializationPending) return;
      initializationPending = true;
      Promise.resolve(window.NovaLegacyWorkerCleanupReady).then(cleanupSucceeded => {
        initializationPending = false;
        if (!cleanupSucceeded || getConsentChoice() !== 'accepted' || integrationsInitialized) return;
        integrationsInitialized = true;
        window.NovaAnalytics.initialize();
        window.NovaAds.initialize();
        window.__novaConsentIntegrationsInitialized = true;
      }).catch(() => {
        initializationPending = false;
      });
      return;
    }

    // Reload after withdrawing an already applied choice so loaded third-party
    // code is discarded; the saved decline prevents it from loading again.
    if (choice === 'declined' && integrationsInitialized) window.location.reload();
  }

  window.addEventListener('nova-consent-choice', applyConsentChoice);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyConsentChoice, { once: true });
  } else {
    applyConsentChoice();
  }
})();
