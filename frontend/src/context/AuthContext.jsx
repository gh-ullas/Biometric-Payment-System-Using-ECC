import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  adminLogin,
  changePassword as changePasswordApi,
  getMerchantProfile,
  getUserTransactions,
  getMerchantTransactions,
  getAllTransactions,
  getUserProfile,
  loginMerchant,
  loginUser,
  updateMerchantProfile,
  updateUserProfile,
} from "../api/api";

const AuthContext = createContext(null);
const STORAGE_KEY = "bpsecc-auth";

const emptySession = {
  role: null,
  token: null,
  profile: null,
};

const readStoredSession = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : emptySession;
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }, [session]);

  const login = useCallback(async (role, credentials) => {
    setLoading(true);
    try {
      let response;
      if (role === "user") response = await loginUser(credentials);
      else if (role === "merchant") response = await loginMerchant(credentials);
      else response = await adminLogin(credentials);

      const payload = response.data;
      const profile = payload.user ?? payload.merchant ?? payload.admin;
      const nextSession = { role, token: payload.token, profile };
      setSession(nextSession);
      return nextSession;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session.token || !session.role || session.role === "admin") return null;

    const response =
      session.role === "user"
        ? await getUserProfile(session.token)
        : await getMerchantProfile(session.token);

    const profile = response.data.user ?? response.data.merchant;
    setSession((current) => ({ ...current, profile }));
    return profile;
  }, [session.role, session.token]);

  const updateProfile = useCallback(
    async (data) => {
      if (!session.token || !session.role) return null;
      const response =
        session.role === "user"
          ? await updateUserProfile(session.token, data)
          : await updateMerchantProfile(session.token, data);
      const profile = response.data.user ?? response.data.merchant;
      setSession((current) => ({ ...current, profile: { ...current.profile, ...profile } }));
      return profile;
    },
    [session.role, session.token],
  );

  const changePassword = useCallback(
    async (currentPassword, nextPassword) =>
      changePasswordApi(session.token, currentPassword, nextPassword),
    [session.token],
  );

  const fetchTransactions = useCallback(async () => {
    if (!session.token || !session.role) return [];
    
    try {
      let response;
      if (session.role === "user") {
        response = await getUserTransactions(session.profile.id);
      } else if (session.role === "merchant") {
        response = await getMerchantTransactions(session.profile.id);
      } else if (session.role === "admin") {
        response = await getAllTransactions();
      }
      
      return response?.data || [];
    } catch (err) {
      console.error("Failed to fetch real transactions: ", err);
      return [];
    }
  }, [session.token, session.role, session.profile?.id]);

  const logout = useCallback(() => {
    setSession(emptySession);
  }, []);

  const value = useMemo(
    () => ({
      session,
      loading,
      isAuthenticated: Boolean(session.role),
      login,
      logout,
      refreshProfile,
      updateProfile,
      changePassword,
      fetchTransactions,
    }),
    [changePassword, fetchTransactions, loading, login, logout, refreshProfile, session, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
