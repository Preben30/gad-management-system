import axios from "axios";
import { create } from "zustand";

interface UserData {
  user_id: string;
  first_name: string;
  last_name: string;
  gender: string;
  email: string;
  phone: string;
  date_of_birth: string;
  outlet_id: string | null;
  address: string;
  zip: string | null;
  role_name: string;
  profile_image_url?: string;
}

interface UserStore {
  user: UserData | null;
  loading: boolean;
  error: string | null;
  fetchUserData: () => Promise<void>;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  loading: false,
  error: null,
  fetchUserData: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/user/info`,
        { withCredentials: true }
      );
      const userData = response.data.success.data;

      set({
        user: {
          user_id: userData.user_id,
          first_name: userData.first_name,
          last_name: userData.last_name,
          gender: userData.gender.toLowerCase(),
          email: userData.email,
          phone: userData.phone,
          date_of_birth: userData.date_of_birth,
          outlet_id: userData.outlet_id,
          address: userData.address,
          zip: userData.zip,
          role_name: userData.role_name,
          profile_image_url: userData.profile_image_url,
        },
        loading: false,
      });
    } catch (error) {
      set({ error: "Failed to fetch user data", loading: false });
    }
  },
}));
