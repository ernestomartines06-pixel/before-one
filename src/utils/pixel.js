/**
 * Helper Meta Pixel: inizializza fbevents.js solo se è configurato un Pixel ID reale.
 * Registra esclusivamente eventi tecnici, mai dati derivati dall'immagine caricata.
 */
export function initMetaPixel(pixelId) {
  if (!pixelId || typeof window === 'undefined') return;
  if (window.fbq && window._boPixelInitialized) return;

  if (!window.fbq) {
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  }

  window.fbq('init', pixelId);
  window._boPixelInitialized = true;
}

export function trackPixelEvent(eventName, isCustom = true) {
  if (typeof window !== 'undefined' && window.fbq && window._boPixelInitialized) {
    window.fbq(isCustom ? 'trackCustom' : 'track', eventName);
  }
}
