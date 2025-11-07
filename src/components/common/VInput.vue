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
      :readonly="readonly"
      :class="[
        'w-full border rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none',
        readonly ? 'bg-gray-100 cursor-not-allowed' : ''
      ]"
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
    default: 'text'
  },
  isTextarea: {
    type: Boolean,
    default: false
  },
  rows: {
    type: Number,
    default: 3
  },
  min: [String, Number],
  max: [String, Number],
  step: Number,
  error: String,
  readonly: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const handleInput = (event: Event) => {
  if (props.readonly || props.disabled) {
    return
  }

  const target = event.target as HTMLInputElement | HTMLTextAreaElement
  let value: string | number = target.value

  if (props.type === 'number' && value !== '') {
    value = Number(value)
  }
  emit('update:modelValue', value)
}
</script>
