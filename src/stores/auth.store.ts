// import { defineStore } from 'pinia';

// export const useAuthStore = defineStore('auth', {
//   state: () => ({
//     token: localStorage.getItem('token') || null,
//   }),
//   getters: {
//     isLoggedIn: (state) => !!state.token,
//   },
//   actions: {
//     setToken(token: string) {
//       this.token = token;
//       localStorage.setItem('token', token);
//     },
//     logout() {
//       this.token = null;
//       localStorage.removeItem('token');
//       // Redirect ke Home (Local)
//       window.location.href = '/'; 
//     }
//   }
// });

import { defineStore } from 'pinia';
import { toast } from 'vue-sonner';
import { getAuthToken, getCurrentUser } from '@/lib/auth';
import { UserRole } from '@/lib/rbac'; // Pastikan import UserRole

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: getCurrentUser(),
    token: getAuthToken(),
    loading: false,
    error: null as string | null,
  }),

  getters: {
    // Getter reaktif untuk cek login
    isAuthenticated: (state) => !!state.token,

    // Getter reaktif untuk cek role khusus Reports
    isSuperAdminOrTourVendor: (state) => {
      const role = state.user?.roleName?.toUpperCase();
      return role === UserRole.SUPERADMIN || role === UserRole.TOUR_PACKAGE_VENDOR;
    }
  },

  actions: {
    // Action baru untuk menyimpan data login (dipanggil dari Router)
    setAuth(token: string, user: any) {
      this.token = token;
      this.user = user;
      
      // Update localStorage agar persisten saat refresh
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    },

    async logout() {
      try {
        this.loading = true;
        // Hapus dari localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Reset state Pinia (ini yang memicu update UI otomatis)
        this.user = null;
        this.token = null;

        toast.success('Logout successful');
        
        // Redirect ke home
        window.location.href = '/'; 
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unknown error';
        toast.error(`Error saat logout: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },
  },
});