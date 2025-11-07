<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <div class="mb-4 max-w-5xl mx-auto">
      <button
        @click="goBack"
        class="flex items-center text-gray-700 hover:text-indigo-600 font-medium"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="2"
          stroke="currentColor"
          class="w-5 h-5 mr-2"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M15.75 19.5L8.25 12l7.5-7.5"
          />
        </svg>
        Back to Package Detail
      </button>
    </div>

    <div v-if="loading" class="text-center mt-10">
      <p>Loading plan details...</p>
    </div>

    <div v-else-if="!selectedPlan" class="text-center text-red-500 mt-10 max-w-lg mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 class="text-xl font-bold mb-4">Gagal Memuat Data</h2>
      <p>{{ accessError || 'Plan tidak ditemukan.' }}</p>
    </div>

    <div v-else>
      <h1 class="text-3xl font-bold text-gray-800 mb-6 max-w-5xl mx-auto">
        Edit Plan
      </h1>

      <section
        class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto mb-10"
      >
        <div
          class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3"
        >
          <h2 class="text-white font-semibold text-lg">Plan Information</h2>
        </div>

        <div class="p-6">
          <VAlert v-if="accessError" :message="accessError" :type="selectedPlan.activities.length > 0 ? 'info' : 'danger'" class="mb-5" />

          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
            <div class="space-y-5">
              <VInput
                label="Plan Name *"
                v-model="form.planName"
                placeholder="Misal: Penerbangan ke Bali"
                :disabled="!!accessError"
                :error="errors.planName"
              />
              <VInput
                label="Activity Type"
                :model-value="form.activityType"
                readonly
              />
              <VInput
                label="Plan Status"
                :model-value="form.planStatus"
                readonly
              />
               <VInput
                label="Total Price"
                :model-value="`Rp ${(form.totalPrice || 0).toLocaleString('id-ID')}`"
                readonly
              />
            </div>

            <div class="space-y-5">
              <VInput
                label="Start Date *"
                v-model="form.startDate"
                type="datetime-local"
                :disabled="!!accessError"
                :error="errors.startDate"
              />
              <VInput
                label="End Date *"
                v-model="form.endDate"
                type="datetime-local"
                :disabled="!!accessError"
                :error="errors.endDate"
              />
              <VSelect
                label="Start Location (Provinsi) *"
                v-model="form.startLocation"
                placeholder="Pilih Lokasi Awal"
                :options="locationOptions"
                :disabled="planStore.loadingWilayah || !!accessError"
                :error="errors.startLocation"
              />
              <VSelect
                label="End Location (Provinsi) *"
                v-model="form.endLocation"
                placeholder="Pilih Lokasi Akhir"
                :options="locationOptions"
                :disabled="planStore.loadingWilayah || !!accessError"
                :error="errors.endLocation"
              />
            </div>
          </div>

          <div class="flex flex-wrap justify-end gap-3 pt-6 border-t mt-6">
            <VButton
              color="success"
              @click="openAddModal" 
              :disabled="isAddActivityDisabled"
            >
              Add Activity
            </VButton>
            <VButton
              color="primary"
              @click="handleUpdate"
              :disabled="!!accessError || loading"
            >
              {{ loading ? 'Updating...' : 'Update Plan' }}
            </VButton>
          </div>
        </div>
      </section>

      <section
        class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto"
      >
        <div
          class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 flex justify-between items-center"
        >
          <h2 class="text-white font-semibold text-lg">Ordered Activities</h2>
           <VButton
              color="success"
              @click="openAddModal" 
              :disabled="isAddActivityDisabled"
            >
              Add Activity
            </VButton>
        </div>
        <div class="p-6 overflow-x-auto">
          <div
            v-if="!selectedPlan.activities || selectedPlan.activities.length === 0"
            class="text-gray-500 text-center py-4"
          >
            No activities added to this plan yet.
          </div>
          
          <table
            v-else
            class="w-full text-sm border-collapse min-w-[1000px]"
          >
            <thead class="bg-gray-100">
              <tr>
                <th class="p-3 text-left">Activity Name</th>
                <th class="p-3 text-right">Price</th>
                <th class="p-3 text-right">Capacity</th>
                <th class="p-3 text-right">Ordered Quantity</th>
                <th class="p-3 text-right">Total Price</th>
                <th class="p-3 text-left">Start Date</th>
                <th class="p-3 text-left">End Date</th>
                <th class="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="activity in (selectedPlan.activities || [])"
                :key="activity.orderedQuantityId" 
                class="border-t hover:bg-gray-50 transition"
              >
                <td class="p-3">{{ activity.activityName }}</td>
                <td class="p-3 text-right">
                  Rp {{ activity.price.toLocaleString('id-ID') }}
                </td>
                <td class="p-3 text-right">{{ activity.quota }}</td>
                <td class="p-3 text-right">{{ activity.orderedQuota }}</td>
                <td class="p-3 text-right font-medium">
                  Rp {{ activity.total.toLocaleString('id-ID') }}
                </td>
                <td class="p-3">{{ formatDateTime(activity.startDate) }}</td>
                <td class="p-3">{{ formatDateTime(activity.endDate) }}</td>
                <td class="p-3 text-center whitespace-nowrap">
                  <button 
                    @click="handleEditActivity(activity)" 
                    class="bg-orange-500 text-white px-3 py-1 rounded text-xs font-medium hover:bg-orange-600 transition-colors">
                    Edit
                  </button>
                  <button 
                    @click="handleRemoveActivity(activity.orderedQuantityId)" 
                    class="bg-red-600 text-white px-3 py-1 rounded text-xs font-medium hover:bg-red-700 transition-colors ml-2">
                    Remove
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
    
    <AddActivityModal
      v-if="selectedPlan"
      :visible="isAddModalVisible"
      :plan="selectedPlan"
      @cancel="isAddModalVisible = false"
      @success="handleActivityAdded"
    />

    <VConfirmationModal
      :visible="isRemoveModalVisible"
      title="Remove Activity"
      message="Are you sure you want to remove this activity from the plan? This action cannot be undone."
      confirmText="Remove"
      confirmColor="danger"
      @confirm="confirmRemove"
      @cancel="cancelRemove"
    />

    <EditActivityModal
      :visible="isEditModalVisible"
      :activityToEdit="selectedActivityForEdit"
      @cancel="isEditModalVisible = false"
      @success="handleActivityEdited"
    />

  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { usePlanStore } from '@/stores/plan/plan.store'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VAlert from '@/components/common/VAlert.vue'
