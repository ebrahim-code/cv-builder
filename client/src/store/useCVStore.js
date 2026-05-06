import { create } from 'zustand';
import axios from 'axios';
import useAuthStore from './useAuthStore';

const getAuthHeaders = () => ({
  headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
});

const useCVStore = create((set) => ({
  cvData: {
    personalInfo: { fullName: '', email: '', phone: '', address: '', linkedin: '' },
    education: [],
    experience: [],
    skills: []
  },
  isLoading: false,

  fetchCVData: async () => {
    set({ isLoading: true });
    try {
      const response = await axios.get('http://localhost:5000/api/cv', getAuthHeaders());
      if (response.data && Object.keys(response.data).length > 0) {
        set({ cvData: response.data, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to fetch CV data');
      set({ isLoading: false });
    }
  },

  updateCVData: (section, data) => set((state) => ({
    cvData: { ...state.cvData, [section]: data }
  })),

  saveCVData: async () => {
    set({ isLoading: true });
    try {
      const state = useCVStore.getState();
      await axios.post('http://localhost:5000/api/cv', state.cvData, getAuthHeaders());
      set({ isLoading: false });
      return true;
    } catch (error) {
      console.error('Failed to save CV data');
      set({ isLoading: false });
      return false;
    }
  }
}));

export default useCVStore;
