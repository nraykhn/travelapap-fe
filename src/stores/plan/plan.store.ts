// import { defineStore } from 'pinia'
// import axios, { AxiosError } from 'axios'
// import { toast } from 'vue-sonner'
// import type { Activity, PlanDetail } from '@/interfaces/tour.interface'
// import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

// const packageBaseUrl = import.meta.env.VITE_API_URL + '/package'
// const planBaseUrl = import.meta.env.VITE_API_URL + '/plan'
// const orderedActivityBaseUrl = import.meta.env.VITE_API_URL + '/ordered-activities'
// const wilayahBaseUrl = '/api-wilayah/api' 

// interface WilayahProvince {
//   code: string
//   name: string
// }

// interface PlanState {
//   loading: boolean
//   loadingWilayah: boolean
//   error: string | null
//   provinces: WilayahProvince[]
//   selectedPlan: PlanDetail | null
//   availableActivities: Activity[]
// }

// export const usePlanStore = defineStore('plan', {
//   state: (): PlanState => ({
//     loading: false,
//     loadingWilayah: false,
//     error: null,
//     provinces: [],
//     selectedPlan: null,
//     availableActivities: []
//   }),

//   actions: {
//     async createPlan(packageId: string, payload: any) {
//       this.loading = true
//       this.error = null
//       try {
//         const response = await axios.post(
//           `${packageBaseUrl}/${packageId}/plan/create`,
//           payload
//         )
//         toast.success(response.data.message || 'Plan berhasil dibuat!')
//         return response.data
//       } catch (error: any) {
//         const errorMessage = error.response?.data?.message || 'Gagal membuat plan.'
//         this.error = errorMessage
//         toast.error(errorMessage)
//         throw new Error(errorMessage)
//       } finally {
//         this.loading = false
//       }
//     },

//     async fetchPlanById(planId: string) {
//       this.loading = true
//       this.error = null
//       try {
//         const response = await axios.get<CommonResponseInterface<PlanDetail>>(`${planBaseUrl}/${planId}`)
//         if (response.data && response.data.data) {
//           this.selectedPlan = response.data.data
//         } else {
//           throw new Error('Data plan tidak ditemukan.')
//         }
//       } catch (error: any) {
//         const errorMessage = error.response?.data?.message || 'Gagal memuat data plan.'
//         this.error = errorMessage
//         toast.error(errorMessage)
//         console.error('Error fetching plan:', error)
//       } finally {
//         this.loading = false
//       }
//     },

//     async updatePlan(planId: string, payload: any) {
//       this.loading = true
//       this.error = null
//       try {
//         const response = await axios.put(
//           `${planBaseUrl}/${planId}/edit`,
//           payload
//         )
//         const updatedPlanData = response.data.data;
//         if (this.selectedPlan && this.selectedPlan.id === planId) {
//           this.selectedPlan.planName = updatedPlanData.name;
//           this.selectedPlan.startDate = updatedPlanData.startDate;
//           this.selectedPlan.endDate = updatedPlanData.endDate;
//           this.selectedPlan.startLocation = updatedPlanData.startLocation;
//           this.selectedPlan.endLocation = updatedPlanData.endLocation;
//         }
//         toast.success(response.data.message || 'Plan berhasil diupdate!');
//         return response.data;
//       } catch (error: any) {
//         const errorMessage = error.response?.data?.message || 'Gagal mengupdate plan.';
//         this.error = errorMessage;
//         toast.error(errorMessage);
//         throw new Error(errorMessage);
//       } finally {
//         this.loading = false;
//       }
//     },

//     clearSelectedPlan() {
//       this.selectedPlan = null
//     },

//     async fetchAvailableActivities(planId: string) {
//       this.loading = true
//       this.error = null
//       try {
//         const response = await axios.get<CommonResponseInterface<Activity[]>>(
//           `${planBaseUrl}/${planId}/available-activities`
//         )
//         if (response.data && response.data.data) {
//           this.availableActivities = response.data.data
//           if (this.availableActivities.length === 0) {
//             toast.info('No available activities found matching the criteria.')
//           }
//         } else {
//           this.availableActivities = []
//         }
//       } catch (error: any) {
//         const errorMessage = error.response?.data?.message || 'Gagal memuat data activity.'
//         this.error = errorMessage
//         toast.error(errorMessage)
//         this.availableActivities = []
//       } finally {
//         this.loading = false
//       }
//     },

