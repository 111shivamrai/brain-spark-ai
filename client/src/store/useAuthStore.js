import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import toast from 'react-hot-toast';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      setAuth: (user, token) => {
        set({ user, token });
        if (token) {
          localStorage.setItem('brainspark_token', token);
        } else {
          localStorage.removeItem('brainspark_token');
        }
      },

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await axios.post('/api/auth/signin', { email, password });
          if (res.data.success && res.data.token) {
            set({ user: res.data.user, token: res.data.token, isLoading: false });
            localStorage.setItem('brainspark_token', res.data.token);
            toast.success(`Welcome back, ${res.data.user.name}!`);
            return res.data;
          }
          throw new Error(res.data.error || 'Login failed');
        } catch (err) {
          set({ isLoading: false });
          const msg = err.response?.data?.error || err.message || 'Login failed';
          toast.error(msg);
          throw new Error(msg);
        }
      },

      signup: async (formData) => {
        set({ isLoading: true });
        try {
          const res = await axios.post('/api/auth/signup', formData);
          if (res.data.success && res.data.token) {
            set({ user: res.data.user, token: res.data.token, isLoading: false });
            localStorage.setItem('brainspark_token', res.data.token);
            toast.success('Account created successfully! Welcome to BrainSpark.');
            return res.data;
          }
          throw new Error(res.data.error || 'Signup failed');
        } catch (err) {
          set({ isLoading: false });
          const msg = err.response?.data?.error || err.message || 'Signup failed';
          toast.error(msg);
          throw new Error(msg);
        }
      },

      googleAuth: async (googlePayload) => {
        set({ isLoading: true });
        try {
          const res = await axios.post('/api/auth/google', googlePayload);
          if (res.data.success && res.data.token) {
            set({ user: res.data.user, token: res.data.token, isLoading: false });
            localStorage.setItem('brainspark_token', res.data.token);
            toast.success(`Signed in as ${res.data.user.name}`);
            return res.data;
          }
          throw new Error(res.data.error || 'Google login failed');
        } catch (err) {
          set({ isLoading: false });
          const msg = err.response?.data?.error || err.message || 'Google login failed';
          toast.error(msg);
          throw new Error(msg);
        }
      },

      logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem('brainspark_token');
        toast.success('Signed out safely.');
      },

      refreshProfile: async () => {
        const token = get().token || localStorage.getItem('brainspark_token');
        if (!token) return;
        try {
          const res = await axios.get('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.data.success && res.data.user) {
            set({ user: res.data.user });
          }
        } catch (err) {
          if (err.response?.status === 401) {
            get().logout();
          }
        }
      },

      updateProfile: async (updates) => {
        const token = get().token || localStorage.getItem('brainspark_token');
        try {
          const res = await axios.put('/api/auth/profile', updates, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.data.success && res.data.user) {
            set({ user: res.data.user });
            toast.success('Advisor preferences updated!');
            return res.data.user;
          }
          throw new Error(res.data.error || 'Failed to update profile');
        } catch (err) {
          const msg = err.response?.data?.error || err.message;
          toast.error(msg);
          throw new Error(msg);
        }
      },
    }),
    {
      name: 'brainspark_auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
