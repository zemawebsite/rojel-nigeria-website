import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  BACKEND_STATUS,
  createInquiry,
  deleteInquiryApi,
  fetchInquiries,
  fetchSiteContent,
  getDefaultSiteContent,
  loginAdminApi,
  logoutAdminApi,
  replyToInquiryApi,
  resendAdminOtpApi,
  resetLocalCms,
  saveSiteContent,
  supabase,
  updateInquiryStatus,
  verifyAdminOtpApi,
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
      const syncedCloud = results.cloudflare === 'synced' || results.supabase === 'synced';
      setSyncMessage(
        syncedCloud ? 'Saved & published to live site' : 'Saved locally (cloud sync pending)'
      );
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

  const removeInquiry = useCallback(
    async (id) => {
      await deleteInquiryApi(id, adminUser?.accessToken || null);
      setInquiries((prev) => prev.filter((it) => it.id !== id));
    },
    [adminUser]
  );

  const replyToInquiry = useCallback(
    async (id, payload) => {
      const res = await replyToInquiryApi(id, payload, adminUser?.accessToken || null);
      setInquiries((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          const nextReplies = res?.reply
            ? [...(Array.isArray(it.replies) ? it.replies : []), res.reply]
            : it.replies || [];
          return {
            ...it,
            status: it.status === 'New' ? 'Reviewing' : it.status,
            replies: nextReplies,
          };
        })
      );
      return res;
    },
    [adminUser]
  );

  const loginAdmin = useCallback(async (email, password) => {
    // Use unified backend auth (primary bypasses OTP; all other admins receive 6-digit 5-min OTP)
    if (BACKEND_STATUS.cloudflareConfigured) {
      const res = await loginAdminApi(email, password);
      if (res.requiresOtp) {
        return {
          requiresOtp: true,
          email: res.email,
          expiresInSeconds: res.expiresInSeconds || 300,
          message: res.message,
        };
      }
      const u = {
        email: res.user.email,
        fullName: res.user.fullName || 'Administrator',
        role: res.user.role || 'Administrator',
        bypassOtp: Boolean(res.user.bypassOtp),
        accessToken: res.token,
      };
      sessionStorage.setItem('rojel_admin_session', JSON.stringify(u));
      setAdminUser(u);
      const rows = await fetchInquiries(res.token);
      if (Array.isArray(rows)) setInquiries(rows);
      return { requiresOtp: false, user: u };
    }

    // Fallback if running without backend API
    const u = {
      email: email || 'admin@rojelnigeria.com',
      fullName: 'Administrator',
      role: 'Administrator',
      accessToken: null,
    };
    sessionStorage.setItem('rojel_admin_session', JSON.stringify(u));
    setAdminUser(u);
    return { requiresOtp: false, user: u };
  }, []);

  const verifyOtp = useCallback(async (email, code) => {
    const res = await verifyAdminOtpApi(email, code);
    const u = {
      email: res.user.email,
      fullName: res.user.fullName || 'Administrator',
      role: res.user.role || 'Administrator',
      bypassOtp: false,
      accessToken: res.token,
    };
    sessionStorage.setItem('rojel_admin_session', JSON.stringify(u));
    setAdminUser(u);
    const rows = await fetchInquiries(res.token);
    if (Array.isArray(rows)) setInquiries(rows);
    return u;
  }, []);

  const resendOtp = useCallback(async (email) => {
    return resendAdminOtpApi(email);
  }, []);

  const logoutAdmin = useCallback(async () => {
    if (adminUser?.accessToken) {
      await logoutAdminApi(adminUser.accessToken);
    }
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    sessionStorage.removeItem('rojel_admin_session');
    setAdminUser(null);
  }, [adminUser]);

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
        removeInquiry,
        replyToInquiry,
        loginAdmin,
        verifyOtp,
        resendOtp,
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
