<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-16 pb-16">
    <div v-if="packageStore.loading" class="text-gray-500 text-center mt-10">Loading...</div>
    
    <div v-else-if="packageStore.error" class="text-red-500 text-center mt-10">
      X {{ packageStore.error }}
    </div>

    <div v-else-if="selectedPackage" class="space-y-10">
      <h1 class="text-3xl font-bold text-gray-800">
        {{ selectedPackage.packageName }}
      </h1>

      <section class="bg-white rounded-2xl shadow-md overflow-hidden">
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
          <h2 class="text-white font-semibold text-lg">Package Information</h2>
        </div>
        <div class="p-6 grid grid-cols-2 gap-y-2 text-gray-700 text-sm">
          <p><strong>Package Name:</strong> {{ selectedPackage.packageName }}</p>
          <p><strong>User ID:</strong> {{ selectedPackage.userId }}</p>
          <p><strong>End Date:</strong> {{ formatDate(selectedPackage.endDate) }}</p>
          <p><strong>Start Date:</strong> {{ formatDate(selectedPackage.startDate) }}</p>
          <p>
            <strong>Total Price:</strong> Rp {{ selectedPackage.price.toLocaleString('id-ID') }}
          </p>
          <p><strong>Quota:</strong> {{ selectedPackage.quota }}</p>
          <p class="col-span-2">
            <strong>Status:</strong>
            <span
              class="ml-1 inline-block px-3 py-1 text-xs font-medium rounded-full"
              :class="
                selectedPackage.status === 'Pending'
                  ? 'bg-orange-100 text-orange-600'
                  : 'bg-green-100 text-green-600'
              "
            >
              {{ selectedPackage.status }}
            </span>
          </p>
        </div>

        <div v-if="selectedPackage.status === 'Pending'" class="px-6 pb-6 flex justify-end gap-3">
          <VButton 
            v-if="canEditOrDelete" 
            color="primary" 
            @click="editPackage"
          > 
            Edit Package
          </VButton>
          
          <VButton 
            v-if="canEditOrDelete" 
            color="danger" 
            @click="showDeleteModal"
          >
            Delete Package
          </VButton>

          <VButton
            v-if="canProcess"
            color="success"
            @click="showProcessModal"
            :class="{ 'opacity-50 cursor-not-allowed': !allPlansFulfilled }"
            :title="allPlansFulfilled ? 'Process this package' : 'All plans must be in \'Fulfilled\' status to process'"
          >
            Process Package
          </VButton>
        </div>
      </section>

      <section class="bg-white rounded-2xl shadow-md overflow-hidden">
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
          <h2 class="text-white font-semibold text-lg">Plans for Package</h2>
        </div>
        <div class="p-6 overflow-x-auto">
          
          <div v-if="activePlans.length === 0" class="text-gray-500 text-center py-4">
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
                <th class="p-3 text-left">Start Location</th>
                <th class="p-3 text-left">End Location</th>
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
                <td class="p-3">{{ plan.startLocation }}</td>
                <td class="p-3">{{ plan.endLocation }}</td>
                <td class="p-3">
                  <span
                    class="inline-block px-3 py-1 text-xs font-medium rounded-full capitalize"
                    :class="
                      plan.status === 'Fulfilled'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-orange-100 text-orange-600'
                    "
                  >
                    {{ plan.status }}
                  </span>
                </td>
                <td class="p-3 text-center whitespace-nowrap">
                  <VButton color="secondary" size="sm" @click="goToPlanDetail(plan.id)" class="mr-2">View</VButton>
                  
                  <VButton 
                    v-if="canEditOrDelete" 
                    color="danger" 
                    size="sm"
                    @click="handleDeletePlanFromList(plan.id, plan.name)"
                  >
                    Delete
                  </VButton>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </main>

  <VConfirmationModal
    :visible="isDeleteModalVisible"
    title="Hapus Package"
    :message="`Apakah Anda yakin ingin menghapus package '${selectedPackage?.packageName}'? Tindakan ini juga akan menghapus semua plan dan ordered activites terkait.`"
    @confirm="handleConfirmDelete"
    @cancel="isDeleteModalVisible = false"
    confirmText="Delete Package"
    confirmColor="danger"
  />

  <VConfirmationModal
    :visible="isProcessModalVisible"
    title="Process Package"
    message="Apakah Anda yakin ingin memproses package ini? Status akan diubah menjadi 'Waiting for Payment' dan kapasitas activity akan dipesan. Tindakan ini tidak dapat dibatalkan."
    confirmColor="success"
    confirmText="Process"
    @confirm="handleConfirmProcess"
    @cancel="isProcessModalVisible = false"
  />

  <VConfirmationModal
    :visible="isDeletePlanModalVisible"
    title="Hapus Plan"
    :message="`Apakah Anda yakin ingin menghapus plan '${planToDeleteName}'?`"
    @confirm="confirmDeletePlan"
    @cancel="cancelDeletePlan"
    confirmText="Delete Plan"
    confirmColor="danger"
  />
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue' 
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { usePackageStore } from '@/stores/package/package.store'
import { usePlanStore } from '@/stores/plan/plan.store' // 1. Import Plan Store
import { useAuthStore } from '@/stores/auth.store'
import VButton from '@/components/common/VButton.vue'
import VConfirmationModal from '@/components/common/VConfirmationModal.vue'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const packageStore = usePackageStore()
const planStore = usePlanStore() // 2. Init Plan Store
const authStore = useAuthStore()
const { selectedPackage } = storeToRefs(packageStore)