import VConfirmationModal from '@/components/common/VConfirmationModal.vue' 
import { toast } from 'vue-sonner'
import type { PlanDetail, OrderedActivity } from '@/interfaces/tour.interface'
import AddActivityModal from '@/components/plan/AddActivityModal.vue'
import EditActivityModal from '@/components/plan/EditActivityModal.vue' // <-- IMPORT MODAL BARU

interface SelectOption {
  value: string
  text: string
}

const route = useRoute()
const router = useRouter()
const planStore = usePlanStore()

const { selectedPlan, loading } = storeToRefs(planStore) as {
  selectedPlan: Ref<PlanDetail | null>
  loading: Ref<boolean>
}

const planId = route.params.id as string
const accessError = ref<string | null>(null)

const isAddModalVisible = ref(false)
const isRemoveModalVisible = ref(false) 
const isEditModalVisible = ref(false) 

const itemToRemoveId = ref<string | null>(null)
const selectedActivityForEdit = ref<OrderedActivity | null>(null)

const form = reactive({
  planName: '',
  activityType: '',
  planStatus: '',
  totalPrice: 0,
  startDate: '',
  endDate: '',
  startLocation: '',
  endLocation: ''
})

const errors = reactive({
  planName: '',
  startDate: '',
  endDate: '',
  startLocation: '',
  endLocation: ''
})

const locationOptions = ref<SelectOption[]>([])

onMounted(async () => {
  if (planId) {
    await planStore.fetchPlanById(planId)
  } else {
    toast.error('Invalid Plan ID provided.')
  }
  planStore.fetchProvinces()
})

watch(
  selectedPlan,
  (newPlan) => {
    if (newPlan) {
      checkEditability(newPlan)
      form.planName = newPlan.planName
      form.activityType = newPlan.activityType
      form.planStatus = newPlan.planStatus
      form.totalPrice = newPlan.totalPrice
      form.startDate = formatDateTimeForInput(newPlan.startDate)
      form.endDate = formatDateTimeForInput(newPlan.endDate)
      form.startLocation = newPlan.startLocation
      form.endLocation = newPlan.endLocation
    } else {
       if (!loading.value) {
         accessError.value = `Plan with ID ${planId} not found.`
       }
    }
  }
)

watch(
  () => planStore.provinces,
  (newProvinces) => {
    if (newProvinces && newProvinces.length > 0) {
      locationOptions.value = newProvinces.map((p) => ({
        value: p.name,
        text: `${p.name} (Provinsi)`
      }))
    }
  },
  { immediate: true }
)

const isAddActivityDisabled = computed(() => {
  if (!selectedPlan.value) return true 
  return selectedPlan.value.packageStatus.toLowerCase() !== 'pending'
})

const checkEditability = (plan: PlanDetail) => {
  const pkgStatus = plan.packageStatus || 'Pending'
  const hasActivities = plan.activities && plan.activities.length > 0

  if (pkgStatus.toLowerCase() !== 'pending') {
    accessError.value =
      "Tidak Dapat Mengedit: Hanya plan dari package berstatus 'Pending' yang dapat diubah."
    return
  }
  if (hasActivities) {
    accessError.value =
      'Info: Plan tidak dapat diubah (Plan Name, Date, Location) karena telah memiliki Ordered Activities. Hapus semua activity terlebih dahulu untuk mengedit.'
    return
  }
  accessError.value = null
}

