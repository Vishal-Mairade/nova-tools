/** Unregister only the obsolete root sw.js that previously imported 3nbf4 ads. */
(function () {
  const completionKey = 'nova_legacy_ad_worker_cleanup_v1';
  const legacyScriptUrl = new URL('sw.js', document.baseURI);
  const legacyScopeUrl = new URL('./', legacyScriptUrl);

  window.NovaLegacyWorkerCleanupReady = cleanupLegacyWorker();

  async function cleanupLegacyWorker() {
    if (!('serviceWorker' in navigator)) return true;

    try {
      if (localStorage.getItem(completionKey) === 'done') return true;
    } catch (error) {
      // Continue cleanup without a persistent marker; storage may be unavailable.
    }

    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      const legacyRegistrations = registrations.filter(isLegacyRegistration);
      if (!legacyRegistrations.length) {
        markComplete();
        return true;
      }

      const results = await Promise.all(legacyRegistrations.map(registration => registration.unregister()));
      if (!results.every(Boolean)) return false;

      markComplete();
      const controller = navigator.serviceWorker.controller;
      if (controller && isLegacyScript(controller.scriptURL)) {
        location.reload();
        return false;
      }
      return true;
    } catch (error) {
      // Leave the marker unset so a later page load can retry if inspection failed.
      return false;
    }
  }

  function isLegacyRegistration(registration) {
    const scope = new URL(registration.scope);
    if (scope.origin !== location.origin || scope.href !== legacyScopeUrl.href) return false;

    return [registration.active, registration.waiting, registration.installing]
      .filter(Boolean)
      .some(worker => isLegacyScript(worker.scriptURL));
  }

  function isLegacyScript(scriptUrl) {
    const parsedUrl = new URL(scriptUrl);
    return parsedUrl.origin === location.origin && parsedUrl.href === legacyScriptUrl.href;
  }

  function markComplete() {
    try {
      localStorage.setItem(completionKey, 'done');
    } catch (error) {
      // Without storage the check safely repeats on a later page load.
    }
  }
})();
