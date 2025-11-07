<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
    @click.self="closeModal"
  >
    <div
      class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg m-4 transform transition-all"
    >
      <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-100">
          Edit Ordered Activity
        </h3>
        <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Body -->
      <div class="p-6 space-y-4">
        <VAlert v-if="error" :message="error" type="danger" />

        <VInput
          label="Activity Name"
          :model-value="activityToEdit?.activityName || '...'"
          readonly
        />
        <VInput
          label="Unit Price"
          :model-value="`Rp ${activityToEdit?.price.toLocaleString('id-ID') || '0'}`"
          readonly
        />
        <VInput
          label="Activity Capacity"
          :model-value="effectiveCapacity.toString()"
          readonly
        />
        
        <VInput
          label="Ordered Quantity *"
          v-model.number="orderedQuota"
          type="number"
          min="1"
          :max="effectiveCapacity"
          placeholder="Enter new quantity"
          :error="validationError" 
        />
        <p class="text-sm text-gray-500 -mt-2">
          Maximum: {{ effectiveCapacity }} (activity capacity)
        </p>
        <p class="text-sm text-gray-500 -mt-2">
          Note: Total ordered quantities in this plan cannot exceed the package quota limit.
        </p>

        <VInput
          label="Total Price"
          :model-value="`Rp ${totalPrice.toLocaleString('id-ID') || '0'}`"
          readonly
        />
      </div>

      <div
        class="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 rounded-b-xl flex justify-end space-x-3"
      >
        <VButton color="secondary" @click="closeModal" :disabled="loadingSubmit">Cancel</VButton>
        <VButton
          color="primary"
          @click="handleSubmit"
          :disabled="!orderedQuota || orderedQuota <= 0 || loadingSubmit"
        >
          {{ loadingSubmit ? 'Saving...' : 'Save Changes' }}
        </VButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, type PropType } from 'vue'
import { usePlanStore } from '@/stores/plan/plan.store'
import type { OrderedActivity } from '@/interfaces/tour.interface'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'
import VAlert from '@/components/common/VAlert.vue'

const props = defineProps({
  visible: Boolean,
  activityToEdit: {
    type: Object as PropType<OrderedActivity | null>,
    default: null
  }
})
const emit = defineEmits(['cancel', 'success'])

const planStore = usePlanStore()
const orderedQuota = ref<number>(1)
const error = ref<string | null>(null)
const validationError = ref<string | undefined>(undefined)

const loadingSubmit = ref(false)

const effectiveCapacity = computed(() => {
  if (!props.activityToEdit) return 0;
  return props.activityToEdit.quota;
});


const totalPrice = computed(() => {
  if (!props.activityToEdit || !orderedQuota.value || orderedQuota.value <= 0) return 0
  return props.activityToEdit.price * orderedQuota.value
})

const closeModal = () => {
  if (loadingSubmit.value) return
  emit('cancel')
}

const handleSubmit = async () => {
  if (loadingSubmit.value) return
  if (!props.activityToEdit) {
    error.value = "Activity data is missing."
    return;
  }

  validationError.value = undefined
  error.value = null

  if (orderedQuota.value > effectiveCapacity.value) {
    validationError.value = `Quantity cannot exceed activity capacity (${effectiveCapacity.value}).`
    return
  }

  if (orderedQuota.value === props.activityToEdit.orderedQuota) {
    validationError.value = `New quantity is the same as the old one.`
    return
  }

  loadingSubmit.value = true
  
  const payload = {
    orderedQuota: orderedQuota.value
  }

  try {
    await planStore.editActivityInPlan(props.activityToEdit.orderedQuantityId, payload)
    emit('success')
  } catch (e: any) {
    error.value = e.message || "Failed to edit activity. Please check constraints."
  } finally {
    loadingSubmit.value = false
  }
}

// Watchers
watch(() => props.visible, (isVisible) => {
  if (isVisible && props.activityToEdit) {
    error.value = null
    validationError.value = undefined
    orderedQuota.value = props.activityToEdit.orderedQuota
  }
})
</script>