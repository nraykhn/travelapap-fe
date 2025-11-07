<template>
  <div class="w-full">
    <label v-if="label" class="block font-medium mb-1 text-gray-700">
      {{ label }}
    </label>
    <select
      :value="modelValue"
      @change="handleChange"
      :disabled="disabled"
      class="w-full border rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
    >
      <option value="" disabled selected>{{ placeholder }}</option>
      
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.text }}
      </option>
    </select>
    <p v-if="error" class="text-red-600 text-sm mt-1">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
interface SelectOption {
  value: string | number;
  text: string;
}

const props = defineProps({
  modelValue: [String, Number],
  label: String,
  placeholder: {
    type: String,
    default: 'Pilih salah satu...'
  },
  options: {
    type: Array as () => SelectOption[],
    default: () => []
  },
  error: String,
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const handleChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
}
</script>
