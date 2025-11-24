import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'

const baseUrl = `${import.meta.env.VITE_API_URL}/loyalty`

export interface Coupon {
  id: string;
  name: string;
  description: string;
  points: number;
  percentOff: number;
}

export interface PurchasedCoupon {
  id: string;
  code: string;
  coupon: Coupon;
  purchasedDate: string;
  usedDate: string | null;
}

export const useLoyaltyStore = defineStore('loyalty', {
  state: () => ({
    coupons: [] as Coupon[],
    myCoupons: [] as PurchasedCoupon[],
    selectedCoupon: null as Coupon | null, // Untuk Edit
    myPoints: 0,
    loading: false,
    currentCustomerId: 'user001' // Mock ID
  }),

  actions: {
    async fetchCoupons() {
      this.loading = true
      try {
        const res = await axios.get(`${baseUrl}/coupons`)
        this.coupons = res.data.data
      } catch (e) { console.error(e) } 
      finally { this.loading = false }
    },

    async fetchMyData() {
      try {
        const pts = await axios.get(`${baseUrl}/points`, { params: { customerId: this.currentCustomerId }})
        this.myPoints = pts.data.data.points

        const cpn = await axios.get(`${baseUrl}/my-coupons`, { params: { customerId: this.currentCustomerId }})
        this.myCoupons = cpn.data.data
      } catch (e) { console.error(e) }
    },

    // Action baru untuk halaman Edit
    async fetchCouponById(id: string) {
        this.loading = true
        try {
            // Kita cari dari state coupons yang sudah ada, atau fetch ulang jika perlu
            // Karena endpoint getById spesifik tidak diminta, kita filter dari getAll sementara
            if (this.coupons.length === 0) await this.fetchCoupons()
            this.selectedCoupon = this.coupons.find(c => c.id === id) || null
        } catch (e) { toast.error("Gagal memuat data kupon") }
        finally { this.loading = false }
    },

    async createCoupon(payload: any) {
      this.loading = true
      try {
        await axios.post(`${baseUrl}/coupon`, payload)
        toast.success("Kupon berhasil dibuat")
        return true
      } catch (e) { 
        toast.error("Gagal membuat kupon") 
        return false
      } finally { this.loading = false }
    },

    async updateCoupon(id: string, payload: any) {
        this.loading = true
        try {
          await axios.put(`${baseUrl}/coupon/${id}`, payload)
          toast.success("Kupon berhasil diupdate")
          return true
        } catch (e) { 
          toast.error("Gagal update kupon") 
          return false
        } finally { this.loading = false }
    },

    async purchaseCoupon(couponId: string) {
      try {
        await axios.post(`${baseUrl}/purchase`, {
          customerId: this.currentCustomerId,
          couponId: couponId
        })
        toast.success("Berhasil tukar poin!")
        this.fetchMyData() // Update poin & list kupon saya
        this.fetchCoupons() // Update list utama (opsional)
      } catch (e: any) {
        toast.error(e.response?.data?.message || "Gagal membeli kupon")
      }
    },

    async debugAddPoints(amount: number) {
        try {
            await axios.post(`${baseUrl}/internal/add-points`, 
            { customerId: this.currentCustomerId, points: amount },
            { headers: { 'X-API-KEY': 'SECRET-BILL-KEY' }}
            )
            toast.success(`+${amount} Poin`)
            this.fetchMyData()
        } catch(e) { toast.error("Gagal koneksi ke Billing Service") }
    }
  }
})