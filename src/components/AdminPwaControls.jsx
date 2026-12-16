import React, { useEffect, useState } from 'react';
import { Bell, BellRing, CheckCircle2, Download, Smartphone } from 'lucide-react';
import { savePushSubscriptionApi } from '../lib/dataService';

const INSTALLED_STORAGE_KEY = 'rojel_admin_app_installed_v1';

const VAPID_PUBLIC_KEY =
  'BAqt22b2WsdF1u04MpnKznzu-Ekzqf5VQhB_sPFUTPWtU1oadUu2RSWITjOjsgYZzeoVoEwRVUtfCkzt0qFjcG0';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function AdminPwaControls({ accessToken }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    try {
      return (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true ||
        localStorage.getItem(INSTALLED_STORAGE_KEY) === '1'
      );
    } catch {
      return false;
    }
  });
  const [pushState, setPushState] = useState('checking'); // checking | idle | enabled | denied | unsupported | busy
  const [statusMsg, setStatusMsg] = useState('');

  // 1. Dynamically inject Admin-ONLY PWA manifest + register Service Worker
  useEffect(() => {
    const base = import.meta.env.BASE_URL || '/';
    const manifestHref = `${base}admin-manifest.json`;
    let linkEl = document.querySelector('link[rel="manifest"]');
    const created = !linkEl;
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.rel = 'manifest';
      document.head.appendChild(linkEl);
    }
    linkEl.href = manifestHref;

    // Also attach Apple Touch Icon ONLY while on /admin (zero white background)
    let appleEl = document.querySelector('link[rel="apple-touch-icon"]');
    const createdApple = !appleEl;
    if (!appleEl) {
      appleEl = document.createElement('link');
      appleEl.rel = 'apple-touch-icon';
      document.head.appendChild(appleEl);
    }
    appleEl.href = `${base}icons/rojel-admin-192.png`;

    // Detect standalone installed mode
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    ) {
      setIsInstalled(true);
      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }

    // Listen for browser install prompt (if browser offers install, app is not installed)
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstalled(false);
      try {
        localStorage.removeItem(INSTALLED_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
      } catch {
        // ignore storage errors
      }
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    // Register Admin Service Worker & check existing Push subscription
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setPushState('unsupported');
    } else {
      navigator.serviceWorker
        .register(`${base}admin-sw.js`, { scope: base })
        .then(async (reg) => {
          const existing = await reg.pushManager.getSubscription();
          if (existing && Notification.permission === 'granted') {
            setPushState('enabled');
            // Silently refresh subscription on backend
            if (accessToken) {
              savePushSubscriptionApi(existing.toJSON(), accessToken).catch(() => {});
            }
          } else if (Notification.permission === 'denied') {
            setPushState('denied');
          } else {
            setPushState('idle');
          }
        })
        .catch(() => {
          setPushState('idle');
        });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      // Remove manifest when leaving /admin so public pages are NEVER installable
      if (created && linkEl && linkEl.parentNode) {
        linkEl.parentNode.removeChild(linkEl);
      }
    };
  }, [accessToken]);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setStatusMsg('Rojel Admin App installed!');
    }
  };

  const handleEnablePush = async () => {
    setStatusMsg('');
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setPushState('unsupported');
      return;
    }
    setPushState('busy');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setPushState('denied');
        setStatusMsg('Notifications were blocked in browser settings.');
        return;
      }

      const base = import.meta.env.BASE_URL || '/';
      const reg = await navigator.serviceWorker.register(`${base}admin-sw.js`, { scope: base });
      await navigator.serviceWorker.ready;

      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
      }

      await savePushSubscriptionApi(sub.toJSON(), accessToken);
      setPushState('enabled');
      setStatusMsg('Background alerts enabled! You will hear notifications even when closed.');
    } catch (err) {
      setPushState('idle');
      setStatusMsg(err.message || 'Could not enable background notifications.');
    }
  };

  // Smart auto-hide: once BOTH the Admin App is installed AND background alerts are active
  // (or while checking initial status to prevent flicker), keep the dashboard completely clean.
  if (pushState === 'checking' || (isInstalled && pushState === 'enabled')) {
    return null;
  }

  return (
    <div className="admin-card" style={{ background: '#FFF6D8', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Smartphone size={20} strokeWidth={2.5} />
          <div>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: 17 }}>
              Installable Admin App &amp; Background Alerts
            </strong>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Install `/admin` on your phone or desktop and receive system sound alerts whenever a
              new consultation arrives—even when the browser tab is closed.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {isInstalled ? (
            <span className="mono-tag" style={{ background: '#10B981', color: '#FFFFFF' }}>
              <CheckCircle2 size={12} /> ADMIN APP INSTALLED
            </span>
          ) : deferredPrompt ? (
            <button type="button" className="btn btn-dark btn-sm" onClick={handleInstallApp}>
              <Download size={14} /> Install Admin App
            </button>
          ) : (
            <span className="mono-tag is-paper" style={{ fontSize: 10 }}>
              INSTALL VIA BROWSER MENU (ADD TO HOME / INSTALL APP)
            </span>
          )}

          {pushState === 'enabled' ? (
            <span className="mono-tag" style={{ background: '#10B981', color: '#FFFFFF' }}>
              <BellRing size={12} /> ALERTS ACTIVE
            </span>
          ) : pushState === 'denied' ? (
            <span className="mono-tag" style={{ background: '#FEE2E2', color: '#991B1B' }}>
              NOTIFICATIONS BLOCKED IN BROWSER
            </span>
          ) : pushState !== 'unsupported' ? (
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={handleEnablePush}
              disabled={pushState === 'busy'}
            >
              <Bell size={14} />{' '}
              {pushState === 'busy' ? 'Enabling...' : 'Enable Background Alerts'}
            </button>
          ) : null}
        </div>
      </div>

      {statusMsg && (
        <div style={{ fontSize: 13, fontWeight: 700, color: '#047857' }}>{statusMsg}</div>
      )}
    </div>
  );
}
