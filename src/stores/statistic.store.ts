import { defineStore } from 'pinia'
import axios, { AxiosError } from 'axios'
import { toast } from 'vue-sonner'
import type { StatisticsResponseDTO } from '@/interfaces/statistics.interface' 
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const baseUrl = `${import.meta.env.VITE_API_URL}/statistics`

interface StatisticsState {
  loading: boolean
  error: string | null
  statisticsData: StatisticsResponseDTO[]
}

interface FetchParams {
  month?: number 
  year?: number  
}

export const useStatisticsStore = defineStore('statistics', {
  state: (): StatisticsState => ({
    loading: false,
    error: null,
    statisticsData: []
  }),

  actions: {
    async fetchStatistics(params?: FetchParams) {
      this.loading = true
      this.error = null
      
      try {
        const response = await axios.get<CommonResponseInterface<StatisticsResponseDTO[]>>(baseUrl, {
          params: params 
        })

        if (response.data && response.data.data) {
          this.statisticsData = response.data.data
          if (this.statisticsData.length === 0) {
            toast.info('No revenue data found for the selected period.')
          }
        } else {
          this.statisticsData = []
        }
      } catch (error: any) {
        const err = error as AxiosError<CommonResponseInterface<null>>
        const errorMessage = err.response?.data?.message || 'Failed to load statistics data.'
        this.error = errorMessage
        this.statisticsData = []
        toast.error(errorMessage)
      } finally {
        this.loading = false
      }
    }
  }
})