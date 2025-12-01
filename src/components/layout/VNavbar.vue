<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { computed } from 'vue'; // ref/onMounted manual dihapus
import { RouterLink } from 'vue-router';
import VButton from '@/components/common/VButton.vue'
import { addUserToUrl } from '@/lib/auth'

const authStore = useAuthStore();

// Gunakan Getter Store agar REAKTIF
const isLoggedIn = computed(() => authStore.isAuthenticated);
const canViewReports = computed(() => authStore.isSuperAdminOrTourVendor);

const handleLogin = () => {
  const AUTH_FE_URL = 'http://localhost:5173';
  const currentUrl = window.location.href;
  window.location.href = `${AUTH_FE_URL}/login?next=${currentUrl}`;
}

const goToSupport = () => {
  const accommodationAppUrl = import.meta.env.VITE_ACCOMMODATION_APP_URL || 'http://localhost:5176'
  const supportUrl = addUserToUrl(`${accommodationAppUrl}/tickets`)
  window.location.href = supportUrl
}

</script>

<template>
  <nav class="fixed top-0 left-0 right-0 bg-white shadow-md px-8 py-4 flex justify-between items-center z-10">
    <h1 class="text-2xl font-bold text-blue-700">TravelAPAP</h1>

    <div class="flex gap-6 text-lg items-center">
      <RouterLink to="/" class="text-gray-600 hover:text-blue-700 font-medium" :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/' }">
        Home
      </RouterLink>

      <template v-if="isLoggedIn">
        <RouterLink to="/activities" class="text-gray-600 hover:text-blue-700 font-medium" :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/activities' }">
          Activities
        </RouterLink>
        <RouterLink to="/package" class="text-gray-600 hover:text-blue-700 font-medium" :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/package' }">
          Packages
        </RouterLink>
        
        <RouterLink 
            v-if="canViewReports"
            to="/statistics" 
            class="text-gray-600 hover:text-blue-700 font-medium" 
            :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/statistics' }"
        >
          Reports
        </RouterLink>

        <RouterLink to="/loyalty" class="text-gray-600 hover:text-blue-700 font-medium" :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/loyalty' }">
          Loyalty
        </RouterLink>
        
        <VButton @click="authStore.logout()">Logout</VButton>
        <button 
          v-if="isLoggedIn" 
          @click="goToSupport" 
          :class="'text-slate-600 hover:text-[#11ab4b] font-semibold cursor-pointer'"
        >
          Support
        </button>

      </template>

      <VButton v-else @click="handleLogin" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
        Login
      </VButton>
    </div>
  </nav>
</template>