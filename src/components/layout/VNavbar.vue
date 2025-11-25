<!-- <template>
  <nav class="fixed top-0 left-0 right-0 bg-white shadow-md px-8 py-4 flex justify-between items-center z-10">
    <h1 class="text-2xl font-bold text-blue-700">TravelAPAP</h1>

    <div class="flex gap-6 text-lg">
      <RouterLink
        to="/"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/' }"
      >
        Home
      </RouterLink>

      <RouterLink
        to="/activities"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/activities' }"
      >
        Activities
      </RouterLink>

      <RouterLink
        to="/package"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/package' }"
      >
        Packages
      </RouterLink>

      <RouterLink
        to="/statistics"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/statistics' }"
      >
        Reports
      </RouterLink>
      <RouterLink
        to="/loyalty"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/loyalty' }"
      >
        Loyalty
      </RouterLink>
    </div>
  </nav>
</template> -->

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import VButton from '@/components/common/VButton.vue'

const router = useRouter();

// Cek status login reaktif (sederhana)
const isLoggedIn = computed(() => !!localStorage.getItem('token'));

// URL Login Teman
const AUTH_LOGIN_URL = 'http://localhost:5175/login'; // Sesuaikan port!

const authStore = useAuthStore();

const handleLogin = () => {
  // Redirect manual jika user klik tombol Login
  const AUTH_FE_URL = 'http://localhost:5175';
  const currentUrl = window.location.href;
  window.location.href = `${AUTH_FE_URL}/login?next=${currentUrl}`;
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
        <RouterLink to="/statistics" class="text-gray-600 hover:text-blue-700 font-medium" :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/statistics' }">
          Reports
        </RouterLink>
        <RouterLink to="/loyalty" class="text-gray-600 hover:text-blue-700 font-medium" :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/loyalty' }">
          Loyalty
        </RouterLink>
        
        <VButton @click="authStore.logout()">Logout</VButton>
      </template>

      <button v-else @click="handleLogin" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
        Login
      </button>
    </div>
  </nav>
</template>