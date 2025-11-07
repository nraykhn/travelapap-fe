<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
    @click.self="$emit('cancel')"
  >
    <div
      class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md m-4 transform transition-all scale-100 opacity-100"
    >
      <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-100">
          {{ title }}
        </h3>
      </div>
      <div class="p-6">
        <p class="text-gray-600 dark:text-gray-300">{{ message }}</p>
      </div>
      <div
        class="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 rounded-b-xl flex justify-end space-x-3"
      >
        <VButton color="secondary" @click="$emit('cancel')"> Cancel </VButton>
        <VButton :color="confirmColor" @click="$emit('confirm')">
          {{ confirmText }}
        </VButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import VButton from '@/components/common/VButton.vue'

defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Konfirmasi Tindakan'
  },
  message: {
    type: String,
    required: true
  },
  confirmColor: {
    type: String,
    default: 'danger' 
  },
  confirmText: {
    type: String,
    default: 'OK'
  }
})

defineEmits(['confirm', 'cancel'])
</script>

<style scoped>
.fixed {
  animation: fadeIn 0.2s ease-out;
}
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.transform {
  animation: scaleIn 0.2s ease-out;
}
@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
