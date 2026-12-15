// Installing the app on a phone or computer, and the offline service worker.

let deferredPrompt: any = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

export const setupInstall = () => {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPrompt = e;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });
  if ('serviceWorker' in navigator && (import.meta as any).env?.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* offline support is optional */ });
    });
  }
};

export const onInstallChange = (fn: () => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

export const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true;

export const canPromptInstall = () => !!deferredPrompt;

export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export const promptInstall = async () => {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice.catch(() => null);
  deferredPrompt = null;
  notify();
  return choice?.outcome === 'accepted';
};
