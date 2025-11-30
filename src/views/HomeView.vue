<script setup lang="ts">
import { onMounted, computed } from 'vue' // Hapus ref isLoggedIn manual
import { useHomeStore } from '@/stores/home/home.store'
import { useAuthStore } from '@/stores/auth.store' // Import Auth Store
import VHomeCard from '@/components/home/VHomeCard.vue'

const homeStore = useHomeStore()
const authStore = useAuthStore()

onMounted(() => {
  homeStore.fetchHomeData()
})

// Gunakan store agar reaktif
const isLoggedIn = computed(() => authStore.isAuthenticated);

const getDescription = (menu: string): string =>
  ({
    Activities: 'Kelola aktivitas perjalanan Anda',
    Package: 'Buat paket tur sesuai kebutuhan',
    Reports: 'Pantau statistik perjalanan Anda',
  }[menu] || '')

const getLink = (menu: string): string =>
  ({
    Activities: '/activities',
    Package: '/package',
    Reports: '/statistics', 
  }[menu] || `/${menu.toLowerCase()}`)

// --- LOGIKA FILTER MENU ---
const filteredMenus = computed(() => {
  const menus = homeStore.homeData?.menus || [];
  
  return menus.filter(menu => {
    if (menu === 'Reports') {
        // Gunakan getter dari store
        return authStore.isSuperAdminOrTourVendor;
    }
    return true;
  });
});
</script>

<template>
  <main class="pt-32 pb-20 flex flex-col items-center justify-center w-full min-h-screen bg-blue-50">
    <div class="text-center mb-12 px-4">
      <h1 class="text-5xl font-extrabold text-blue-900 mb-3">
        {{ homeStore.homeData?.title }}
      </h1>
      <p class="text-gray-700 text-lg">{{ homeStore.homeData?.subtitle }}</p>
    </div>

    <div v-if="isLoggedIn" class="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl w-full px-6">
      <VHomeCard
        v-for="menu in filteredMenus"
        :key="menu"
        :title="menu"
        :description="getDescription(menu)"
        :link="getLink(menu)"
      />
    </div>
    
    <div v-else class="text-gray-500 text-lg">
      Silakan login untuk mengakses fitur Tour Package.
    </div>
  </main>
</template>