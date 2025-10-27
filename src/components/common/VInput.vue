<template>
  <div class="w-full">
    <label v-if="label" class="block font-medium mb-1 text-gray-700">
      {{ label }}
    </label>

    <component
      :is="isTextarea ? 'textarea' : 'input'"
      :value="modelValue"
      @input="handleInput"
      :type="isTextarea ? undefined : type"
      :rows="isTextarea ? rows : undefined"
      :min="min"
      :max="max"
      :step="step"
      :placeholder="placeholder"
      class="w-full border rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
    />

    <p v-if="error" class="text-red-600 text-sm mt-1">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  modelValue: [String, Number],
  label: String,
  placeholder: String,
  type: {
    type: String,
    default: 'text',
  },
  isTextarea: {
    type: Boolean,
    default: false,
  },
  rows: {
    type: Number,
    default: 3,
  },
  min: Number,
  max: Number,
  step: Number,
  error: String,
})

const emit = defineEmits(['update:modelValue'])

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement
  let value: string | number = target.value
  
  // Convert to number if type is number
  if (props.type === 'number' && value !== '') {
    value = Number(value)
  }
  
  console.log('VInput emit:', value)
  emit('update:modelValue', value)
}
</script>