const packageId = route.params.id as string

// State Modals
const isDeleteModalVisible = ref(false) // Untuk Package
const isProcessModalVisible = ref(false) 
const isDeletePlanModalVisible = ref(false) // Untuk Plan (Baru)

// State Data Plan yang akan dihapus
const planToDeleteId = ref<string | null>(null)
const planToDeleteName = ref<string>('')

onMounted(async () => {
  await packageStore.fetchPackageById(packageId)
})

// --- RBAC & COMPUTED ---

const currentUser = computed(() => authStore.user)

const isOwner = computed(() => {
  return selectedPackage.value && currentUser.value && selectedPackage.value.userId === currentUser.value.id
})

const isPending = computed(() => selectedPackage.value?.status === 'Pending')

const isAdminOrVendor = computed(() => {
  const role = currentUser.value?.roleName
  return role === 'Superadmin' || role === 'Tour Package Vendor'
})

// Logic Edit/Delete Package & Plan
const canEditOrDelete = computed(() => {
  if (!isPending.value) return false
  if (isAdminOrVendor.value) return true
  return isOwner.value 
})

// Logic Process
const canProcess = computed(() => {
  if (!isPending.value) return false
  return currentUser.value?.roleName === 'Customer' 
})

const activePlans = computed(() => {
  if (!selectedPackage.value || !selectedPackage.value.plans) {
    return []
  }
  return selectedPackage.value.plans.filter(
    plan => plan.status.toLowerCase() !== 'deleted'
  )
})

const allPlansFulfilled = computed(() => {
  if (activePlans.value.length === 0) return false 
  return activePlans.value.every((plan) => plan.status === 'Fulfilled')
})

// --- FORMATTERS ---

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

const formatDateTime = (date: string) => {
  const d = new Date(date)
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
  const datePart = d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  return `${time}, ${datePart}`
}

// --- ACTIONS: NAVIGATION ---

const editPackage = () => {
  router.push(`/package/${packageId}/edit`)
}

const goToPlanDetail = (planId: string) => {
  router.push(`/plan/${planId}`) 
}

// --- ACTIONS: PACKAGE DELETE ---

const showDeleteModal = () => {
  isDeleteModalVisible.value = true
}

const handleConfirmDelete = async () => {
  isDeleteModalVisible.value = false
  try {
    await packageStore.deletePackage(packageId)
    router.push('/package')
  } catch (error) {
    console.error('Gagal menghapus package:', error)
  }
}

// --- ACTIONS: PLAN DELETE (BARU) ---

const handleDeletePlanFromList = (planId: string, planName: string) => {
  planToDeleteId.value = planId
  planToDeleteName.value = planName
  isDeletePlanModalVisible.value = true
}

const confirmDeletePlan = async () => {
  if (!planToDeleteId.value) return

  isDeletePlanModalVisible.value = false
  try {
    // 1. Panggil API Delete Plan
    await planStore.deletePlan(planToDeleteId.value)
    
    // 2. REFRESH data Package agar plan yang dihapus hilang dari tabel
    await packageStore.fetchPackageById(packageId)
    
    // toast success sudah di handle di store
  } catch (error) {
    console.error('Failed to delete plan:', error)
  } finally {
    planToDeleteId.value = null
  }
}

const cancelDeletePlan = () => {
  isDeletePlanModalVisible.value = false
  planToDeleteId.value = null
}

// --- ACTIONS: PROCESS PACKAGE ---

const showProcessModal = () => {
   if (allPlansFulfilled.value) {
    isProcessModalVisible.value = true
  } else {
    toast.error('Gagal memproses package', {
      description: 'Semua plan harus berstatus "Fulfilled" terlebih dahulu.'
    })
  }
}

const handleConfirmProcess = async () => {
  isProcessModalVisible.value = false
  try {
    await packageStore.processPackage(packageId)
  } catch (error) {
    console.error('Gagal memproses package:', error)
  }
}
</script>