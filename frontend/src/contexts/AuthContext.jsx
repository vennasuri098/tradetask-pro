import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Helper for authenticated requests
  const apiFetch = useCallback(async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const activeToken = localStorage.getItem('token');
    if (activeToken) {
      headers['Authorization'] = `Bearer ${activeToken}`;
    }

    const response = await fetch(url, { ...options, headers });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }
    return data;
  }, []);

  // Fetch current user details
  const fetchCurrentUser = useCallback(async () => {
    const savedToken = localStorage.getItem('token');
    if (!savedToken) {
      setLoading(false);
      return;
    }

    try {
      const data = await apiFetch('/api/auth/me');
      if (data.success) {
        setUser(data.user);
      } else {
        // Clear broken token
        logout();
      }
    } catch (err) {
      console.error('Error fetching current user:', err.message);
      logout();
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  // Log in
  const login = async (email, password, rememberMe) => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe })
      });

      if (data.success) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
        setUser(data.user);
        // Refresh details
        await fetchCurrentUser();
        return data;
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // Register phase 1 (Request OTP)
  const register = async (email) => {
    return await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  };

  // Verify OTP
  const verifyOtp = async (email, otp, purpose) => {
    return await apiFetch('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp, purpose })
    });
  };

  // Set password (complete registration)
  const setPassword = async (email, name, password, mobile) => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/set-password', {
        method: 'POST',
        body: JSON.stringify({ email, name, password, mobile })
      });

      if (data.success) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
        setUser(data.user);
        await fetchCurrentUser();
        return data;
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // Forgot password
  const forgotPassword = async (email) => {
    return await apiFetch('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  };

  // Reset password
  const resetPassword = async (email, password) => {
    return await apiFetch('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      const data = await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });
      if (data.success) {
        setUser(data.user);
        return data;
      }
    } catch (err) {
      throw err;
    }
  };

  // Change password
  const changeUserPassword = async (currentPassword, newPassword) => {
    return await apiFetch('/api/profile/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  };

  // Log out
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const isAuthenticated = !!user;
  const isAdmin = user && user.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        verifyOtp,
        setPassword,
        forgotPassword,
        resetPassword,
        updateProfile,
        changeUserPassword,
        logout,
        apiFetch
      }}
    >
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
