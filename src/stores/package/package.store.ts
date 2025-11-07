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
        const response = await axios.get<CommonResponseInterface<Package>>(`${baseUrl}/${id}`)
        this.selectedPackage = response.data.data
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

    async deletePackage(id: string) {
      this.loading = true
      this.error = null
      try {
        await axios.delete(`${baseUrl}/${id}/delete`)
        
        toast.success('Package berhasil dihapus!')
        
        this.packages = this.packages.filter(pkg => pkg.id !== id)

      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error'
        this.error = `Gagal menghapus package: ${errorMessage}`
        toast.error(this.error)
        throw new Error(errorMessage)
      } finally {
        this.loading = false
      }
    },

    async updatePackage(id: string, payload: any) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.put(`${baseUrl}/${id}/edit`, payload)
        const updatedPackage = response.data.data
        
        if (this.selectedPackage && this.selectedPackage.id === id) {
          this.selectedPackage = { ...this.selectedPackage, ...updatedPackage }
        }

        const index = this.packages.findIndex(pkg => pkg.id === id)
        if (index !== -1) {
          this.packages[index] = { ...this.packages[index], ...updatedPackage }
        }

        toast.success('Package berhasil diupdate!')
        return updatedPackage
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error'
        this.error = `Gagal mengupdate package: ${errorMessage}`
        toast.error(this.error)
      } finally {
        this.loading = false
      }
    },

    async processPackage(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.put(`${baseUrl}/${id}/process`)
        const processedPackage = response.data.data 

        if (this.selectedPackage && this.selectedPackage.id === id) {
          this.selectedPackage.status = processedPackage.status
          this.selectedPackage.price = processedPackage.price 
        }
        
        const index = this.packages.findIndex((pkg) => pkg.id === id)
        if (index !== -1) {
          const pkgToUpdate = this.packages[index];
          if (pkgToUpdate) {
            pkgToUpdate.status = processedPackage.status;
            pkgToUpdate.price = processedPackage.price;
          }
        }

        toast.success('Package berhasil diproses!')
        return processedPackage
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error'
        this.error = `Gagal memproses package: ${errorMessage}`
        toast.error(this.error)
        throw new Error(errorMessage)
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
