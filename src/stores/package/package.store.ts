import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { Package } from '@/interfaces/tour.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const baseUrl = import.meta.env.VITE_API_URL + '/package'

export const usePackageStore = defineStore('package', {
  state: () => ({
    packages: [] as Package[],
    selectedPackage: null as Package | null,
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchPackages() {
      this.loading = true
      try {
        const response = await axios.get<CommonResponseInterface<Package[]>>(baseUrl)
        this.packages = response.data.data
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unknown error'
        toast.error(`Gagal memuat packages: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    async fetchPackageById(id: string) {
      this.loading = true
      try {
        const response = await axios.get<Package>(`${baseUrl}/${id}`)
        this.selectedPackage = response.data
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unknown error'
      } finally {
        this.loading = false
      }
    },

    async createPackage(payload: any) {
      this.loading = true
      try {
        const response = await axios.post(`${baseUrl}/create`, payload)
        // const newPackage = response.data.data
        // this.packages.push(newPackage)
        toast.success('Package berhasil dibuat!')
        return response.data
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unknown error'
        toast.error(`Gagal membuat package: ${this.error}`)
        throw error;
      } finally {
        this.loading = false
      }
    },


    clearSelectedPackage() {
      this.selectedPackage = null
      this.error = null
    },
  },
})
