<script setup lang="ts">
import { onMounted } from 'vue'
import { useHomeStore } from '@/stores/home/home.store'
import VHomeCard from '@/components/home/VHomeCard.vue'

const homeStore = useHomeStore()

onMounted(() => {
  homeStore.fetchHomeData()
})

const getDescription = (menu: string): string =>
  ({
    Activities: 'Kelola aktivitas perjalanan Anda',
    Packages: 'Buat paket tur sesuai kebutuhan',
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
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl w-full px-6">
      <VHomeCard
        v-for="menu in homeStore.homeData?.menus"
        :key="menu"
        :title="menu"
        :description="getDescription(menu)"
        :link="`/${menu.toLowerCase()}`"
      />
    </div>
  </main>
</template>
