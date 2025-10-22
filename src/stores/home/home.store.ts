import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { Home } from '@/interfaces/home.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const baseUrl = import.meta.env.VITE_API_URL

export const useHomeStore = defineStore('home', {
  state: () => ({
    homeData: null as Home | null,
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchHomeData() {
      this.loading = true
      this.error = null
      try {
        const res = await axios.get<CommonResponseInterface<Home>>(baseUrl)
        this.homeData = res.data.data
        toast.success('Halaman Beranda dimuat!')
        return this.homeData
      } catch (err) {
        this.error = err instanceof Error ? err.message : 'Unknown error'
        toast.error(`Gagal memuat beranda: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },
  },
})
