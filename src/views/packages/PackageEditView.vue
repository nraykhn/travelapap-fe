<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-16 pb-16">
    <div v-if="loading && !form.packageName" class="text-center mt-10">
      Loading package data...
    </div>
    
    <div v-else-if="accessError" class="text-center text-red-500 mt-10 max-w-lg mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 class="text-xl font-bold mb-4">Akses Ditolak</h2>
      <p>{{ accessError }}</p>
      <VButton color="primary" @click="goBackToPackage" class="mt-6">
        Kembali ke Halaman Package
      </VButton>
    </div>
    <div v-else-if="selectedPackage && !accessError">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">Edit Package</h1>
      
      <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-3xl mx-auto mb-10">
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
          <h2 class="text-white font-semibold text-lg">Package Information</h2>
        </div>
        
        <div class="p-6 space-y-5">
          <VInput
            label="Package Name *"
            v-model="form.packageName"
            placeholder="Masukkan nama package"
            :error="errors.packageName"
            :disabled="!isEditable" 
          />
          <div>
            <label class="block font-medium mb-1 text-gray-700">User ID *</label>
            <p class="w-full border rounded-lg p-2 text-gray-600 bg-gray-100 select-none">
              {{ form.userId }}
            </p>
          </div>
          <VInput
            label="Start Date *"
            v-model="form.startDate"
            type="datetime-local"
            :error="errors.startDate"
            :disabled="!isEditable" 
          />
          <VInput
            label="End Date *"
            v-model="form.endDate"
            type="datetime-local"
            :error="errors.endDate"
            :disabled="!isEditable" 
          />
          <VInput
            label="Quota *"
            v-model.number="form.quota"
            type="number"
            :min="1"
            :error="errors.quota"
            :disabled="!isEditable" 
          />
          <div class="flex justify-end gap-3 pt-6">
            <VButton 
              color="primary" 
              @click="handleUpdate" 
              :disabled="loading || !isEditable" 
            >
              Update Package
            </VButton>
            <VButton color="danger" @click="goBack" :disabled="loading">
              Cancel
            </VButton>
          </div>
        </div>

      </section>

      <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto">
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 flex justify-between items-center">
          <h2 class="text-white font-semibold text-lg">Manage Plans</h2>
          <VButton 
            v-if="isEditable"
            color="success" 
            @click="goToCreatePlan"
          >
            Create New Plan
          </VButton>
        </div>
        
        <div class="p-6 overflow-x-auto">
          <div v-if="!activePlans || activePlans.length === 0" class="text-gray-500 text-center py-4">
            No active plans found for this package.
          </div>
          <table v-else class="w-full text-sm border-collapse">
              <thead class="bg-gray-100">
                <tr>
                  <th class="p-3 text-left">Plan Name</th>
                  <th class="p-3 text-left">Activity Type</th>
                  <th class="p-3 text-left">Price</th>
                  <th class="p-3 text-left">Start Date</th>
                  <th class="p-3 text-left">End Date</th>
                  <th class="p-3 text-left">Status</th>
                  <th class="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="plan in activePlans" 
                  :key="plan.id" 
                  class="border-t hover:bg-gray-50 transition"
                >
                  <td class="p-3">{{ plan.name }}</td>
                  <td class="p-3">{{ plan.activityType }}</td>
                  <td class="p-3">Rp {{ plan.price.toLocaleString('id-ID') }}</td>
                  <td class="p-3">{{ formatDateTime(plan.startDate) }}</td>
                  <td class="p-3">{{ formatDateTime(plan.endDate) }}</td>
                  <td class="p-3">
                    <span class="inline-block px-3 py-1 text-xs font-medium rounded-full capitalize"
                      :class="plan.status === 'Fulfilled' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600'">
                      {{ plan.status }}
                    </span>
                  </td>
                  <td class="p-3 text-center">
                    <VButton color="secondary" @click="goToPlanDetail(plan.id)">View</VButton>
                  </td>
                </tr>
              </tbody>
          </table>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { onMounted, computed, reactive, ref } from 'vue' 
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { usePackageStore } from '@/stores/package/package.store'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue' 
import { toast } from 'vue-sonner'
import type { Plan } from '@/interfaces/tour.interface'

