import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { queryClient } from '../app/queryClient.js';
import {
  getProfile,
  updateProfile as updateProfileRequest,
} from '../services/httpClient.js';
import {
  clearStoredSession,
  setRememberSession,
  supabase,
} from '../services/supabaseClient.js';
import { getClientLocale, getClientTimezone } from '../utils/client-meta.js';

/* eslint-disable react-hooks/exhaustive-deps */

const AuthContext = createContext(null);

function getProfileSnapshot(data) {
  if (!data) {
    return null;
  }

  return {
    ...data,
    email_verified: Boolean(data.email_verified),
    onboarding_completed: Boolean(data.onboarding_completed),
  };
}

function clearPrivateQueries() {
  queryClient.removeQueries({ queryKey: ['profile'] });
  queryClient.removeQueries({ queryKey: ['journal'] });
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const lastAccessTokenRef = useRef(null);

  async function syncProfile(nextSession) {
    if (!nextSession?.user) {
      lastAccessTokenRef.current = null;
      setUser(null);
      setProfile(null);
      clearPrivateQueries();
      return null;
    }

    const accessToken = nextSession.access_token;
    if (!accessToken) {
      return null;
    }

    if (lastAccessTokenRef.current === accessToken && profile) {
      return profile;
    }

    lastAccessTokenRef.current = accessToken;
    setUser(nextSession.user);

    try {
      const data = await queryClient.fetchQuery({
        queryKey: ['profile'],
        queryFn: getProfile,
        staleTime: 0,
      });

      const snapshot = getProfileSnapshot(data);
      setProfile(snapshot);
      return snapshot;
    } catch (error) {
      if (error?.status === 401) {
        await supabase.auth.signOut();
        clearStoredSession();
        setSession(null);
        setUser(null);
        setProfile(null);
        clearPrivateQueries();
        return null;
      }

      setProfile(null);
      clearPrivateQueries();
      return null;
    }
  }

  async function applySession(nextSession, { recoveryMode = false } = {}) {
    setSession(nextSession ?? null);
    setIsRecoveryMode(recoveryMode);

    if (!nextSession) {
      lastAccessTokenRef.current = null;
      setUser(null);
      setProfile(null);
      clearPrivateQueries();
      return null;
    }

    return syncProfile(nextSession);
  }

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (!isMounted) {
        return;
      }

      await applySession(data.session, {
        recoveryMode: false,
      });
      if (isMounted) {
        setIsLoading(false);
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!isMounted) {
        return;
      }

      if (!nextSession) {
        await applySession(null);
        setIsLoading(false);
        return;
      }

      await applySession(nextSession, {
        recoveryMode: event === 'PASSWORD_RECOVERY',
      });
      setIsLoading(false);
    });

    void init();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signUp({ displayName, email, password, rememberMe = true }) {
    setRememberSession(rememberMe);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
          name: displayName,
          timezone: getClientTimezone(),
          locale: getClientLocale(),
        },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });

    if (error) {
      throw error;
    }

    if (data.session) {
      await applySession(data.session);
    }

    return {
      user: data.user,
      session: data.session,
      requiresEmailVerification: !data.session,
    };
  }

  async function signIn({ email, password, rememberMe = true }) {
    setRememberSession(rememberMe);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    if (data.session) {
      await applySession(data.session);
    }

    return {
      user: data.user,
      session: data.session,
    };
  }

  async function signOut() {
    await supabase.auth.signOut();
    clearStoredSession();
    await applySession(null);
    clearPrivateQueries();
  }

  async function requestPasswordReset(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      throw error;
    }
  }

  async function updatePassword(password) {
    const { data, error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      throw error;
    }

    return data.user;
  }

  async function refreshProfile() {
    const { data: sessionData } = await supabase.auth.getSession();
    const nextSession = sessionData.session;

    if (!nextSession) {
      await applySession(null);
      return null;
    }

    try {
      const data = await queryClient.fetchQuery({
        queryKey: ['profile'],
        queryFn: getProfile,
        staleTime: 0,
      });

      const snapshot = getProfileSnapshot(data);
      setSession(nextSession);
      setUser(nextSession.user);
      setProfile(snapshot);
      return snapshot;
    } catch (error) {
      if (error?.status === 401) {
        await supabase.auth.signOut();
        clearStoredSession();
        await applySession(null);
        return null;
      }

      setProfile(null);
      clearPrivateQueries();
      return null;
    }
  }

  async function saveDisplayName(displayName) {
    const currentProfile = profile || (await refreshProfile()) || {};
    if (!currentProfile.id) {
      throw new Error('No hemos podido cargar tu perfil.');
    }

    const {
      id: _id,
      email: _email,
      email_verified: _emailVerified,
      onboarding_completed: _onboardingCompleted,
      ...editableProfile
    } = currentProfile;

    return saveProfile({
      ...editableProfile,
      display_name: displayName,
    });
  }

  async function saveProfile(profileData) {
    const data = await updateProfileRequest(profileData);
    const snapshot = getProfileSnapshot(data);
    setProfile(snapshot);
    queryClient.setQueryData(['profile'], data);
    return snapshot;
  }

  const value = {
    user,
    session,
    profile,
    isAuthenticated: Boolean(session?.access_token),
    isLoading,
    isRecoveryMode,
    signUp,
    signIn,
    signOut,
    requestPasswordReset,
    updatePassword,
    refreshProfile,
    saveProfile,
    saveDisplayName,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }

  return context;
}
