import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Dummy states for backward compatibility with App.jsx and ProtectedRoute
  const isLoadingPublicSettings = false;
  const authError = null;
  const authChecked = true;
  const checkUserAuth = async () => {};
  const checkAppState = async () => {};

  useEffect(() => {
    // Check local storage for auth
    const storedUser = localStorage.getItem('kahoot_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
    setIsLoadingAuth(false);
  }, []);

  const login = (email, password) => {
    // Simple mock login
    const mockUser = { id: '1', email, name: email.split('@')[0] };
    localStorage.setItem('kahoot_user', JSON.stringify(mockUser));
    setUser(mockUser);
    setIsAuthenticated(true);
    return true;
  };

  const logout = () => {
    localStorage.removeItem('kahoot_user');
    setUser(null);
    setIsAuthenticated(false);
    window.location.href = '/login';
  };

  const navigateToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      authChecked,
      checkUserAuth,
      checkAppState,
      login,
      logout,
      navigateToLogin
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
