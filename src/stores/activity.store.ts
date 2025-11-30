import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { Activity } from '@/interfaces/tour.interface' // Pastikan path ini benar
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const baseUrl = `${import.meta.env.VITE_API_URL}/activity`

// --- HELPER UNTUK MENGAMBIL TOKEN ---
const getHeaders = () => {
  const token = localStorage.getItem('token');
  if (token) {
    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  }
  return {};
}

export const useActivityStore = defineStore('activity', {
  state: () => ({
    activities: [] as Activity[],
    selectedActivity: null as Activity | null,
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchActivities(params?: any) {
      this.loading = true
      this.error = null
      try {
        // --- TAMBAHKAN getHeaders() DI SINI ---
        const response = await axios.get<CommonResponseInterface<Activity[]>>(baseUrl, { 
            params,
            ...getHeaders() 
        })
        this.activities = response.data.data
      } catch (error: any) {
        // Jika 401, kemungkinan token expired atau belum login
        if (error.response?.status === 401) {
            this.error = "Sesi habis atau Anda belum login."
        } else {
            this.error = error.response?.data?.message || 'Failed to fetch activities'
        }
        toast.error(this.error || 'Terjadi kesalahan')
      } finally {
        this.loading = false
      }
    },

    async fetchActivityById(id: string) {
      this.loading = true
      this.error = null
      try {
        // --- TAMBAHKAN getHeaders() ---
        const response = await axios.get<CommonResponseInterface<Activity>>(`${baseUrl}/${id}`, getHeaders())
        this.selectedActivity = response.data.data
      } catch (error: any) {
        this.error = error.response?.data?.message || 'Activity not found'
      } finally {
        this.loading = false
      }
    },

    async createActivity(payload: any) {
      this.loading = true
      try {
        // --- TAMBAHKAN getHeaders() ---
        await axios.post(`${baseUrl}/create`, payload, getHeaders())
        toast.success('Activity created successfully')
        return true
      } catch (error: any) {
        const msg = error.response?.data?.message || 'Failed to create activity'
        toast.error(msg)
        return false
      } finally {
        this.loading = false
      }
    },

    async updateActivity(id: string, payload: any) {
      this.loading = true
      try {
        // --- TAMBAHKAN getHeaders() ---
        await axios.put(`${baseUrl}/${id}/edit`, payload, getHeaders())
        toast.success('Activity updated successfully')
        return true
      } catch (error: any) {
        const msg = error.response?.data?.message || 'Failed to update activity'
        toast.error(msg)
        return false
      } finally {
        this.loading = false
      }
    },

    async deleteActivity(id: string) {
      this.loading = true
      try {
        // --- TAMBAHKAN getHeaders() ---
        await axios.delete(`${baseUrl}/${id}/delete`, getHeaders())
        toast.success('Activity deleted successfully')
        this.activities = this.activities.filter(a => a.id !== id)
      } catch (error: any) {
        const msg = error.response?.data?.message || 'Failed to delete activity'
        toast.error(msg)
      } finally {
        this.loading = false
      }
    },
    
    clearSelectedActivity() {
        this.selectedActivity = null
    }
  }
})