//     async addActivityToPlan(payload: { planId: string, activityId: string, orderedQuota: number }) {
//       this.loading = true
//       this.error = null
//       try {
//         const response = await axios.post<CommonResponseInterface<PlanDetail>>(
//           `${orderedActivityBaseUrl}/create`,
//           payload
//         )
//         if (response.data && response.data.data) {
//           this.selectedPlan = response.data.data
//           toast.success(response.data.message || 'Activity added successfully!')
//         } else {
//           throw new Error('Invalid response data after adding activity.')
//         }
//       } catch (error: any) {
//         const err = error as AxiosError<CommonResponseInterface<null>>
//         const errorMessage = err.response?.data?.message || 'Failed to add activity.'
//         this.error = errorMessage
//         toast.error(errorMessage)
//         throw new Error(errorMessage)
//       } finally {
//         this.loading = false
//       }
//     },

//     async removeActivityFromPlan(orderedQuantityId: string) {
//       this.loading = true
//       this.error = null
//       try {
//         const response = await axios.delete<CommonResponseInterface<PlanDetail>>(
//           `${orderedActivityBaseUrl}/${orderedQuantityId}/delete`
//         )
//         if (response.data && response.data.data) {
//           this.selectedPlan = response.data.data
//           toast.success(response.data.message || 'Activity removed successfully!')
//         } else {
//           throw new Error('Invalid response data after removing activity.')
//         }
//       } catch (error: any) {
//         const err = error as AxiosError<CommonResponseInterface<null>>
//         const errorMessage = err.response?.data?.message || 'Failed to remove activity.'
//         this.error = errorMessage
//         toast.error(errorMessage)
//         throw new Error(errorMessage)
//       } finally {
//         this.loading = false
//       }
//     },

//     async editActivityInPlan(orderedQuantityId: string, payload: { orderedQuota: number }) {
//       this.loading = true
//       this.error = null

//       try {
//         const response = await axios.put<CommonResponseInterface<PlanDetail>>(
//           `${orderedActivityBaseUrl}/${orderedQuantityId}/edit`,
//           payload
//         )

//         if (response.data && response.data.data) {
//           this.selectedPlan = response.data.data
//           toast.success(response.data.message || 'Activity updated successfully!')
//         } else {
//           throw new Error('Invalid response data after editing activity.')
//         }
//       } catch (error: any) {
//         const err = error as AxiosError<CommonResponseInterface<null>>
//         const errorMessage = err.response?.data?.message || 'Failed to edit activity.'
//         this.error = errorMessage
//         toast.error(errorMessage)
//         throw new Error(errorMessage)
//       } finally {
//         this.loading = false
//       }
//     },

//     clearAvailableActivities() {
//       this.availableActivities = []
//     },

//     async fetchProvinces() {
//       if (this.provinces.length > 0) return
//       this.loadingWilayah = true
//       try {
//         const response = await axios.get<{ data: WilayahProvince[] }>(
//           `${wilayahBaseUrl}/provinces.json?_=${new Date().getTime()}`
//         )
//         if (response.data && response.data.data) {
//           this.provinces = response.data.data
//         } else {
//           toast.error('Data provinsi kosong.')
//         }
//       } catch (error) {
//         toast.error('Gagal memuat data provinsi.')
//         console.error('Error fetching provinces:', error)
//       } finally {
//         this.loadingWilayah = false
//       }
//     },

//     async deletePlan(planId: string) {
//       this.loading = true;
//       this.error = null;

//       try {
//         const response = await axios.delete(
//           `${planBaseUrl}/${planId}/delete`
//         );
        
//         toast.success(response.data.message || 'Plan deleted successfully!');
//         this.selectedPlan = null;

//       } catch (error: any) {
//         const err = error as AxiosError<CommonResponseInterface<null>>;
//         const errorMessage = err.response?.data?.message || 'Failed to delete plan.';
//         this.error = errorMessage;
//         toast.error(errorMessage);
//         throw new Error(errorMessage); 
//       } finally {
//         this.loading = false;
//       }
//     },
//   }
// })

