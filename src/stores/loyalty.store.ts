import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';
import { useAuthStore } from '@/stores/auth.store';
import type { 
  Coupon, 
  PurchasedCoupon, 
  CreateCouponRequest, 
  PurchaseCouponRequest 
} from '@/interfaces/loyalty.interface';
import { getAuthToken } from '@/lib/auth';

// Re-export interface agar bisa diimport langsung dari store
export type { Coupon, PurchasedCoupon, CreateCouponRequest, PurchaseCouponRequest };

// Sesuaikan URL ini dengan controller backend kamu
const baseUrl = `${import.meta.env.VITE_API_URL}/loyalty`;

// Helper untuk menyisipkan token JWT di header
const getHeaders = () => {
  const token = getAuthToken();
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const useLoyaltyStore = defineStore('loyalty', {
  state: () => ({
    coupons: [] as Coupon[],
    myCoupons: [] as PurchasedCoupon[],
    selectedCoupon: null as Coupon | null, // Untuk mode edit
    myPoints: 0,
    loading: false,
  }),

  getters: {
    // Getter untuk kompatibilitas dengan kode yang memanggil store.currentCustomerId
    currentCustomerId(): string {
      const authStore = useAuthStore();
      return authStore.user?.id || '';
    },
    // Getter helper untuk nama user
    currentCustomerName(): string {
      const authStore = useAuthStore();
      return authStore.user?.name || authStore.user?.username || 'User';
    }
  },

  actions: {
    // [PUBLIC / ALL ROLES] Ambil semua kupon tersedia
    async fetchCoupons() {
      this.loading = true;
      try {
        const res = await axios.get(`${baseUrl}/coupons`, getHeaders());
        this.coupons = res.data.data; 
      } catch (e) {
        console.error('Gagal fetch coupons', e);
      } finally {
        this.loading = false;
      }
    },

    // [CUSTOMER ONLY] Ambil data poin & kupon milik sendiri
    async fetchMyData() {
      const authStore = useAuthStore();
      const customerId = authStore.user?.id;

      if (!customerId) return;

      try {
        // 1. Ambil Poin
        const ptsRes = await axios.get(`${baseUrl}/points`, {
          params: { customerId },
          ...getHeaders(),
        });
        // // Handle response object dari backend
        // this.myPoints = ptsRes.data.points || 0; 
        // this.myPoints = ptsRes.data.data.points || 0;
        this.myPoints = ptsRes.data.data ? ptsRes.data.data.points : 0;

        // 2. Ambil Kupon Saya
        const cpnRes = await axios.get(`${baseUrl}/my-coupons`, {
          params: { customerId },
          ...getHeaders(),
        });
        // this.myCoupons = cpnRes.data;
        this.myCoupons = cpnRes.data.data;
      } catch (e) {
        console.error('Gagal fetch data loyalty user', e);
      }
    },

    // Helper untuk load data di halaman Edit (Admin)
    async fetchCouponById(id: string) {
      this.loading = true;
      try {
        // Refresh data jika kosong
        if (this.coupons.length === 0) await this.fetchCoupons();
        this.selectedCoupon = this.coupons.find((c) => c.id === id) || null;
      } catch (e) {
        toast.error('Gagal memuat data kupon');
      } finally {
        this.loading = false;
      }
    },

    // [ADMIN] Create Coupon
    async createCoupon(payload: CreateCouponRequest) {
      this.loading = true;
      try {
        await axios.post(`${baseUrl}/coupons/create`, payload, getHeaders());
        toast.success('Kupon berhasil dibuat');
        return true;
      } catch (e: any) {
        toast.error(e.response?.data?.message || 'Gagal membuat kupon');
        return false;
      } finally {
        this.loading = false;
      }
    },

    // [ADMIN] Update Coupon
    async updateCoupon(id: string, payload: CreateCouponRequest) {
      this.loading = true;
      try {
        await axios.put(`${baseUrl}/coupons/${id}/edit`, payload, getHeaders());
        toast.success('Kupon berhasil diupdate');
        return true;
      } catch (e: any) {
        toast.error('Gagal update kupon');
        return false;
      } finally {
        this.loading = false;
      }
    },

    // [CUSTOMER] Purchase Coupon (Tukar Poin)
    async purchaseCoupon(couponId: string) {
      const authStore = useAuthStore();
      const user = authStore.user;

      if (!user?.id) {
        toast.error('Session invalid, silakan login ulang');
        return;
      }

      const payload: PurchaseCouponRequest = {
        customerId: user.id,
        couponId: couponId,
        // Kirim nama user (Prioritas: Name -> Username -> Default)
        customerName: user.name || user.username || 'CUSTOMER' 
      };

      try {
        await axios.post(`${baseUrl}/purchase`, payload, getHeaders());
        toast.success('Berhasil tukar poin!');
        
        // Refresh data agar UI update otomatis
        await this.fetchMyData(); 
        
      } catch (e: any) {
        const msg = e.response?.data?.message || e.message;
        toast.error(msg || 'Gagal membeli kupon');
      }
    },

    // [DEBUG ONLY] Menambah poin manual (untuk testing)
    async debugAddPoints(amount: number) {
        const authStore = useAuthStore();
        const customerId = authStore.user?.id;
        if (!customerId) return;

        try {
            await axios.post(`${baseUrl}/points/add`, 
            { customerId: customerId, points: amount },
            getHeaders()
            );
            toast.success(`+${amount} Poin (Debug)`);
            this.fetchMyData();
        } catch(e) { toast.error("Gagal koneksi ke Service") }
    }
  },
});