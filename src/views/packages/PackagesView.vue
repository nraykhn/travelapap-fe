<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { usePackageStore } from '@/stores/package/package.store'
import { DataTable } from 'simple-datatables'
import { useRouter } from 'vue-router'

const packageStore = usePackageStore()
const table = ref<HTMLTableElement | null>(null)
const router = useRouter()

onMounted(async () => {
  await packageStore.fetchPackages()

  if (table.value) {
    new DataTable(table.value, {
      searchable: true,
      perPageSelect: [5, 10, 15],
      labels: {
        placeholder: "Cari paket...",
        perPage: "{select} paket per halaman",
        noRows: "Tidak ada data paket.",
        info: "Menampilkan {start} - {end} dari {rows} paket",
      },
    })
  }
})

const goToCreate = () => {
  router.push('/packages/create')
}

const goToDetail = (id: string) => {
  router.push(`/packages/${id}`)
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
</script>

<template>
  <main class="pt-32 pb-20 px-6 bg-blue-50 min-h-screen">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-4xl font-bold text-blue-900">Daftar Packages</h1>
      <button
        @click="goToCreate"
        class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg hover:scale-105 transition"
      >
        + Create New Package
      </button>
    </div>

    <div class="bg-white shadow-lg rounded-xl p-6 overflow-x-auto">
      <table ref="table" class="table-auto w-full">
        <thead class="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
          <tr>
            <th class="py-3 px-4 text-left">Nama Paket</th>
            <th class="py-3 px-4 text-center">Periode</th>
            <th class="py-3 px-4 text-center">Kuota</th>
            <th class="py-3 px-4 text-center">Harga</th>
            <th class="py-3 px-4 text-center">Status</th>
            <th class="py-3 px-4 text-center">User</th>
            <th class="py-3 px-4 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="pkg in packageStore.packages"
            :key="pkg.id"
            class="border-b hover:bg-blue-50 transition"
          >
            <td class="py-2 px-4">{{ pkg.packageName }}</td>
            <td class="py-2 px-4 text-center">
              {{ formatDate(pkg.startDate) }} - {{ formatDate(pkg.endDate) }}
            </td>
            <td class="py-2 px-4 text-center">{{ pkg.quota }}</td>
            <td class="py-2 px-4 text-center">Rp {{ pkg.price.toLocaleString('id-ID') }}</td>
            <td class="py-2 px-4 text-center">
              <span
                class="px-2 py-1 rounded-full text-sm font-medium"
                :class="pkg.status === 'Processed'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700'"
              >
                {{ pkg.status }}
              </span>
            </td>
            <td class="py-2 px-4 text-center">{{ pkg.userId }}</td>
            <td class="py-2 px-4 text-center">
              <button
                @click="goToDetail(pkg.id)"
                class="text-sm bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 transition"
              >
                View
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>
