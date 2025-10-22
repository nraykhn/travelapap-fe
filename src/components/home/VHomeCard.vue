<template>
  <div
    class="bg-white shadow-lg rounded-2xl p-8 text-center hover:scale-[1.03] hover:shadow-2xl transition-transform duration-300"
  >
    <h2 class="text-2xl font-semibold mb-2 text-blue-700">{{ title }}</h2>
    <p class="text-gray-600 mb-6 text-sm">{{ description }}</p>
    <RouterLink :to="link" class="block">
      <VButton class="w-full">Ke Halaman {{ title }}</VButton>
    </RouterLink>
  </div>
</template>

<script setup lang="ts">
import VButton from '@/components/common/VButton.vue'

interface Props {
  title: string
  description: string
  link: string
}

defineProps<Props>()
</script>
