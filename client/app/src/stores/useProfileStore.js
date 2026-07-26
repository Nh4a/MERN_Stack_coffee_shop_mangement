import { create } from "zustand";
import api from "../api/axios";
import { persist } from "zustand/middleware";

export const useProfileStore = create(
  persist(
    (set) => ({
      profile: null,
      
      // Manually set profile data if needed
      setProfile: (data) => set({ profile: data }),

      // Clear profile data on logout
      clearProfile: () => set({ profile: null }),

      // Fetch user profile from your backend endpoint
      fetch_profile: async () => {
        try {
          // 1. Fire request to your User profile controller endpoint
          const response = await api.get("/user/profile"); 

          // 2. Extract the response structure (adjust based on your actual backend response object layout)
          const profileData = response.data.data || response.data;

          // 3. Update Zustand state
          set({ profile: profileData.profile });
        } catch (e) {
          console.error("Failed to fetch user profile:", e.message);
          
          // Optional: Clear out profile state if the fetch fails due to auth expiration
          set({ profile: null });
          throw e; // Pass error up to the component if it needs to display a notification banner
        }
      },
    }),
    { 
      name: "profile-storage", // A more explicit key name for localStorage
    },
  ),
);