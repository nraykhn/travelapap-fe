<template>
  <button
    :class="[
      'px-5 py-2 rounded-lg font-semibold transition-all shadow-md active:scale-[0.98]',
      color === 'primary'
        ? 'bg-blue-600 text-white hover:bg-blue-700'
        : color === 'danger'
        ? 'bg-red-600 text-white hover:bg-red-700'
        : color === 'success'
        ? 'bg-green-600 text-white hover:bg-green-700'
        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
    ]"
    @click="$emit('click')"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
const props = defineProps({
  color: {
    type: String,
    default: 'primary',
  },
})
</script>
