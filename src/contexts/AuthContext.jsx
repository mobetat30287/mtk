import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import pb from '../lib/pocketbase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(pb.authStore.model);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = pb.authStore.onChange((token, model) => {
      setUser(model);
    });

    setLoading(false);
    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    const authData = await pb.collection('users').authWithPassword(email, password);
    return authData;
  }, []);

  const register = useCallback(async (email, password, name) => {
    // 建立用戶
    const userData = {
      email,
      password,
      passwordConfirm: password,
      name,
    };

    const newUser = await pb.collection('users').create(userData);

    // 自動登入
    await pb.collection('users').authWithPassword(email, password);

    return newUser;
  }, []);

  const logout = useCallback(() => {
    pb.authStore.clear();
  }, []);

  const updateProfile = useCallback(async (data) => {
    if (!user) return;
    const updated = await pb.collection('users').update(user.id, data);
    setUser(updated);
    return updated;
  }, [user]);

  const isAdmin = user?.role === 'admin';

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: pb.authStore.isValid,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
