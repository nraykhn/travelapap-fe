<!-- <template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <div class="mb-4">
      <button @click="goBack" class="flex items-center text-gray-700 hover:text-indigo-600 font-medium">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 mr-2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back
      </button>
    </div>
    
    <div v-if="loading" class="text-center mt-10">
      <p>Loading plan details...</p>
    </div>
    
    <div v-else-if="!selectedPlan && error" class="text-center text-red-500 mt-10 max-w-lg mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 class="text-xl font-bold mb-4">Gagal Memuat Data</h2>
      <p>{{ error }}</p>
    </div>

    <div v-else-if="selectedPlan">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">View Plan</h1>
      
      <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto mb-10">
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
          <h2 class="text-white font-semibold text-lg">Plan Information</h2>
        </div>
        
        <div class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-6">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-500">Plan Name:</label>
                <p class="text-lg text-gray-800 font-semibold">{{ selectedPlan.planName }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">Plan Status:</label>
                <span class="inline-block px-3 py-1 text-sm font-medium rounded-full" :class="planStatusClass">
                  {{ selectedPlan.planStatus }}
                </span>
                <p v-if="selectedPlan.planStatus === 'Fulfilled'" class="text-xs text-gray-500 mt-1">All requirements met</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">Start Date:</label>
                <p class="text-gray-800">{{ formatDateTime(selectedPlan.startDate) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">Start Location:</label>
                <p class="text-gray-800">{{ selectedPlan.startLocation }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">Package:</label>
                <a @click="goToViewPackage" class="text-indigo-600 hover:underline cursor-pointer">
                  {{ selectedPlan.packageName }}
                </a>
              </div>
            </div>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-500">Activity Type:</label>
                <p class="text-gray-800">{{ selectedPlan.activityType }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">Total Price:</label>
                <p class="text-lg text-gray-800 font-semibold">Rp {{ (selectedPlan.totalPrice || 0).toLocaleString('id-ID') }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">End Date:</label>
                <p class="text-gray-800">{{ formatDateTime(selectedPlan.endDate) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">End Location:</label>
                <p class="text-gray-800">{{ selectedPlan.endLocation }}</p>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap gap-3 pt-6 border-t">
            <VButton color="primary" @click="goToViewPackage">View Package</VButton>
            <VButton color="secondary" @click="goToEditPlan">
              Edit Plan
            </VButton>
            <VButton 
              color="danger" 
              @click="handleDeletePlan"
              :disabled="selectedPlan.packageStatus.toLowerCase().trim() !== 'pending'"
              >
              Delete Plan
            </VButton>
          </div>
        </div>
      </section>

      <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto">
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
          <h2 class="text-white font-semibold text-lg">Ordered Activities</h2>
        </div>
        
        <div class="p-6 overflow-x-auto">
          <div v-if="!selectedPlan.activities || selectedPlan.activities.length === 0" class="text-gray-500 text-center py-4">
            No activities found for this plan.
          </div>
          <table v-else class="w-full text-sm border-collapse min-w-[800px]">
            <thead class="bg-gray-100">
              <tr>
                <th class="p-3 text-left">Activity Name</th>
                <th class="p-3 text-left">Activity ID</th>
                <th class="p-3 text-left">Start Date</th>
                <th class="p-3 text-left">End Date</th>
                <th class="p-3 text-right">Price</th>
                <th class="p-3 text-right">Quota</th>
                <th class="p-3 text-right">Ordered Quota</th>
                <th class="p-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr 
                v-for="activity in selectedPlan.activities" 
                :key="activity.activityId" 
                class="border-t hover:bg-gray-50 transition"
              >
                <td class="p-3">{{ activity.activityName }}</td>
                <td class="p-3">{{ activity.activityId }}</td>
                <td class="p-3">{{ formatDateTime(activity.startDate) }}</td>
                <td class="p-3">{{ formatDateTime(activity.endDate) }}</td>
                <td class="p-3 text-right">Rp {{ activity.price.toLocaleString('id-ID') }}</td>
                <td class="p-3 text-right">{{ activity.quota }}</td>
                <td class="p-3 text-right">{{ activity.orderedQuota }}</td>
                <td class="p-3 text-right font-medium">Rp {{ activity.total.toLocaleString('id-ID') }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </main>
  <VConfirmationModal
    :visible="isDeleteModalVisible"
    title="Delete Plan"
    message="Apakah Anda yakin ingin menghapus plan ini? Tindakan ini juga akan menghapus semua ordered activities terkait."
    confirmText="Delete Plan"
    confirmColor="danger"
    @confirm="confirmDeletePlan"
    @cancel="cancelDeletePlan"
  />
</template>

<script setup lang="ts">
import { onMounted, computed, type Ref, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { usePlanStore } from '@/stores/plan/plan.store'
import VButton from '@/components/common/VButton.vue' 
import { toast } from 'vue-sonner'
import type { PlanDetail } from '@/interfaces/tour.interface'
import VConfirmationModal from '@/components/common/VConfirmationModal.vue' 

const route = useRoute()
const router = useRouter()
const planStore = usePlanStore()
const { selectedPlan, loading, error } = storeToRefs(planStore) as {
  selectedPlan: Ref<PlanDetail | null>
  loading: Ref<boolean>
  error: Ref<string | null>
}
const planId = route.params.id as string

const isDeleteModalVisible = ref(false)

onMounted(() => {
  if (planId) {
    planStore.fetchPlanById(planId)
  }
})

const planStatusClass = computed(() => {
  if (selectedPlan.value?.planStatus.toLowerCase() === 'fulfilled') {
    return 'bg-green-100 text-green-700'
  }
  return 'bg-orange-100 text-orange-600' 
})

// Navigasi
const goBack = () => {
  if (selectedPlan.value) {
     router.push(`/package/${selectedPlan.value.packageId}`)
  } else {
     router.go(-1) 
  }
}

const goToViewPackage = () => {
  if (selectedPlan.value) {
    router.push(`/package/${selectedPlan.value.packageId}`)
  }
}

const goToEditPlan = () => {
  router.push(`/plan/${planId}/edit`)
}

const handleDeletePlan = () => {
  if (selectedPlan.value?.packageStatus.toLowerCase() !== 'pending') {
    toast.error("Plan cannot be deleted because the package status is not 'Pending'.");
    return;
  }
  isDeleteModalVisible.value = true
}
const confirmDeletePlan = async () => {
  isDeleteModalVisible.value = false
  if (!selectedPlan.value) return;

  const packageIdToReturn = selectedPlan.value.packageId;
  try {
    await planStore.deletePlan(planId);
    toast.success("Plan deleted. Returning to package detail.");
    router.push(`/package/${packageIdToReturn}`);
  } catch (error: any) {
    console.error('Failed to delete plan:', error.message);
  }
}

const cancelDeletePlan = () => {
  isDeleteModalVisible.value = false
}

const formatDateTime = (date: string | Date | null | undefined): string => {
  if (!date) return 'N/A'
   try {
    const d = new Date(date)
    if(isNaN(d.getTime())) return 'Invalid Date'
    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
    const datePart = d.toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    return `${time}, ${datePart}`
  } catch(e) {
    return 'Invalid Date'
  }
}
</script> -->

<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <div class="mb-4">
      <button @click="goBack" class="flex items-center text-gray-700 hover:text-indigo-600 font-medium">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 mr-2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back
      </button>
    </div>
    
    <div v-if="loading" class="text-center mt-10">
      <p class="text-gray-500">Loading plan details...</p>
    </div>
    
    <div v-else-if="!selectedPlan && error" class="text-center text-red-500 mt-10 max-w-lg mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 class="text-xl font-bold mb-4">Gagal Memuat Data</h2>
      <p>{{ error }}</p>
      <VButton color="primary" @click="goBack" class="mt-4">Go Back</VButton>
    </div>

    <div v-else-if="selectedPlan">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">View Plan</h1>
      
      <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto mb-10">
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
          <h2 class="text-white font-semibold text-lg">Plan Information</h2>
        </div>
        
        <div class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-6">
             <div class="space-y-4">
                <div><label class="block text-sm text-gray-500">Plan Name:</label><p class="text-lg text-gray-800 font-semibold">{{ selectedPlan.planName }}</p></div>
                <div>
                  <label class="block text-sm text-gray-500">Plan Status:</label>
                  <span class="inline-block px-3 py-1 text-sm font-medium rounded-full" :class="planStatusClass">
                    {{ selectedPlan.planStatus }}
                  </span>
                </div>
                <div><label class="block text-sm text-gray-500">Start Date:</label><p class="text-gray-800">{{ formatDateTime(selectedPlan.startDate) }}</p></div>
                <div><label class="block text-sm text-gray-500">Start Location:</label><p class="text-gray-800">{{ selectedPlan.startLocation }}</p></div>
                <div>
                  <label class="block text-sm text-gray-500">Package:</label>
                  <a @click="goToViewPackage" class="text-indigo-600 hover:underline cursor-pointer font-medium">
                    {{ selectedPlan.packageName }}
                  </a>
                  <span class="text-xs text-gray-400 ml-2">({{ selectedPlan.packageStatus }})</span>
                </div>
             </div>
             
             <div class="space-y-4">
                <div><label class="block text-sm text-gray-500">Activity Type:</label><p class="text-gray-800">{{ selectedPlan.activityType }}</p></div>
                <div><label class="block text-sm text-gray-500">Total Price:</label><p class="text-lg text-gray-800 font-semibold">Rp {{ (selectedPlan.totalPrice || 0).toLocaleString('id-ID') }}</p></div>
                <div><label class="block text-sm text-gray-500">End Date:</label><p class="text-gray-800">{{ formatDateTime(selectedPlan.endDate) }}</p></div>
                <div><label class="block text-sm text-gray-500">End Location:</label><p class="text-gray-800">{{ selectedPlan.endLocation }}</p></div>
             </div>
          </div>

          <div class="flex flex-wrap gap-3 pt-6 border-t">
            <VButton color="primary" @click="goToViewPackage">View Package</VButton>
            
            <VButton 
                v-if="canModifyPlan" 
                color="secondary" 
                @click="goToEditPlan"
            >
              Edit Plan
            </VButton>
            
            <VButton 
              v-if="canModifyPlan" 
              color="danger" 
              @click="handleDeletePlan"
            >
              Delete Plan
            </VButton>
          </div>
        </div>
      </section>

      <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto">
         <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
           <h2 class="text-white font-semibold text-lg">Ordered Activities</h2>
         </div>
         <div class="p-6 overflow-x-auto">
            <div v-if="!selectedPlan.activities || selectedPlan.activities.length === 0" class="text-gray-500 text-center py-4">
              No activities found for this plan.
            </div>
            <table v-else class="w-full text-sm border-collapse min-w-[800px]">
               <thead class="bg-gray-100">
                 <tr>
                   <th class="p-3 text-left">Activity Name</th>
                   <th class="p-3 text-left">ID</th>
                   <th class="p-3 text-left">Start Date</th>
                   <th class="p-3 text-left">End Date</th>
                   <th class="p-3 text-right">Price</th>
                   <!-- <th class="p-3 text-right">Qty</th> -->
                   <th class="p-3 text-right">Quota</th>
                   <th class="p-3 text-right">Ordered</th>
                   <th class="p-3 text-right">Total</th>
                 </tr>
               </thead>
               <tbody>
                 <tr v-for="act in selectedPlan.activities" :key="act.orderedQuantityId" class="border-t hover:bg-gray-50 transition">
                    <td class="p-3 font-medium text-gray-800">{{ act.activityName }}</td>
                    <td class="p-3 text-gray-500 text-xs">{{ act.activityId }}</td>
                    <td class="p-3">{{ formatDateTime(act.startDate) }}</td>
                    <td class="p-3">{{ formatDateTime(act.endDate) }}</td>
                    <td class="p-3 text-right">Rp {{ act.price.toLocaleString('id-ID') }}</td>
                    <td class="p-3 text-right">{{ act.quota }}</td>
                    <td class="p-3 text-right">{{ act.orderedQuota }}</td>
                    <td class="p-3 text-right font-semibold">Rp {{ act.total.toLocaleString('id-ID') }}</td>
                 </tr>
               </tbody>
            </table>
         </div>
      </section>
    </div>
 </main>

 <VConfirmationModal
    :visible="isDeleteModalVisible"
    title="Confirm Plan Deletion"
    message="Are you sure you want to delete this plan? All related OrderedActivities will also be deleted."
    confirmText="Delete"
    confirmColor="danger"
    @confirm="confirmDeletePlan"
    @cancel="cancelDeletePlan"
  />
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { usePlanStore } from '@/stores/plan/plan.store'
import { useAuthStore } from '@/stores/auth.store' // Import Auth Store
import VButton from '@/components/common/VButton.vue' 
import { toast } from 'vue-sonner'
import VConfirmationModal from '@/components/common/VConfirmationModal.vue' 

const route = useRoute()
const router = useRouter()
const planStore = usePlanStore()
const authStore = useAuthStore() // Init Store

const { selectedPlan, loading, error } = storeToRefs(planStore)
const planId = route.params.id as string
const isDeleteModalVisible = ref(false)

onMounted(() => {
  if (planId) planStore.fetchPlanById(planId)
})

// --- RBAC & LOGIC TOMBOL ---

// Backlog Requirement:
// "Edit Plan / Delete Plan (hanya jika package status = Pending dan plan status = pending)"
// Note: Di BE status default plan baru adalah "Unfulfilled". Kita anggap Unfulfilled == Pending dalam konteks ini.
const canModifyPlan = computed(() => {
  if (!selectedPlan.value) return false;

  const isPackagePending = selectedPlan.value.packageStatus.toLowerCase() === 'pending';
  // const isPlanPending = selectedPlan.value.planStatus.toLowerCase() === 'unfulfilled';

  // Cek apakah user punya hak akses (Admin/Vendor/Owner)
  // Logic "Owner" sudah divalidasi oleh BE saat fetch (akan error 403/404 jika bukan owner)
  // Jadi di sini kita cukup cek status-nya saja untuk UX.
  
  return isPackagePending;
})

const planStatusClass = computed(() => {
  const status = selectedPlan.value?.planStatus.toLowerCase();
  if (status === 'fulfilled') return 'bg-green-100 text-green-700';
  if (status === 'unfulfilled') return 'bg-yellow-100 text-yellow-700';
  return 'bg-gray-100 text-gray-600';
})

// --- NAVIGATION & ACTIONS ---

const goBack = () => {
  if (selectedPlan.value) {
     router.push(`/package/${selectedPlan.value.packageId}`)
  } else {
     router.go(-1) 
  }
}

const goToViewPackage = () => {
  if (selectedPlan.value) {
    router.push(`/package/${selectedPlan.value.packageId}`)
  }
}

const goToEditPlan = () => {
  router.push(`/plan/${planId}/edit`)
}

const handleDeletePlan = () => {
  isDeleteModalVisible.value = true
}

const confirmDeletePlan = async () => {
  isDeleteModalVisible.value = false
  if (!selectedPlan.value) return;

  const packageIdToReturn = selectedPlan.value.packageId;
  try {
    await planStore.deletePlan(planId);
    // Redirect ke Detail Package setelah delete (Sesuai Backlog)
    router.push(`/package/${packageIdToReturn}`); 
  } catch (error: any) {
    console.error('Failed to delete plan:', error.message);
  }
}

const cancelDeletePlan = () => {
  isDeleteModalVisible.value = false
}

// --- FORMATTER ---
const formatDateTime = (date: string | Date | null | undefined): string => {
  if (!date) return '-'
   try {
    const d = new Date(date)
    if(isNaN(d.getTime())) return 'Invalid Date'
    
    // Format: 10 Nov 2024, 14:30
    return d.toLocaleString('en-GB', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric',
        hour: '2-digit', 
        minute: '2-digit' 
    })
  } catch(e) {
    return 'Invalid Date'
  }
}
</script>