const route = useRoute()
const router = useRouter()
const packageStore = usePackageStore()
const { selectedPackage, loading, error } = storeToRefs(packageStore)

const packageId = route.params.id as string

const form = reactive({
  packageName: '',
  userId: '',
  quota: 1,
  startDate: '',
  endDate: '',
})

const errors = reactive({
  packageName: '',
  userId: '',
  quota: '',
  startDate: '',
  endDate: '',
})

const accessError = ref<string | null>(null)

const isEditable = computed(() => {
  return selectedPackage.value && selectedPackage.value.status.toLowerCase() === 'pending'
})

const formatDateTimeForInput = (dateString: string | undefined | null) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (dateString.includes('Z') || dateString.includes('+') || dateString.includes('-')) {
      const localDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
      return localDate.toISOString().slice(0, 16);
  }
  return dateString.slice(0, 16)
}

onMounted(async () => {
    packageStore.error = null
    await packageStore.fetchPackageById(packageId)
    
    if (selectedPackage.value) {
        if (selectedPackage.value.status.toLowerCase() !== 'pending') {
            accessError.value = "Hanya package dengan status 'Pending' yang dapat di-edit."
        }

        form.packageName = selectedPackage.value.packageName
        form.userId = selectedPackage.value.userId
        form.quota = selectedPackage.value.quota
        form.startDate = formatDateTimeForInput(selectedPackage.value.startDate)
        form.endDate = formatDateTimeForInput(selectedPackage.value.endDate)
    } else {
        accessError.value = `Package dengan ID ${packageId} tidak ditemukan.`
    }
})

const activePlans = computed(() => {
  return selectedPackage.value?.plans.filter(plan => plan.status.toLowerCase() !== 'deleted') || []
})

const validateForm = () => {
  let isValid = true
  errors.packageName = ''
  errors.startDate = ''
  errors.endDate = ''
  errors.quota = ''

  if (!form.packageName.trim()) {
    errors.packageName = 'Package name wajib diisi!'
    isValid = false
  }
  if (!form.startDate) {
    errors.startDate = 'Start date wajib diisi!'
    isValid = false
  }
  if (!form.endDate) {
    errors.endDate = 'End date wajib diisi!'
    isValid = false
  }
  if (form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)) {
    errors.endDate = 'End date tidak boleh lebih awal dari start date!'
    isValid = false
  }
  if (form.quota < 1) {
    errors.quota = 'Quota minimal 1!'
    isValid = false
  }
  return isValid
}

const handleUpdate = async () => {
  if (!validateForm()) {
    return
  }
  
  if (!isEditable.value) {
    toast.error("Hanya package dengan status 'Pending' yang dapat di-edit.");
    return; 
  }
  
  const payload = {
    packageName: form.packageName.trim(),
    quota: Number(form.quota),
    startDate: form.startDate,
    endDate: form.endDate,
  }

  try {
    await packageStore.updatePackage(packageId, payload)
  } catch (error) {
    console.error('Failed to update package:', error)
  }
}

const goBack = () => {
  packageStore.error = null
  router.push(`/package/${packageId}`) 
}

const goToCreatePlan = () => {
  router.push(`/package/${packageId}/plan/create`)
}

const goToPlanDetail = (planId: string) => {
  router.push(`/plan/${planId}`) 
}

const formatDateTime = (date: string) => {
  if (!date) return 'N/A'
  const d = new Date(date)
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
  const datePart = d.toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  return `${time}, ${datePart}`
}

const goBackToPackage = () => {
  router.push(`/package`)
}
</script>

