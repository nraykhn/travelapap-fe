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
          placeholder="Pilih Tahun (Opsional)"
          :options="yearOptions"
          class="w-full sm:w-40"
        />

        <VButton color="primary" @click="handleFilter" :disabled="isLoading">
          {{ isLoading ? 'Loading...' : 'Filter Data' }}
        </VButton>
        <VButton color="secondary" @click="resetFilter" :disabled="isLoading">
          Reset (All Time)
        </VButton>
      </div>
    </section>

    <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-5xl mx-auto">
      <div class="p-6">
        <div v-if="isLoading" class="text-center text-gray-500 py-20">
          Loading chart data...
        </div>
        <div v-else-if="error" class="text-center text-red-500 py-20">
          Gagal memuat data: {{ error }}
        </div>
        <div v-else-if="statisticsData.length === 0" class="text-center text-gray-500 py-20">
          Tidak ada data revenue untuk periode yang dipilih.
        </div>
        
        <div v-else class="relative h-96">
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
import VButton from '@/components/common/VButton.vue'
import VSelect from '@/components/common/VSelect.vue'
import BarChart from '@/components/charts/BarChart.vue' 
import { toast } from 'vue-sonner'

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

const chartTitle = computed(() => {
  if (filter.value.month && filter.value.year) {
    const monthName = monthOptions.find(m => m.value === filter.value.month)?.text
    return `Potensial Revenue - ${monthName} ${filter.value.year}`
  }
  if (filter.value.year && !filter.value.month) {
     return `Potensial Revenue - Tahun ${filter.value.year}`
  }
  return 'Potensial Revenue (All Time)'
})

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

const yearOptions = computed(() => {
  const currentYear = new Date().getFullYear()
  const years = []
  for (let i = 0; i < 5; i++) {
    const year = currentYear - i
    years.push({ value: year, text: year.toString() })
  }
  for (const testYear of [2025, 2024, 2023, 2022]) {
     if (!years.some(y => y.value === testYear)) {
       years.push({ value: testYear, text: testYear.toString() });
     }
  }
  years.sort((a, b) => b.value - a.value);
  return years
})

const handleFilter = () => {
  if (filter.value.month && !filter.value.year) {
    toast.error("Silakan pilih tahun untuk memfilter berdasarkan bulan.");
    return;
  }

  const params: FetchParams = {}

  if (filter.value.year) {
    params.year = filter.value.year
  }
  if (filter.value.month) {
    params.month = filter.value.month
  }

  statsStore.fetchStatistics(Object.keys(params).length > 0 ? params : undefined)
}

const resetFilter = () => {
  filter.value.month = "" 
  filter.value.year = ""  
  statsStore.fetchStatistics()
}

onMounted(() => {
  resetFilter()
})
</script>