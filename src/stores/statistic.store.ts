import { defineStore } from 'pinia'
import axios, { AxiosError } from 'axios'
import { toast } from 'vue-sonner'
import type { StatisticsResponseDTO } from '@/interfaces/statistics.interface' 
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import { getAuthToken } from '@/lib/auth'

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
      
      // try {
      //   const response = await axios.get<CommonResponseInterface<StatisticsResponseDTO[]>>(baseUrl, {
      //     params: params 
      //   })

      //   if (response.data && response.data.data) {
      //     this.statisticsData = response.data.data
      //     if (this.statisticsData.length === 0) {
      //       toast.info('No revenue data found for the selected period.')
      //     }
      //   } else {
      //     this.statisticsData = []
      //   }
      // } catch (error: any) {
      try {
        const token = getAuthToken(); // Ambil token
        if (!token) {
             throw new Error("No authentication token found");
        }

        // Konfigurasi Header
        const headers = {
            Authorization: `Bearer ${token}`
        };

        let url = `${baseUrl}/revenue`; // Default URL
        let queryParams = {};

        // LOGIKA PEMILIHAN ENDPOINT
        if (params?.year && params?.month) {
            // Case: Year & Month -> Panggil endpoint Monthly Breakdown
            url = `${baseUrl}/revenue/monthly/${params.year}/${params.month}`;
        } 
        else if (params?.year && !params?.month) {
            // Case: Only Year -> Panggil endpoint Yearly Trend
            url = `${baseUrl}/revenue/yearly/${params.year}`;
        } else{
          queryParams = params || {};
        }
        // Case: No Params -> Panggil default (All time breakdown)
        
        // Catatan: Karena endpoint baru path-based, kita tidak kirim 'params' object ke axios untuk case path variable
        // Tapi untuk default (all time), kita pakai query param atau endpoint default.
        
        // Panggil Axios
        // const response = await axios.get<CommonResponseInterface<StatisticsResponseDTO[]>>(url);

        const response = await axios.get<CommonResponseInterface<StatisticsResponseDTO[]>>(url, {
            headers: headers,
            params: queryParams // Masukkan params hanya jika diperlukan
        });
        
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