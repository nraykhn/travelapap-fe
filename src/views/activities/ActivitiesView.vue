<!-- <template>
  <main class="pt-32 pb-20 px-6 bg-blue-50 min-h-screen">
    <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
      <h1 class="text-4xl font-bold text-blue-900">Daftar Activities</h1>
      <button
        @click="router.push('/activities/create')"
        class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg shadow-md hover:scale-105 transition"
      >
        + New Activity
      </button>
    </div>

    <div class="bg-white p-4 rounded-xl shadow-md mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <VInput v-model="filters.search" placeholder="Cari nama activity..." @input="debounceFetch" />
        <VSelect v-model="filters.activityType" :options="typeOptions" placeholder="Semua Tipe" @update:modelValue="fetchData" />
        <div class="flex gap-2 items-center">
            <input type="checkbox" v-model="filters.isDeleted" @change="fetchData" class="w-5 h-5" />
            <label>Show Deleted</label>
        </div>
    </div>

    <div class="bg-white shadow-lg rounded-xl p-6 overflow-x-auto">
      <div v-if="activityStore.loading" class="text-center py-4">Loading...</div>
      <table v-else class="table-auto w-full">
        <thead class="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
          <tr>
            <th class="py-3 px-4 text-left">Name</th>
            <th class="py-3 px-4 text-center">Type</th>
            <th class="py-3 px-4 text-center">Price</th>
            <th class="py-3 px-4 text-center">Date</th>
            <th class="py-3 px-4 text-center">Location</th>
            <th class="py-3 px-4 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="activity in activityStore.activities" :key="activity.id" class="border-b hover:bg-blue-50 transition">
            <td class="py-2 px-4">
                <div class="font-semibold">{{ activity.activityName }}</div>
                <div class="text-xs text-gray-500">{{ activity.id }}</div>
            </td>
            <td class="py-2 px-4 text-center">{{ activity.activityType }}</td>
            <td class="py-2 px-4 text-center">Rp {{ activity.price.toLocaleString('id-ID') }}</td>
            <td class="py-2 px-4 text-center text-sm">
                {{ formatDate(activity.startDate) }}
            </td>
            <td class="py-2 px-4 text-center text-sm">{{ activity.startLocation }} - {{ activity.endLocation }}</td>
            <td class="py-2 px-4 text-center">
              <button @click="router.push(`/activities/${activity.id}`)" class="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 mr-1">View</button>
            </td>
          </tr>
          <tr v-if="activityStore.activities.length === 0">
            <td colspan="6" class="text-center py-4 text-gray-500">Tidak ada data.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import { useActivityStore } from '@/stores/activity.store'
import { useRouter } from 'vue-router'
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'

const activityStore = useActivityStore()
const router = useRouter()

const filters = reactive({
    search: '',
    activityType: '',
    isDeleted: false
})

const typeOptions = [
    { value: '', text: 'All Types' },
    { value: 'Flight', text: 'Flight' },
    { value: 'Accommodation', text: 'Accommodation' },
    { value: 'Vehicle Rental', text: 'Vehicle Rental' }
]

let timeout: any = null
const debounceFetch = () => {
    clearTimeout(timeout)
    timeout = setTimeout(() => {
        fetchData()
    }, 500)
}

