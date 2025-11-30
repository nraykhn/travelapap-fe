<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <h1 class="text-3xl font-bold text-gray-800 mb-6 max-w-5xl mx-auto">
      Potensial Revenue Statistics
    </h1>

    <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto mb-10">
      <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
        <h2 class="text-white font-semibold text-lg">Filter Data</h2>
      </div>
      <div class="p-6 flex flex-wrap items-end gap-4">
        
        <VSelect
          label="Bulan"
          v-model="filter.month"
          placeholder="Pilih Bulan (Opsional)"
          :options="monthOptions"
          class="w-full sm:w-48"
        />

        <VSelect
          label="Tahun"
          v-model="filter.year"
          placeholder="Pilih Tahun"
          :options="yearOptions"
          class="w-full sm:w-40"
        />

        <div class="flex gap-2">
          <VButton color="primary" @click="handleFilter" :disabled="isLoading">
            {{ isLoading ? 'Loading...' : 'Filter Data' }}
          </VButton>
          <VButton color="secondary" @click="resetFilter" :disabled="isLoading">
            Reset (All Time)
          </VButton>
        </div>
      </div>
    </section>

    <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto">
      <div class="p-6">
        <div v-if="isLoading" class="text-center text-gray-500 py-20 flex flex-col items-center justify-center">
          <svg class="animate-spin h-8 w-8 text-indigo-600 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p>Memuat data grafik...</p>
        </div>

        <div v-else-if="error" class="text-center text-red-500 py-20 bg-red-50 rounded-lg">
          <p class="font-semibold">Terjadi Kesalahan</p>
          <p>{{ error }}</p>
        </div>

        <div v-else-if="statisticsData.length === 0" class="text-center text-gray-500 py-20 bg-gray-50 rounded-lg">
          <p class="text-lg">Tidak ada data revenue.</p>
          <p class="text-sm">Coba ubah filter periode waktu Anda.</p>
        </div>
        
        <div v-else class="relative h-96 w-full">
          <BarChart 
            :title="chartTitle"
            :chart-raw-data="statisticsData"
          />
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useStatisticsStore } from '@/stores/statistic.store'
import { toast } from 'vue-sonner'

// Components
import VButton from '@/components/common/VButton.vue'
import VSelect from '@/components/common/VSelect.vue'
import BarChart from '@/components/charts/BarChart.vue'

// --- State & Store ---
const statsStore = useStatisticsStore()
const { loading: isLoading, error, statisticsData } = storeToRefs(statsStore)

const filter = ref({
  month: "" as number | "", 
  year: "" as number | "",  
})

interface FetchParams {
  month?: number
  year?: number
}

// --- Computed ---
const monthOptions = [
  { value: 1, text: 'Januari' },
  { value: 2, text: 'Februari' },
  { value: 3, text: 'Maret' },
  { value: 4, text: 'April' },
  { value: 5, text: 'Mei' },
  { value: 6, text: 'Juni' },
  { value: 7, text: 'Juli' },
  { value: 8, text: 'Agustus' },
  { value: 9, text: 'September' },
  { value: 10, text: 'Oktober' },
  { value: 11, text: 'November' },
  { value: 12, text: 'Desember' },
]

// Judul Chart Dinamis berdasarkan Filter
const chartTitle = computed(() => {
  // Case 1: Monthly Breakdown (Specific Month & Year)
  if (filter.value.month && filter.value.year) {
    const selectedMonthVal = Number(filter.value.month);
    const foundMonth = monthOptions.find(m => m.value === selectedMonthVal);
    const monthName = foundMonth ? foundMonth.text : 'Unknown Month';
    return `Revenue Breakdown - ${monthName} ${filter.value.year}`
  }
  // Case 2: Yearly Trend (Year Only)
  if (filter.value.year && !filter.value.month) {
     return `Yearly Revenue Trend - Tahun ${filter.value.year}`
  }
  // Case 3: All Time
  return 'Total Revenue by Activity (All Time)'
})
const currentYear = new Date().getFullYear()
const yearOptions = computed(() => {
  const currentYear = new Date().getFullYear()
  const years = []
  // Generate 5 tahun terakhir + tahun ini
  for (let i = 0; i < 5; i++) {
    const year = currentYear - i
    years.push({ value: year, text: year.toString() })
  }
  return years
})

// --- Actions ---

const handleFilter = () => {
  // Validasi: Tidak boleh pilih Bulan tanpa Tahun
  if (filter.value.month && !filter.value.year) {
    toast.error("Silakan pilih tahun untuk melihat data bulanan.")
    return
  }

  const params: FetchParams = {
    year: Number(filter.value.year)
  }

  if (filter.value.year) {
    params.year = Number(filter.value.year)
  }
  if (filter.value.month) {
    params.month = Number(filter.value.month)
  }

  // Jika params kosong, dia akan memanggil default (All Time)
  statsStore.fetchStatistics(Object.keys(params).length > 0 ? params : undefined)
}

const resetFilter = () => {
  // 1. Ambil tahun saat ini
  const currentYear = new Date().getFullYear();

  // 2. Update State Filter (agar dropdown berubah jadi tahun ini)
  filter.value.month = ""; // Kosongkan bulan
  filter.value.year = currentYear; // Isi tahun otomatis

  // 3. Panggil API dengan tahun saat ini
  statsStore.fetchStatistics({ year: currentYear });
}

// Initial Fetch
onMounted(() => {
  const currentYear = new Date().getFullYear();
  filter.value.year = currentYear;
  statsStore.fetchStatistics({ year: currentYear });
  // resetFilter()
})
</script>