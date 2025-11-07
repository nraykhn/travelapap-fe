<template>
  <div
    v-if="message"
    class="p-4 rounded-lg"
    :class="alertClasses"
    role="alert"
  >
    <strong class="font-bold">{{ title }}</strong>
    <span class="block sm:inline ml-2">{{ message }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'error', 
  },
  title: {
    type: String,
    default: 'Error',
  },
  message: {
    type: String,
    required: true,
  },
})

const alertClasses = computed(() => {
  switch (props.type) {
    case 'error':
      return 'bg-red-100 border border-red-400 text-red-700'
    case 'warning':
      return 'bg-yellow-100 border border-yellow-400 text-yellow-700'
    case 'info':
      return 'bg-blue-100 border border-blue-400 text-blue-700'
    case 'success':
      return 'bg-green-100 border border-green-400 text-green-700'
    default:
      return 'bg-gray-100 border border-gray-400 text-gray-700'
  }
})
</script>
