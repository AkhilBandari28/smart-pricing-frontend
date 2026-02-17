import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      console.log('Init auth - Token value:', token);
      
      // Check if token is valid (not null, not undefined, not the string "undefined")
      if (token && token !== 'undefined' && token !== 'null') {
        try {
          const response = await authAPI.getProfile();
          // Handle nested data structure
          const userData = response.data?.data || response.data?.user || response.data;
          console.log('Profile loaded:', userData);
          setUser(userData);
        } catch (error) {
          console.error('Failed to load profile:', error);
          // Token is invalid, clear it
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } else {
        // Clear invalid token
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = useCallback(async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      
      // Log the FULL response to see the structure
      console.log('=== LOGIN RESPONSE (FULL) ===');
      console.log(JSON.stringify(response.data, null, 2));
      console.log('=============================');
      
      // Try to find token in various locations
      const data = response.data;
      let token = null;
      let userData = null;
      
      // Check all possible token locations
      if (data?.data?.token) {
        token = data.data.token;
        userData = data.data.user || data.data;
      } else if (data?.data?.accessToken) {
        token = data.data.accessToken;
        userData = data.data.user || data.data;
      } else if (data?.token) {
        token = data.token;
        userData = data.user || data;
      } else if (data?.accessToken) {
        token = data.accessToken;
        userData = data.user || data;
      } else if (data?.jwt) {
        token = data.jwt;
        userData = data.user || data;
      } else if (typeof data === 'string' && data.startsWith('eyJ')) {
        // Token returned directly as string
        token = data;
      }
      
      console.log('Extracted token:', token ? token.substring(0, 30) + '...' : 'NOT FOUND');
      console.log('Extracted user:', userData);
      
      if (!token) {
        console.error('Could not find token in response. Full response:', data);
        toast.error('Login failed - no token received');
        return { success: false, error: 'No token received' };
      }
      
      // Save to localStorage
      localStorage.setItem('token', token);
      if (userData) {
        localStorage.setItem('user', JSON.stringify(userData));
      }
      
      // Verify save
      const savedToken = localStorage.getItem('token');
      console.log('Saved token verification:', savedToken ? savedToken.substring(0, 30) + '...' : 'FAILED');
      
      setUser(userData);
      toast.success('Welcome back!');
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || error.response?.data?.error || error.message || 'Login failed';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  const register = useCallback(async (userData) => {
    try {
      const response = await authAPI.register(userData);
      console.log('=== REGISTER RESPONSE (FULL) ===');
      console.log(JSON.stringify(response.data, null, 2));
      console.log('================================');
      
      const data = response.data;
      let token = null;
      let user = null;
      
      // Check all possible token locations
      if (data?.data?.token) {
        token = data.data.token;
        user = data.data.user || data.data;
      } else if (data?.data?.accessToken) {
        token = data.data.accessToken;
        user = data.data.user || data.data;
      } else if (data?.token) {
        token = data.token;
        user = data.user || data;
      } else if (data?.accessToken) {
        token = data.accessToken;
        user = data.user || data;
      }
      
      if (token) {
        localStorage.setItem('token', token);
        if (user) {
          localStorage.setItem('user', JSON.stringify(user));
        }
        setUser(user);
        toast.success('Account created successfully!');
        return { success: true, user };
      } else {
        // Registration successful but no auto-login
        toast.success('Account created! Please login.');
        return { success: true, requiresLogin: true };
      }
    } catch (error) {
      console.error('Register error:', error);
      const message = error.response?.data?.message || error.response?.data?.error || error.message || 'Registration failed';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Logged out successfully');
  }, []);

  const updateUser = useCallback((updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }));
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    localStorage.setItem('user', JSON.stringify({ ...currentUser, ...updatedData }));
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN' || user?.role === 'admin',
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;