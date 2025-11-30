<template>
  <main class="pt-32 pb-20 px-6 bg-gray-50 min-h-screen">
    
    <!-- HEADER SECTION -->
    <div class="flex justify-between items-end mb-8">
        <div>
            <h1 class="text-3xl font-bold text-blue-900">Loyalty Program</h1>
            <p class="text-gray-600">
              <span v-if="isCustomer">Tukarkan poin Anda dengan penawaran menarik</span>
              <span v-else>Manajemen Kupon Loyalty</span>
            </p>
        </div>
        <div class="flex gap-3 items-center">
            <!-- DEBUG BUTTON (Customer Only) -->
            <button v-if="isCustomer" @click="store.debugAddPoints(5000)" class="text-sm text-gray-400 hover:text-blue-600 underline mr-4">
                [Debug] +5000 Poin
            </button>

            <!-- CREATE BUTTON (Admin Only) -->
            <button 
                v-if="isAdmin" 
                @click="router.push('/loyalty/create')" 
                class="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700 transition flex items-center gap-2"
            >
                <span class="text-xl font-bold">+</span> Buat Kupon
            </button>
        </div>
    </div>

    <!-- POINTS CARD (Customer Only) -->
    <div v-if="isCustomer" class="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-xl shadow-lg text-white mb-10 transform hover:scale-[1.01] transition-transform">
        <h2 class="text-lg opacity-90">Poin Saya ({{ authStore.user?.name }})</h2>
        <div class="flex items-baseline mt-2">
            <div class="text-5xl font-bold">{{ store.myPoints.toLocaleString() }}</div>
            <span class="text-xl font-normal ml-2 opacity-80">PTS</span>
        </div>
    </div>

    <!-- AVAILABLE COUPONS LIST -->
    <section class="mb-12">
        <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            🎟️ Kupon Tersedia
        </h2>
        
        <div v-if="store.loading && store.coupons.length === 0" class="text-center py-10 text-gray-500 animate-pulse">Loading data...</div>
        <div v-else-if="store.coupons.length === 0" class="text-center py-10 text-gray-500 bg-white rounded-xl shadow-sm border border-dashed">Belum ada kupon tersedia saat ini.</div>
        
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div v-for="coupon in store.coupons" :key="coupon.id" class="bg-white rounded-xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden border border-gray-100 flex flex-col group">
                <div class="p-6 flex-grow">
                    <div class="flex justify-between items-start mb-3">
                        <h3 class="font-bold text-xl text-gray-800 group-hover:text-blue-600 transition">{{ coupon.name }}</h3>
                        <span class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold shadow-sm">{{ coupon.percentOff }}% OFF</span>
                    </div>
                    <p class="text-gray-600 text-sm mb-4 leading-relaxed">{{ coupon.description }}</p>
                    <div class="text-indigo-600 font-bold text-lg flex items-center gap-1">
                        💎 {{ coupon.points.toLocaleString() }} Poin
                    </div>
                </div>
                
                <div class="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
                    <!-- ADMIN ACTIONS -->
                    <div v-if="isAdmin">
                        <button @click="router.push(`/loyalty/${coupon.id}/edit`)" class="text-sm text-gray-500 hover:text-indigo-600 font-medium flex items-center gap-1">
                            ✏️ Edit
                        </button>
                    </div>
                    <div v-else></div> 

                    <!-- CUSTOMER ACTIONS -->
                    <button 
                        v-if="isCustomer"
                        @click="handlePurchase(coupon)" 
                        :disabled="store.myPoints < coupon.points"
                        class="px-5 py-2 rounded-lg font-semibold text-sm transition shadow-sm"
                        :class="store.myPoints >= coupon.points ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md' : 'bg-gray-200 text-gray-400 cursor-not-allowed'"
                    >
                        {{ store.myPoints >= coupon.points ? 'Tukar Poin' : 'Poin Kurang' }}
                    </button>
                </div>
            </div>
        </div>
    </section>

    <!-- MY COUPONS (Customer Only) -->
    <section v-if="isCustomer">
        <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            🎒 Kupon Saya
        </h2>
        <div v-if="store.myCoupons.length === 0" class="text-gray-500 bg-white p-8 rounded-xl shadow-sm text-center border-2 border-dashed border-gray-200">
            <p>Anda belum menukarkan poin dengan kupon.</p>
            <p class="text-sm mt-1 text-gray-400">Ayo tukar poinmu di atas!</p>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="pc in store.myCoupons" :key="pc.id" class="bg-white border-l-4 border-blue-500 rounded-r-xl shadow-sm p-5 flex justify-between items-center hover:shadow-md transition">
                <div>
                    <h4 class="font-bold text-lg text-gray-800">{{ pc.coupon.name }}</h4>
                    <p class="text-sm text-gray-500 mt-1">Diskon {{ pc.coupon.percentOff }}%</p>
                    <div class="mt-3 inline-block bg-gray-100 px-3 py-1 rounded border border-gray-300 font-mono font-bold text-gray-700 tracking-widest text-lg select-all">
                        {{ pc.code }}
                    </div>
                    <div class="text-xs text-gray-400 mt-2">Dibeli: {{ new Date(pc.purchasedDate).toLocaleDateString() }}</div>
                </div>
                <div class="text-right">
                    <span 
                        class="px-3 py-1 rounded-full text-xs font-bold"
                        :class="pc.usedDate ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'"
                    >
                        {{ pc.usedDate ? 'SUDAH DIPAKAI' : 'AKTIF' }}
                    </span>
                </div>
            </div>
        </div>
    </section>

  </main>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useLoyaltyStore } from '@/stores/loyalty.store'
import { useAuthStore } from '@/stores/auth.store'
import { useRouter } from 'vue-router'
import { isRole, UserRole } from '@/lib/rbac' // Pastikan file rbac.ts Anda ada
import type { Coupon } from '@/interfaces/loyalty.interface'

const store = useLoyaltyStore()
const authStore = useAuthStore()
const router = useRouter()

// Helper Computed RBAC
const isAdmin = computed(() => isRole(UserRole.SUPERADMIN))
const isCustomer = computed(() => isRole(UserRole.CUSTOMER))

onMounted(() => {
    store.fetchCoupons()
    // Fetch data pribadi hanya jika user adalah Customer
    if (isCustomer.value) {
        store.fetchMyData()
    }
})

const handlePurchase = async (coupon: Coupon) => {
    const confirmed = confirm(`Tukar ${coupon.points} poin untuk kupon "${coupon.name}"?`);
    if(confirmed) {
        await store.purchaseCoupon(coupon.id)
    }
}
</script>