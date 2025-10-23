import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { Package } from '@/interfaces/package.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const baseUrl = import.meta.env.VITE_API_URL + '/package'

export const usePackageStore = defineStore('package', {
  state: () => ({
    packages: [] as Package[],
    loading: false,
    error: null as string | null,
  }),
  actions: {
    async fetchPackages() {
      this.loading = true
      try {
        const response = await axios.get<CommonResponseInterface<Package[]>>(baseUrl)
        this.packages = response.data.data
        toast.success('Packages berhasil dimuat!')
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unknown error'
        toast.error(`Gagal memuat packages: ${this.error}`)
      } finally {
        this.loading = false
      }
    },
  },
})
