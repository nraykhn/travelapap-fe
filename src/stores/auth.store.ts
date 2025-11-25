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
import axios from 'axios';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    roleName: localStorage.getItem('roleName') || '', // Simpan roleName terpisah
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    // Helper buat cek role di View kamu nanti
    user: (state) => ({ roleName: state.roleName }) 
  },

  actions: {
    // Panggil ini pas dapet token dari URL (di router)
    async setToken(token: string) {
      this.token = token;
      localStorage.setItem('token', token);
      
      // LANGSUNG MINTA ROLE KE BE TEMAN
      await this.fetchRole();
    },

    async fetchRole() {
      if (!this.token) return;
      
      try {
        // Nembak endpoint punya temen lo: /api/auth/get-role
        // Pastikan portnya 8080 (Port BE Temen)
        const response = await axios.get('http://localhost:8080/api/auth/get-role', {
          headers: { Authorization: `Bearer ${this.token}` }
        });

        // Response dia: { "roleName": "Superadmin" }
        this.roleName = response.data.roleName;
        localStorage.setItem('roleName', this.roleName); // Simpan biar ga ilang pas refresh

      } catch (e) {
        console.error("Gagal ambil role", e);
        this.logout(); // Kalo token ga valid, logout
      }
    },

    logout() {
      this.token = null;
      this.roleName = '';
      localStorage.removeItem('token');
      localStorage.removeItem('roleName');
      window.location.href = '/'; 
    }
  }
});