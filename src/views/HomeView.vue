<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useHomeStore } from '@/stores/home/home.store'
import VHomeCard from '@/components/home/VHomeCard.vue'
import { useRouter } from 'vue-router'

const homeStore = useHomeStore()
const router = useRouter()
const isLoggedIn = ref(false)
const AUTH_FE_URL = 'http://localhost:5175'

onMounted(() => {
  homeStore.fetchHomeData()
  isLoggedIn.value = !!localStorage.getItem('token')
})

const handleLogin = () => {
  // Ambil URL asal (misal: http://localhost:5175)
  const returnUrl = window.location.origin 
  
  // Langsung tempel string-nya tanpa encode agar sesuai format temanmu
  window.location.href = `${AUTH_FE_URL}/login?next=${returnUrl}`
}
const handleLogout = () => {
  // Hapus token
  localStorage.removeItem('token')
  isLoggedIn.value = false
  // Opsional: Refresh halaman agar state benar-benar bersih
  window.location.reload()
}

const getDescription = (menu: string): string =>
  ({
    Activities: 'Kelola aktivitas perjalanan Anda',
    Package: 'Buat paket tur sesuai kebutuhan',
    Reports: 'Pantau statistik perjalanan Anda',
  }[menu] || '')
</script>

<template>
  <main class="pt-32 pb-20 flex flex-col items-center justify-center w-full min-h-screen bg-blue-50">
    <div class="text-center mb-12 px-4">
      <h1 class="text-5xl font-extrabold text-blue-900 mb-3">
        {{ homeStore.homeData?.title }}
      </h1>
      <p class="text-gray-700 text-lg">{{ homeStore.homeData?.subtitle }}</p>
      <!-- <div class="mt-6">
        <button
          v-if="!isLoggedIn"
          @click="handleLogin"
          class="bg-blue-600 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-blue-700 transition transform hover:-translate-y-1"
        >
          Login Sekarang
        </button>

        <button
          v-else
          @click="handleLogout"
          class="bg-red-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div> -->
    </div>

    <div v-if="isLoggedIn" class="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl w-full px-6">
      <VHomeCard
        v-for="menu in homeStore.homeData?.menus"
        :key="menu"
        :title="menu"
        :description="getDescription(menu)"
        :link="`/${menu.toLowerCase()}`"
      />
    </div>
    <div v-else class="text-gray-500 text-lg">
      Silakan login untuk mengakses fitur Tour Package.
    </div>
  </main>
</template>