import { defineStore } from 'pinia'
import axios, { AxiosError } from 'axios'
import { toast } from 'vue-sonner'
import type { Activity, PlanDetail } from '@/interfaces/tour.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const packageBaseUrl = import.meta.env.VITE_API_URL + '/package'
const planBaseUrl = import.meta.env.VITE_API_URL + '/plan'
const orderedActivityBaseUrl = import.meta.env.VITE_API_URL + '/ordered-activities'
const wilayahBaseUrl = '/api-wilayah/api' 

interface WilayahProvince {
  code: string
  name: string
}

interface PlanState {
  loading: boolean
  loadingWilayah: boolean
  error: string | null
  provinces: WilayahProvince[]
  selectedPlan: PlanDetail | null
  availableActivities: Activity[]
}

export const usePlanStore = defineStore('plan', {
  state: (): PlanState => ({
    loading: false,
    loadingWilayah: false,
    error: null,
    provinces: [],
    selectedPlan: null,
    availableActivities: []
  }),

  actions: {
    // --- 1. HELPER AUTH HEADER ---
    getAuthHeader() {
      const token = localStorage.getItem('token');
      return {
        headers: {
          Authorization: token ? `Bearer ${token}` : ''
        }
      };
    },

    async createPlan(packageId: string, payload: any) {
      this.loading = true
      this.error = null
      try {
        // --- TAMBAHKAN this.getAuthHeader() ---
        const response = await axios.post(
          `${packageBaseUrl}/${packageId}/plan/create`,
          payload,
          this.getAuthHeader() 
        )
        toast.success(response.data.message || 'Plan berhasil dibuat!')
        return response.data
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Gagal membuat plan.'
        this.error = errorMessage
        toast.error(errorMessage)
        throw new Error(errorMessage)
      } finally {
        this.loading = false
      }
    },

    async fetchPlanById(planId: string) {
      this.loading = true
      this.error = null
      try {
        // --- TAMBAHKAN this.getAuthHeader() ---
        const response = await axios.get<CommonResponseInterface<PlanDetail>>(
            `${planBaseUrl}/${planId}`, 
            this.getAuthHeader()
        )
        if (response.data && response.data.data) {
          this.selectedPlan = response.data.data
        } else {
          throw new Error('Data plan tidak ditemukan.')
        }
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Gagal memuat data plan.'
        this.error = errorMessage
        toast.error(errorMessage)
        console.error('Error fetching plan:', error)
      } finally {
        this.loading = false
      }
    },

    async updatePlan(planId: string, payload: any) {
      this.loading = true
      this.error = null
      try {
        // --- TAMBAHKAN this.getAuthHeader() ---
        const response = await axios.put(
          `${planBaseUrl}/${planId}/edit`,
          payload,
          this.getAuthHeader()
        )
        const updatedPlanData = response.data.data;
        if (this.selectedPlan && this.selectedPlan.id === planId) {
          this.selectedPlan.planName = updatedPlanData.name;
          this.selectedPlan.startDate = updatedPlanData.startDate;
          this.selectedPlan.endDate = updatedPlanData.endDate;
          this.selectedPlan.startLocation = updatedPlanData.startLocation;
          this.selectedPlan.endLocation = updatedPlanData.endLocation;
        }
        toast.success(response.data.message || 'Plan berhasil diupdate!');
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Gagal mengupdate plan.';
        this.error = errorMessage;
        toast.error(errorMessage);
        throw new Error(errorMessage);
      } finally {
        this.loading = false;
      }
    },

    clearSelectedPlan() {
      this.selectedPlan = null
    },

    async fetchAvailableActivities(planId: string) {
      this.loading = true
      this.error = null
      try {
        // --- TAMBAHKAN this.getAuthHeader() ---
        const response = await axios.get<CommonResponseInterface<Activity[]>>(
          `${planBaseUrl}/${planId}/available-activities`,
          this.getAuthHeader()
        )
        if (response.data && response.data.data) {
          this.availableActivities = response.data.data
          if (this.availableActivities.length === 0) {
            toast.info('No available activities found matching the criteria.')
          }
        } else {
          this.availableActivities = []
        }
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Gagal memuat data activity.'
        this.error = errorMessage
        toast.error(errorMessage)
        this.availableActivities = []
      } finally {
        this.loading = false
      }
    },

    async addActivityToPlan(payload: { planId: string, activityId: string, orderedQuota: number }) {
      this.loading = true
      this.error = null
      try {
        // --- TAMBAHKAN this.getAuthHeader() ---
        const response = await axios.post<CommonResponseInterface<PlanDetail>>(
          `${orderedActivityBaseUrl}/create`,
          payload,
          this.getAuthHeader()
        )
        if (response.data && response.data.data) {
          this.selectedPlan = response.data.data
          toast.success(response.data.message || 'Activity added successfully!')
        } else {
          throw new Error('Invalid response data after adding activity.')
        }
      } catch (error: any) {
        const err = error as AxiosError<CommonResponseInterface<null>>
        const errorMessage = err.response?.data?.message || 'Failed to add activity.'
        this.error = errorMessage
        toast.error(errorMessage)
        throw new Error(errorMessage)
      } finally {
        this.loading = false
      }
    },

    async removeActivityFromPlan(orderedQuantityId: string) {
      this.loading = true
      this.error = null
      try {
        // --- TAMBAHKAN this.getAuthHeader() ---
        const response = await axios.delete<CommonResponseInterface<PlanDetail>>(
          `${orderedActivityBaseUrl}/${orderedQuantityId}/delete`,
          this.getAuthHeader()
        )
        if (response.data && response.data.data) {
          this.selectedPlan = response.data.data
          toast.success(response.data.message || 'Activity removed successfully!')
        } else {
          throw new Error('Invalid response data after removing activity.')
        }
      } catch (error: any) {
        const err = error as AxiosError<CommonResponseInterface<null>>
        const errorMessage = err.response?.data?.message || 'Failed to remove activity.'
        this.error = errorMessage
        toast.error(errorMessage)
        throw new Error(errorMessage)
      } finally {
        this.loading = false
      }
    },

    async editActivityInPlan(orderedQuantityId: string, payload: { orderedQuota: number }) {
      this.loading = true
      this.error = null

      try {
        // --- TAMBAHKAN this.getAuthHeader() ---
        const response = await axios.put<CommonResponseInterface<PlanDetail>>(
          `${orderedActivityBaseUrl}/${orderedQuantityId}/edit`,
          payload,
          this.getAuthHeader()
        )

        if (response.data && response.data.data) {
          this.selectedPlan = response.data.data
          toast.success(response.data.message || 'Activity updated successfully!')
        } else {
          throw new Error('Invalid response data after editing activity.')
        }
      } catch (error: any) {
        const err = error as AxiosError<CommonResponseInterface<null>>
        const errorMessage = err.response?.data?.message || 'Failed to edit activity.'
        this.error = errorMessage
        toast.error(errorMessage)
        throw new Error(errorMessage)
      } finally {
        this.loading = false
      }
    },

    clearAvailableActivities() {
      this.availableActivities = []
    },

    async fetchProvinces() {
      if (this.provinces.length > 0) return
      this.loadingWilayah = true
      try {
        // Request ke Proxy/External API mungkin tidak butuh Bearer token user, 
        // tapi jika proxy kamu butuh auth, tambahkan juga. 
        // Biasanya API wilayah publik tidak butuh.
        const response = await axios.get<{ data: WilayahProvince[] }>(
          `${wilayahBaseUrl}/provinces.json?_=${new Date().getTime()}`
        )
        if (response.data && response.data.data) {
          this.provinces = response.data.data
        } else {
          toast.error('Data provinsi kosong.')
        }
      } catch (error) {
        toast.error('Gagal memuat data provinsi.')
        console.error('Error fetching provinces:', error)
      } finally {
        this.loadingWilayah = false
      }
    },

    async deletePlan(planId: string) {
      this.loading = true;
      this.error = null;

      try {
        // --- TAMBAHKAN this.getAuthHeader() ---
        const response = await axios.delete(
          `${planBaseUrl}/${planId}/delete`,
          this.getAuthHeader()
        );
        
        toast.success(response.data.message || 'Plan deleted successfully!');
        this.selectedPlan = null;

      } catch (error: any) {
        const err = error as AxiosError<CommonResponseInterface<null>>;
        const errorMessage = err.response?.data?.message || 'Failed to delete plan.';
        this.error = errorMessage;
        toast.error(errorMessage);
        throw new Error(errorMessage); 
      } finally {
        this.loading = false;
      }
    },
  }
})