const fetchData = () => {
    activityStore.fetchActivities({
        search: filters.search,
        activityType: filters.activityType,
        isDeleted: filters.isDeleted ? true : undefined // Send param only if true, default BE handles false
    })
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(() => {
    fetchData()
})
</script> -->

<template>
  <main class="pt-32 pb-20 px-6 bg-blue-50 min-h-screen">
    <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
      <h1 class="text-4xl font-bold text-blue-900">Daftar Activities</h1>
      <button
        @click="router.push('/activities/create')"
        class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg shadow-md hover:scale-105 transition"
      >
        + New Activity
      </button>
    </div>

    <div class="bg-white p-6 rounded-xl shadow-md mb-6">
        <div class="flex justify-between items-center mb-4">
            <h2 class="font-semibold text-gray-700">Filter Data</h2>
            <button @click="resetFilters" class="text-sm text-blue-600 hover:underline">Reset Filters</button>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <VInput 
                v-model="filters.search" 
                placeholder="Cari nama activity..." 
                @input="debounceFetch" 
            />
            
            <VSelect 
                v-model="filters.activityType" 
                :options="typeOptions" 
                placeholder="Semua Tipe Activity" 
                @update:modelValue="fetchData" 
            />

            <VSelect 
                v-model="filters.startLocation" 
                :options="locationOptions" 
                placeholder="Lokasi Awal" 
                @update:modelValue="fetchData" 
            />

            <VSelect 
                v-model="filters.endLocation" 
                :options="locationOptions" 
                placeholder="Lokasi Tujuan" 
                @update:modelValue="fetchData" 
            />

            <div class="md:col-span-1">
                <label class="text-xs text-gray-500 ml-1 block mb-1">Mulai Dari Tanggal</label>
                <VInput 
                    v-model="filters.startDate" 
                    type="datetime-local" 
                    @change="fetchData" 
                />
            </div>

            <div class="md:col-span-1">
                <label class="text-xs text-gray-500 ml-1 block mb-1">Sampai Tanggal</label>
                <VInput 
                    v-model="filters.endDate" 
                    type="datetime-local" 
                    @change="fetchData" 
                />
            </div>

            <div class="flex items-center h-full mt-6">
                <input 
                    id="chkDeleted"
                    type="checkbox" 
                    v-model="filters.isDeleted" 
                    @change="fetchData" 
                    class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300" 
                />
                <label for="chkDeleted" class="ml-2 text-gray-700">Show Deleted</label>
            </div>
        </div>
    </div>

    <div class="bg-white shadow-lg rounded-xl p-6 overflow-x-auto">
      <div v-if="activityStore.loading" class="text-center py-10 text-gray-500">
        Loading activities...
      </div>
      
      <table v-else class="table-auto w-full">
        <thead class="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
          <tr>
            <th class="py-3 px-4 text-left">Name</th>
            <th class="py-3 px-4 text-center">Type</th>
            <th class="py-3 px-4 text-center">Price</th>
            <th class="py-3 px-4 text-center">Date</th>
            <th class="py-3 px-4 text-center">Route</th>
            <th class="py-3 px-4 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="activity in activityStore.activities" 
            :key="activity.id" 
            class="border-b hover:bg-blue-50 transition"
            :class="{'bg-red-50': activity.isDeleted}" 
          >
            <td class="py-2 px-4">
                <div class="font-semibold" :class="{'text-gray-400 line-through': activity.isDeleted}">
                    {{ activity.activityName }}
                </div>
                <div class="text-xs text-gray-500">{{ activity.id }}</div>
                <div v-if="activity.isDeleted" class="text-xs text-red-500 font-bold">DELETED</div>
            </td>
            <td class="py-2 px-4 text-center">
                <span class="px-2 py-1 bg-gray-100 rounded text-xs">{{ activity.activityType }}</span>
            </td>
            <td class="py-2 px-4 text-center">Rp {{ activity.price.toLocaleString('id-ID') }}</td>
            <td class="py-2 px-4 text-center text-sm">
                <div>{{ formatDate(activity.startDate) }}</div>
                <div class="text-xs text-gray-400">to</div>
                <div>{{ formatDate(activity.endDate) }}</div>
            </td>
            <td class="py-2 px-4 text-center text-sm">
                <div class="flex flex-col items-center">
                    <span>{{ activity.startLocation }}</span>
                    <span class="text-gray-400">↓</span>
                    <span>{{ activity.endLocation }}</span>
                </div>
            </td>
            <td class="py-2 px-4 text-center">
              <VButton 
                @click="router.push(`/activities/${activity.id}`)" 
                class="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition"
              >
                Detail
              </VButton>
              <VButton color="primary" @click="router.push(`/activities/${activityId}/edit`)">Edit</VButton>
              <VButton color="danger" @click="confirmDelete(activity.id)">Delete</VButton>
            </td>
          </tr>
          <tr v-if="activityStore.activities.length === 0">
            <td colspan="6" class="text-center py-8 text-gray-500">
                Tidak ada data activity yang sesuai filter.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <VConfirmationModal 
        :visible="showDeleteModal"
        title="Delete Activity"
        message="Are you sure? This action cannot be undone if dependencies exist."
        @cancel="showDeleteModal = false"
        @confirm="handleDelete"
    />
  </main>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch, ref } from 'vue'
import { useActivityStore } from '@/stores/activity.store'
import { usePlanStore } from '@/stores/plan/plan.store' // Untuk ambil data provinsi
import { useRoute, useRouter } from 'vue-router'
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VButton from '@/components/common/VButton.vue'
import VConfirmationModal from '@/components/common/VConfirmationModal.vue'

const route = useRoute()
const activityStore = useActivityStore()
const planStore = usePlanStore()
const router = useRouter()
const store = useActivityStore()
const activityId = route.params.id as string
const showDeleteModal = ref(false)
const selectedIdToDelete = ref<string | null>(null)

const confirmDelete = (id: string) => {
    selectedIdToDelete.value = id
    showDeleteModal.value = true
}

// State filter
const filters = reactive({
    search: '',
    activityType: '',
    isDeleted: false,
    startLocation: '',
    endLocation: '',
    startDate: '',
    endDate: ''
})

// Opsi Dropdown
const typeOptions = [
    { value: '', text: 'All Types' },
    { value: 'Flight', text: 'Flight' },
    { value: 'Accommodation', text: 'Accommodation' },
    { value: 'Vehicle Rental', text: 'Vehicle Rental' }
]

const locationOptions = reactive([] as {value: string, text: string}[])

// Debounce Search
let timeout: any = null
const debounceFetch = () => {
    clearTimeout(timeout)
    timeout = setTimeout(() => {
        fetchData()
    }, 500)
}

const fetchData = () => {
    activityStore.fetchActivities({
        search: filters.search,
        activityType: filters.activityType,
        startLocation: filters.startLocation,
        endLocation: filters.endLocation,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        isDeleted: filters.isDeleted ? true : undefined 
    })
}

const resetFilters = () => {
    filters.search = ''
    filters.activityType = ''
    filters.isDeleted = false
    filters.startLocation = ''
    filters.endLocation = ''
    filters.startDate = ''
    filters.endDate = ''
    fetchData()
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-GB', { 
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
  })
}

onMounted(async () => {
    // Ambil data lokasi dari PlanStore untuk mengisi dropdown
    await planStore.fetchProvinces()
    // Reset options
    locationOptions.length = 0
    locationOptions.push({ value: '', text: 'Semua Lokasi' })
    
    planStore.provinces.forEach(p => {
        locationOptions.push({ value: p.name, text: p.name })
    })

    // store.fetchActivityById(activityId)
    fetchData()
})

const handleDelete = async () => {
    if (!selectedIdToDelete.value) return

    showDeleteModal.value = false
    await activityStore.deleteActivity(selectedIdToDelete.value)
    // Jika sukses (cek jika error store null), redirect
    selectedIdToDelete.value = null
}
</script>