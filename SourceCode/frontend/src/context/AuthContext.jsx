import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { fetchMyProfile, syncAccount } from '../api/storeApi';
import { extractErrorMessage } from '../api/apiClient';

const AuthContext = createContext(null);
const inFlightSyncs = new Map();

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const pendingNameRef = useRef(null);
  const activeAuthFlowRef = useRef(false);

  const syncWithBackend = useCallback(async (user, preferredName) => {
    const uid = user.uid;
    setAuthError('');

    let promise = inFlightSyncs.get(uid);
    if (!promise) {
      const nameToSend = preferredName || pendingNameRef.current || user.displayName || undefined;
      promise = syncAccount(nameToSend);
      inFlightSyncs.set(uid, promise);
    }

    try {
      const synced = await promise;
      setProfile(synced);
      return synced;
    } catch (error) {
      setProfile(null);
      setAuthError(extractErrorMessage(error, 'Could not sync your account with the server.'));
      return null;
    } finally {
      if (inFlightSyncs.get(uid) === promise) {
        inFlightSyncs.delete(uid);
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        if (!activeAuthFlowRef.current) {
          await syncWithBackend(user);
        }
      } else {
        setProfile(null);
        setAuthError('');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [syncWithBackend]);

  const login = async (email, password) => {
    setAuthError('');
    activeAuthFlowRef.current = true;
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      return await syncWithBackend(credential.user);
    } finally {
      activeAuthFlowRef.current = false;
    }
  };

  const register = async (fullName, email, password) => {
    setAuthError('');
    const trimmedName = fullName.trim();
    pendingNameRef.current = trimmedName;
    activeAuthFlowRef.current = true;
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (trimmedName) {
        await updateProfile(credential.user, { displayName: trimmedName });
        await credential.user.getIdToken(true);
      }
      return await syncWithBackend(credential.user, trimmedName);
    } finally {
      pendingNameRef.current = null;
      activeAuthFlowRef.current = false;
    }
  };

  const loginWithGoogle = async () => {
    setAuthError('');
    activeAuthFlowRef.current = true;
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return await syncWithBackend(credential.user, credential.user.displayName || undefined);
    } finally {
      activeAuthFlowRef.current = false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setAuthError('');
  };

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      return null;
    }
    const updated = await fetchMyProfile();
    setProfile(updated);
    return updated;
  }, []);

  const value = {
    firebaseUser,
    profile,
    isAuthenticated: Boolean(firebaseUser),
    isAdmin: profile?.role === 'ADMIN',
    loading,
    authError,
    login,
    register,
    loginWithGoogle,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
