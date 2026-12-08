/**
 * Centralized advertising configuration and one-time HilltopAds zone loader.
 * The dashboard's MultiTag Banner settings control each zone's responsive behavior.
 */
window.NovaAds = (() => {
  const adZones = [
  {
    zoneId: "7705133",
    name: "Desktop/Mobile Banner",
    scriptUrl: "//burdensome-border.com/bXX.VCsydgGkll0AY_WGcl/JeqmW9cu/ZaUhlpk/P/Tecd3CM/DkU/xHMwzbMxtFNBzlcuwRNpTyEGz/N/wx",
    enabled: true,
    placement: "Homepage, after the main introduction"
  },
  {
    zoneId: "7705149",
    name: "Mobile Banner",
    scriptUrl: "//burdensome-border.com/bDX.VsspdMGEll0_YCWrcV/SeKm/9Wu/ZSUOlnkQPbTjcw3FMNDfUTxiNBDlkLtON/zKcowyNrTKEw1HMHwR",
    enabled: true,
    placement: "Homepage, after the tools content"
  }
  ];

  function loadAdZone(zone) {
    if (!zone.enabled || document.querySelector(`script[data-hilltop-zone="${zone.zoneId}"]`)) return;

    const container = document.querySelector(`[data-ad-zone="${zone.zoneId}"]`);
    if (!container) return;

    const script = document.createElement("script");
    script.dataset.hilltopZone = zone.zoneId;
    script.settings = {};
    script.src = zone.scriptUrl;
    script.async = true;
    script.referrerPolicy = "no-referrer-when-downgrade";
    container.appendChild(script);
  }

  return {
    initialize() {
      if (window.__novaAdsInitialized) return;
      window.__novaAdsInitialized = true;
      adZones.forEach(loadAdZone);
    }
  };
})();
