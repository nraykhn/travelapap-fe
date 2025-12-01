// import { defineStore } from 'pinia'
// import axios from 'axios'
// import { toast } from 'vue-sonner'
// import type { Package } from '@/interfaces/tour.interface'
// import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

// const baseUrl = import.meta.env.VITE_API_URL + '/package'

// export const usePackageStore = defineStore('package', {
//   state: () => ({
//     packages: [] as Package[],
//     selectedPackage: null as Package | null,
//     loading: false,
//     error: null as string | null,
//   }),

//   actions: {
//     // --- HELPER: Ambil Token Header ---
//     getAuthHeader() {
//       const token = localStorage.getItem('token');
//       return {
//         headers: {
//           Authorization: token ? `Bearer ${token}` : ''
//         }
//       };
//     },

//     async fetchPackages() {
//       this.loading = true
//       try {
//         // FIX: Masukkan config (header) sebagai parameter kedua
//         const response = await axios.get<CommonResponseInterface<Package[]>>(baseUrl, this.getAuthHeader())
//         this.packages = response.data.data
//       } catch (error: any) {
//         const msg = error.response?.data?.message || error.message || 'Unknown error'
//         this.error = msg
        
//         if (error.response?.status === 401) {
//            toast.error("Sesi tidak valid.")
//         } else {
//            toast.error(`Gagal memuat packages: ${msg}`)
//         }
//       } finally {
//         this.loading = false
//       }
//     },

//     async fetchPackageById(id: string) {
//       this.loading = true
//       try {
//         // FIX: Masukkan config sebagai parameter kedua
//         const response = await axios.get<CommonResponseInterface<Package>>(`${baseUrl}/${id}`, this.getAuthHeader())
//         this.selectedPackage = response.data.data
//       } catch (error) {
//         this.error = error instanceof Error ? error.message : 'Unknown error'
//       } finally {
//         this.loading = false
//       }
//     },

//     async createPackage(payload: any) {
//       this.loading = true
//       try {
//         // FIX: Masukkan config sebagai parameter KETIGA (url, data, config)
//         const response = await axios.post(`${baseUrl}/create`, payload, this.getAuthHeader())
//         toast.success('Package berhasil dibuat!')
//         return response.data
//       } catch (error: any) {
//         this.error = error instanceof Error ? error.message : 'Unknown error'
//         toast.error(`Gagal membuat package: ${this.error}`)
//         throw error;
//       } finally {
//         this.loading = false
//       }
//     },

//     async deletePackage(id: string) {
//       this.loading = true
//       this.error = null
//       try {
//         // FIX: Masukkan config sebagai parameter kedua
//         await axios.delete(`${baseUrl}/${id}/delete`, this.getAuthHeader())
        
//         toast.success('Package berhasil dihapus!')
//         this.packages = this.packages.filter(pkg => pkg.id !== id)

//       } catch (error: any) {
//         const errorMessage = error.response?.data?.message || error.message || 'Unknown error'
//         this.error = `Gagal menghapus package: ${errorMessage}`
//         toast.error(this.error)
//         throw new Error(errorMessage)
//       } finally {
//         this.loading = false
//       }
//     },

//     async updatePackage(id: string, payload: any) {
//       this.loading = true
//       this.error = null
//       try {
//         // FIX: Masukkan config sebagai parameter KETIGA
//         const response = await axios.put(`${baseUrl}/${id}/edit`, payload, this.getAuthHeader())
//         const updatedPackage = response.data.data
        
//         if (this.selectedPackage && this.selectedPackage.id === id) {
//           this.selectedPackage = { ...this.selectedPackage, ...updatedPackage }
//         }

//         const index = this.packages.findIndex(pkg => pkg.id === id)
//         if (index !== -1) {
//           this.packages[index] = { ...this.packages[index], ...updatedPackage }
//         }

//         toast.success('Package berhasil diupdate!')
//         return updatedPackage
//       } catch (error: any) {
//         const errorMessage = error.response?.data?.message || error.message || 'Unknown error'
//         this.error = `Gagal mengupdate package: ${errorMessage}`
//         toast.error(this.error)
//       } finally {
//         this.loading = false
//       }
//     },

//     async processPackage(id: string) {
//       this.loading = true
//       this.error = null
//       try {
//         // FIX: Masukkan body kosong {} sebagai parameter kedua, config sebagai ketiga
//         const response = await axios.put(`${baseUrl}/${id}/process`, {}, this.getAuthHeader())
//         const processedPackage = response.data.data 

//         if (this.selectedPackage && this.selectedPackage.id === id) {
//           this.selectedPackage.status = processedPackage.status
//           this.selectedPackage.price = processedPackage.price 
//         }
        
//         const index = this.packages.findIndex((pkg) => pkg.id === id)
//         if (index !== -1) {
//           const pkgToUpdate = this.packages[index];
//           if (pkgToUpdate) {
//             pkgToUpdate.status = processedPackage.status;
//             pkgToUpdate.price = processedPackage.price;
//           }
//         }

//         toast.success('Package berhasil diproses!')
//         return processedPackage
//       } catch (error: any) {
//         const errorMessage = error.response?.data?.message || error.message || 'Unknown error'
//         this.error = `Gagal memproses package: ${errorMessage}`
//         toast.error(this.error)
//         throw new Error(errorMessage)
//       } finally {
//         this.loading = false
//       }
//     },

//     clearSelectedPackage() {
//       this.selectedPackage = null
//       this.error = null
//     },
//   },
// })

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
    // --- HELPER: Ambil Token Header ---
    // Fungsi ini memastikan kita selalu mengambil token terbaru dari localStorage
    getAuthHeader() {
      const token = localStorage.getItem('token');
      return {
        headers: {
          Authorization: token ? `Bearer ${token}` : ''
        }
      };
    },

    async fetchPackages() {
      this.loading = true
      this.error = null
      try {
        // Param ke-2 adalah config (header)
        const response = await axios.get<CommonResponseInterface<Package[]>>(baseUrl, this.getAuthHeader())
        this.packages = response.data.data
      } catch (error: any) {
        const msg = error.response?.data?.message || error.message || 'Unknown error'
        this.error = msg
        
        if (error.response?.status === 401) {
           toast.error("Sesi tidak valid.")
        } else {
           toast.error(`Gagal memuat packages: ${msg}`)
        }
      } finally {
        this.loading = false
      }
    },

    async fetchPackageById(id: string) {
      this.loading = true
      this.error = null
      try {
        // Param ke-2 adalah config (header)
        const response = await axios.get<CommonResponseInterface<Package>>(`${baseUrl}/${id}`, this.getAuthHeader())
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
        // Param ke-3 adalah config (header) untuk POST
        const response = await axios.post(`${baseUrl}/create`, payload, this.getAuthHeader())
        toast.success('Package berhasil dibuat!')
        return response.data
      } catch (error: any) {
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
        // Param ke-2 adalah config (header) untuk DELETE
        await axios.delete(`${baseUrl}/${id}/delete`, this.getAuthHeader())
        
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
        // Param ke-3 adalah config (header) untuk PUT
        const response = await axios.put(`${baseUrl}/${id}/edit`, payload, this.getAuthHeader())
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
      if (this.loading) return;
      this.loading = true
      this.error = null
      try {
        // Param ke-2 body kosong {}, Param ke-3 config (header)
        const response = await axios.put(`${baseUrl}/${id}/process`, {}, this.getAuthHeader())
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