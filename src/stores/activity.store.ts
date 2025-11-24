import { defineStore } from 'pinia'
import axios, { AxiosError } from 'axios'
import { toast } from 'vue-sonner'
import type { Activity } from '@/interfaces/tour.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const baseUrl = `${import.meta.env.VITE_API_URL}/activity`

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
        const response = await axios.get<CommonResponseInterface<Activity[]>>(baseUrl, { params })
        this.activities = response.data.data
      } catch (error: any) {
        this.error = error.response?.data?.message || 'Failed to fetch activities'
        toast.error(this.error || 'Terjadi kesalahan saat memuat data')
      } finally {
        this.loading = false
      }
    },

    async fetchActivityById(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get<CommonResponseInterface<Activity>>(`${baseUrl}/${id}`)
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
        await axios.post(`${baseUrl}/create`, payload)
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
        await axios.put(`${baseUrl}/${id}/edit`, payload)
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
        await axios.delete(`${baseUrl}/${id}/delete`)
        toast.success('Activity deleted successfully')
        // Refresh list logic needs to be handled in view or here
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