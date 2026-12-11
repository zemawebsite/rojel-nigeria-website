import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  BACKEND_STATUS,
  createInquiry,
  fetchInquiries,
  fetchSiteContent,
  getDefaultSiteContent,
  resetLocalCms,
  saveSiteContent,
  supabase,
  updateInquiryStatus,
} from '../lib/dataService';

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(getDefaultSiteContent);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncMessage, setSyncMessage] = useState('');
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('rojel_admin_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let active = true;
    (async () => {
      const [loadedContent, loadedInquiries] = await Promise.all([
        fetchSiteContent(),
        fetchInquiries(adminUser?.accessToken || null),
      ]);
      if (!active) return;
      setContent(loadedContent);
      setInquiries(loadedInquiries);
      setLoading(false);
    })();

    // Listen to Supabase auth state if configured
    if (supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const u = {
            email: session.user.email,
            role: 'Admin (Supabase Auth)',
            accessToken: session.access_token,
          };
          setAdminUser(u);
        } else {
          setAdminUser(null);
        }
      });
      return () => {
        active = false;
        sub?.subscription?.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  const persistContent = useCallback(
    async (updater) => {
      const next = typeof updater === 'function' ? updater(content) : updater;
      setContent(next);
      const { content: saved, results } = await saveSiteContent(next, adminUser?.accessToken || null);
      setContent(saved);
      const summary = [
        results.local ? 'Live Preview ✓' : null,
        results.cloudflare !== 'skipped' ? `Cloudflare D1: ${results.cloudflare}` : null,
        results.supabase !== 'skipped' ? `Supabase: ${results.supabase}` : null,
      ]
        .filter(Boolean)
        .join(' • ');
      setSyncMessage(`Saved (${summary})`);
      setTimeout(() => setSyncMessage(''), 3500);
      return saved;
    },
    [content, adminUser]
  );

  const submitProjectInquiry = useCallback(async (entry) => {
    const created = await createInquiry(entry);
    setInquiries((prev) => [created, ...prev]);
    return created;
  }, []);

  const setInquiryStatus = useCallback(
    async (id, status) => {
      setInquiries((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
      await updateInquiryStatus(id, status, adminUser?.accessToken || null);
    },
    [adminUser]
  );

  const loginAdmin = useCallback(async (email, password) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      const u = {
        email: data.user.email,
        role: 'Admin (Supabase Auth)',
        accessToken: data.session.access_token,
      };
      setAdminUser(u);
      return u;
    }
    // Zero-config Local Preview Login
    const u = {
      email: email || 'admin@rojelnigeria.com',
      role: 'Admin (Local Preview Mode)',
      accessToken: null,
    };
    sessionStorage.setItem('rojel_admin_session', JSON.stringify(u));
    setAdminUser(u);
    return u;
  }, []);

  const logoutAdmin = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    sessionStorage.removeItem('rojel_admin_session');
    setAdminUser(null);
  }, []);

  const resetToDefaults = useCallback(async () => {
    const fresh = resetLocalCms();
    setContent(fresh);
    setSyncMessage('Reset to official Rojel Nigeria defaults');
    setTimeout(() => setSyncMessage(''), 3000);
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        content,
        inquiries,
        loading,
        syncMessage,
        adminUser,
        backendStatus: BACKEND_STATUS,
        persistContent,
        submitProjectInquiry,
        setInquiryStatus,
        loginAdmin,
        logoutAdmin,
        resetToDefaults,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return ctx;
}