const validateForm = (): boolean => {
  let isValid = true
  errors.planName = ''
  errors.startDate = ''
  errors.endDate = ''
  errors.startLocation = ''
  errors.endLocation = ''

  if (!form.planName.trim()) {
    errors.planName = 'Plan Name wajib diisi.'
    isValid = false
  }
  if (!form.startDate) {
    errors.startDate = 'Start Date wajib diisi.'
    isValid = false
  }
  if (!form.endDate) {
    errors.endDate = 'End Date wajib diisi.'
    isValid = false
  }
  if (form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)) {
    errors.endDate = 'End Date tidak boleh lebih awal dari Start Date.'
    isValid = false
  }
  if (!form.startLocation) {
    errors.startLocation = 'Start Location wajib diisi.'
    isValid = false
  }
  if (!form.endLocation) {
    errors.endLocation = 'End Location wajib diisi.'
    isValid = false
  }
  if (
    selectedPlan.value?.activityType === 'Accommodation' &&
    form.startLocation !== form.endLocation
  ) {
    errors.startLocation = 'Start dan End Location harus sama untuk Akomodasi.'
    errors.endLocation = 'Start dan End Location harus sama untuk Akomodasi.'
    isValid = false
  }
  return isValid
}

const handleUpdate = async () => {
  if (!validateForm() || !selectedPlan.value) {
    toast.error('Silakan periksa kembali form Anda.')
    return
  }
  const payload = {
    planName: form.planName,
    startDate: form.startDate,
    endDate: form.endDate,
    startLocation: form.startLocation,
    endLocation: form.endLocation
  }
  try {
    await planStore.updatePlan(planId, payload)
    // toast.success('Plan berhasil diupdate!')
    await planStore.fetchPlanById(planId); 
  } catch (error: any) {
    console.error('Gagal update plan:', error)
    toast.error(`Gagal update plan: ${error.message || 'Silakan coba lagi.'}`)
  }
}

const goBack = () => {
  if (selectedPlan.value) {
    router.push(`/package/${selectedPlan.value.packageId}`)
  } else {
    router.push('/package') 
  }
}

const openAddModal = () => {
  if (selectedPlan.value?.packageStatus.toLowerCase() !== 'pending') {
     toast.error("Tidak dapat menambah activity, package sudah tidak 'Pending'.")
     return;
  }
  isAddModalVisible.value = true
}
const handleActivityAdded = () => {
  isAddModalVisible.value = false
}

const handleRemoveActivity = (orderedQuantityId: string) => {
  if (selectedPlan.value?.packageStatus.toLowerCase() !== 'pending') {
     toast.error("Tidak dapat menghapus, package sudah tidak 'Pending'.")
     return;
  }
  itemToRemoveId.value = orderedQuantityId
  isRemoveModalVisible.value = true
}
const confirmRemove = async () => {
  if (!itemToRemoveId.value) return
  try {
    await planStore.removeActivityFromPlan(itemToRemoveId.value)
    toast.success('Activity berhasil dihapus.')
    await planStore.fetchPlanById(planId) // Menambahkan ini 
  } catch (error: any) {
    toast.error(`Gagal menghapus activity: ${error.message}`)
  } finally {
    isRemoveModalVisible.value = false
    itemToRemoveId.value = null
  }
}
const cancelRemove = () => {
  isRemoveModalVisible.value = false
  itemToRemoveId.value = null
}

const handleEditActivity = (activity: OrderedActivity) => {
  if (selectedPlan.value?.packageStatus.toLowerCase() !== 'pending') {
     toast.error("Tidak dapat mengedit, package sudah tidak 'Pending'.")
     return;
  }
  selectedActivityForEdit.value = activity
  isEditModalVisible.value = true
}
const handleActivityEdited = async () => {
  isEditModalVisible.value = false
  selectedActivityForEdit.value = null
  // toast.success('Activity berhasil diupdate!') 
  try {
    await planStore.fetchPlanById(planId)
  } catch (error: any) {
      toast.error(`Gagal refresh data plan: ${error.message}`)
    }
}

const formatDateTimeForInput = (dateStr: string | Date | null | undefined): string => {
  if (!dateStr) return ''
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) { throw new Error('Invalid date string') }
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  } catch (error) {
    console.warn('Error formatting date for input:', dateStr, error)
    return ''
  }
}
const formatDateTime = (dateStr: string | Date | null | undefined): string => {
  if (!dateStr) return 'N/A'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) { throw new Error('Invalid date') }
    const time = d.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
    const datePart = d.toLocaleString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
    return `${time}, ${datePart}`
  } catch (e) {
    console.warn('Invalid date string for formatting:', dateStr)
    return 'Invalid Date'
  }
}
</script>