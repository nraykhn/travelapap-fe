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
          Add Activity to Plan
        </h3>
        <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="p-6 space-y-4">
        <VAlert v-if="error" :message="error" type="danger" />

        <VSelect
          label="Activity *"
          v-model="selectedActivityId"
          placeholder="Select an activity"
          :options="activityOptions"
          :disabled="loadingActivities"
        />
        <p v-if="activityOptions.length > 0" class="text-sm text-gray-500 -mt-2">
          (Filtered by: {{ plan.activityType }}, dates, & locations)
        </p>
         <p v-else-if="!loadingActivities" class="text-sm text-red-500 -mt-2">
          No available activities found matching the criteria.
        </p>

        <div v-if="selectedActivity" class="border rounded-lg p-4 bg-gray-50 space-y-2">
          <h4 class="font-semibold">Selected Activity Details:</h4>
          <p><strong>Name:</strong> {{ selectedActivity.activityName }}</p>
          <p><strong>Price:</strong> Rp {{ selectedActivity.price.toLocaleString('id-ID') }}</p>
          <p><strong>Capacity:</strong> {{ selectedActivity.capacity }}</p>
          <p><strong>Date:</strong> {{ formatDateTime(selectedActivity.startDate) }} to {{ formatDateTime(selectedActivity.endDate) }}</p>
        </div>

        <VInput
          label="Ordered Quantity *"
          v-model.number="orderedQuota"
          type="number"
          min="1"
          :max="selectedActivity ? selectedActivity.capacity : undefined"
          :disabled="!selectedActivity"
          placeholder="Enter quantity"
        />
        <p v-if="selectedActivity" class="text-sm text-gray-500 -mt-2">
          Maximum: {{ selectedActivity.capacity }} (activity capacity)
        </p>

        <!-- Total Price -->
        <div v-if="totalPrice > 0" class="bg-green-100 text-green-800 p-4 rounded-lg">
          <span class="font-semibold">Total Price: Rp {{ totalPrice.toLocaleString('id-ID') }}</span>
        </div>
      </div>

      <div class="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 rounded-b-xl flex justify-end space-x-3">
        <VButton color="secondary" @click="closeModal" :disabled="loadingSubmit">Cancel</VButton>
        <VButton
          color="primary"
          @click="handleSubmit"
          :disabled="!selectedActivityId || !orderedQuota || orderedQuota <= 0 || loadingSubmit"
        >
          {{ loadingSubmit ? 'Adding...' : 'Add Activity' }}
        </VButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onUnmounted } from 'vue'
import { usePlanStore } from '@/stores/plan/plan.store'
import { storeToRefs } from 'pinia'
import type { PlanDetail, Activity } from '@/interfaces/tour.interface'
import VButton from '@/components/common/VButton.vue'
import VSelect from '@/components/common/VSelect.vue'
import VInput from '@/components/common/VInput.vue'
import VAlert from '@/components/common/VAlert.vue'

const props = defineProps<{
  visible: boolean
  plan: PlanDetail
}>()
const emit = defineEmits(['cancel', 'success'])

const planStore = usePlanStore()
const { availableActivities, loading: loadingActivities } = storeToRefs(planStore)

const selectedActivityId = ref<string>("") 
const orderedQuota = ref<number>(1)
const error = ref<string | null>(null)
const loadingSubmit = ref(false)

const activityOptions = computed(() => {
  return availableActivities.value.map(act => ({
    value: act.id, 
    text: `${act.activityName} - ${act.activityItem} (Rp ${act.price.toLocaleString('id-ID')})`
  }))
})

const selectedActivity = computed<Activity | null>(() => {
  if (!selectedActivityId.value) return null
  return availableActivities.value.find(act => act.id === selectedActivityId.value) || null
})

const totalPrice = computed(() => {
  if (!selectedActivity.value || !orderedQuota.value || orderedQuota.value <= 0) return 0
  return selectedActivity.value.price * orderedQuota.value
})

const closeModal = () => {
  if (loadingSubmit.value) return
  emit('cancel')
}

const handleSubmit = async () => {
  if (loadingSubmit.value) return;

  if (!selectedActivity.value || !orderedQuota.value || orderedQuota.value <= 0) {
    error.value = "Please select an activity and enter a valid quantity."
    return
  }

  if (orderedQuota.value > selectedActivity.value.capacity) {
    error.value = `Quantity cannot exceed activity capacity (${selectedActivity.value.capacity}).`
    return
  }

  error.value = null
  loadingSubmit.value = true 

  const payload = {
    planId: props.plan.id,
    activityId: selectedActivity.value.id,
    orderedQuota: orderedQuota.value
  }

  try {
    await planStore.addActivityToPlan(payload)
    emit('success')
  } catch (e: any) {
    error.value = e.message || "Failed to add activity. Please check constraints."
  } finally {
    loadingSubmit.value = false
  }
}

watch(() => props.visible, (isVisible) => {
  if (isVisible) {
    error.value = null
    selectedActivityId.value = ""
    orderedQuota.value = 1
    
    planStore.fetchAvailableActivities(props.plan.id)
  }
})

watch(availableActivities, () => {
  selectedActivityId.value = ""
})

onUnmounted(() => {
  planStore.clearAvailableActivities()
})

const formatDateTime = (dateStr: string | Date | null | undefined): string => {
  if (!dateStr) return 'N/A'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return 'Invalid Date'
    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
    const datePart = d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    return `${datePart}, ${time}`
  } catch (e) {
    return 'Invalid Date'
  }
}
</script>