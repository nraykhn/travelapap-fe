<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <div v-if="packageLoading" class="text-center mt-10">Memuat data package...</div>
    
    <div v-else-if="accessError" class="text-center text-red-500 mt-10 max-w-lg mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 class="text-xl font-bold mb-4">Akses Ditolak</h2>
      <p>{{ accessError }}</p>
      <VButton color="primary" @click="goBackToPackage" class="mt-6">
        Kembali ke Halaman Package
      </VButton>
    </div>

    <div v-else-if="selectedPackage">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">Create New Plan</h1>
      <h2 class="text-xl font-semibold text-gray-600 mb-6">
        for Package: {{ selectedPackage.packageName }}
      </h2>

      <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-3xl mx-auto">
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
          <h2 class="text-white font-semibold text-lg">Plan Information</h2>
        </div>

        <div class="p-6 space-y-5">
          <VInput 
            label="Plan Name *" 
            v-model="form.name" 
            placeholder="Misal: Penerbangan ke Bali" 
          />

          <VSelect
            label="Activity Type *"
            v-model="form.activityType"
            placeholder="Pilih tipe aktivitas"
            :options="activityTypeOptions"
          />

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <VInput
              label="Start Date *"
              v-model="form.startDate"
              type="datetime-local"
              :min="packageMinDate"
              :max="packageMaxDate"
            />
            <VInput
              label="End Date *"
              v-model="form.endDate"
              type="datetime-local"
              :min="form.startDate || packageMinDate"
              :max="packageMaxDate"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <VSelect
              label="Start Location (Provinsi) *"
              v-model="form.startLocation"
              placeholder="Pilih Lokasi Awal"
              :options="locationOptions"
              :disabled="planStore.loadingWilayah"
            />
            <VSelect
              label="End Location (Provinsi) *"
              v-model="form.endLocation"
              placeholder="Pilih Lokasi Akhir"
              :options="locationOptions"
              :disabled="planStore.loadingWilayah"
            />
          </div>
          
          <p v-if="validationError" class="text-red-600 text-sm">{{ validationError }}</p>

          <div class="flex justify-end gap-3 pt-6">
            <VButton color="primary" @click="handleSubmit" :disabled="isSubmitting">
              {{ isSubmitting ? 'Creating...' : 'Create Plan' }}
            </VButton>
            <VButton color="danger" @click="cancel" :disabled="isSubmitting">
              Cancel
            </VButton>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { reactive, onMounted, ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePackageStore } from '@/stores/package/package.store'
import { usePlanStore } from '@/stores/plan/plan.store'
import { storeToRefs } from 'pinia'
import { toast } from 'vue-sonner'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'

interface SelectOption {
  value: string;
  text: string;
}

const router = useRouter()
const route = useRoute()
const packageId = route.params.id as string

const packageStore = usePackageStore()
const planStore = usePlanStore()

const { selectedPackage, loading: packageLoading } = storeToRefs(packageStore)
const { provinces } = storeToRefs(planStore)

const form = reactive({
  name: '',
  activityType: '',
  startDate: '',
  endDate: '',
  startLocation: '',
  endLocation: ''
})

const validationError = ref<string | null>(null)
const isSubmitting = ref(false) 
const accessError = ref<string | null>(null) 

const locationOptions = ref<SelectOption[]>([])

const activityTypeOptions = [
  { value: 'Flight', text: 'Flight' },
  { value: 'Accommodation', text: 'Accommodation' },
  { value: 'Vehicle Rental', text: 'Vehicle Rental' }
]

const packageMinDate = computed(() => selectedPackage.value?.startDate.slice(0, 16) || '')
const packageMaxDate = computed(() => selectedPackage.value?.endDate.slice(0, 16) || '')

onMounted(async () => {
  if (!selectedPackage.value || selectedPackage.value.id !== packageId) {
    await packageStore.fetchPackageById(packageId)
  }

  if (!selectedPackage.value) {
    accessError.value = `Package dengan ID ${packageId} tidak ditemukan.`
  } else if (selectedPackage.value.status.toLowerCase() !== 'pending') {
    accessError.value = `Hanya package dengan status 'Pending' yang dapat ditambahkan plan. Status package ini adalah '${selectedPackage.value.status}'.`
  } else {
    await planStore.fetchProvinces()
  }
})

watch(provinces, (newProvinces) => {
  if (newProvinces && newProvinces.length > 0) {
    const provinceOpts = newProvinces.map(p => ({
      value: p.name,
      text: `${p.name} (Provinsi)`
    }))
    locationOptions.value = provinceOpts
  }
}, { immediate: true })


const validateForm = (): boolean => {
  validationError.value = null
  
  if (
    !form.name || 
    !form.activityType || 
    !form.startDate || 
    !form.endDate || 
    !form.startLocation || 
    !form.endLocation
  ) {
    toast.error('Semua field yang ditandai * wajib diisi.')
    return false
  }

  const planStart = new Date(form.startDate)
  const planEnd = new Date(form.endDate)
  const pkgStart = new Date(selectedPackage.value!.startDate)
  const pkgEnd = new Date(selectedPackage.value!.endDate)

  if (planEnd < planStart) {
    toast.error('End date tidak boleh lebih awal dari start date.')
    return false
  }
  if (planStart < pkgStart) {
    toast.error('Plan start date tidak boleh lebih awal dari package start date.')
    return false
  }
  if (planEnd > pkgEnd) {
    toast.error('Plan end date tidak boleh lebih akhir dari package end date.')
  }
  
  if (form.activityType === 'Accommodation' && form.startLocation !== form.endLocation) {
    toast.error('Start location dan end location harus sama untuk Accommodation.')
    return false
  }
  return true
}

const handleSubmit = async () => {
  if (!validateForm() || isSubmitting.value) {
    return
  }
  isSubmitting.value = true
  
  try {
    const payload = {
      ...form,
    }
    
    await planStore.createPlan(packageId, payload)
    
    await packageStore.fetchPackageById(packageId) 
    toast.success('Plan berhasil dibuat!')
    router.push(`/package/${packageId}`) 
    
  } catch (error) {
    console.error(error)
    toast.error('Gagal membuat plan. Silakan coba lagi.')
    isSubmitting.value = false 
  }
}

const cancel = () => {
  router.push(`/package/${packageId}`)
}

const goBackToPackage = () => {
  router.push(`/package/${packageId}`)
}
</script>