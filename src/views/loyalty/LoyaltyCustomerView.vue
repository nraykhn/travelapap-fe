<template>
  <main class="pt-32 pb-20 px-6 bg-gray-50 min-h-screen">
    
    <div class="flex justify-between items-end mb-8">
        <div>
            <h1 class="text-3xl font-bold text-blue-900">Loyalty</h1>
            <p class="text-gray-600">Tukarkan poin Anda dengan penawaran menarik</p>
        </div>
        <div class="flex gap-3">
            <button @click="store.debugAddPoints(1000)" class="text-sm text-gray-400 hover:text-blue-600 underline">
                [Debug] +1000 Poin
            </button>
            <button @click="router.push('/loyalty/create')" class="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700 transition">
                + Buat Kupon (Admin)
            </button>
        </div>
    </div>

    <div class="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-xl shadow-lg text-white mb-10">
        <h2 class="text-lg opacity-90">Poin Saya ({{ store.currentCustomerId }})</h2>
        <div class="text-5xl font-bold mt-2">{{ store.myPoints.toLocaleString() }} <span class="text-2xl font-normal">PTS</span></div>
    </div>

    <section class="mb-12">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Kupon Tersedia</h2>
        
        <div v-if="store.loading" class="text-center py-10">Loading...</div>
        
        <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div v-for="coupon in store.coupons" :key="coupon.id" class="bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden border border-gray-100 flex flex-col">
                <div class="p-6 flex-grow">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="font-bold text-xl text-gray-800">{{ coupon.name }}</h3>
                        <span class="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">{{ coupon.percentOff }}% OFF</span>
                    </div>
                    <h4 class="text-gray-600 text-sm mb-4">{{ coupon.id }}</h4>
                    <p class="text-gray-600 text-sm mb-4">{{ coupon.description }}</p>
                    <div class="text-indigo-600 font-bold text-lg">{{ coupon.points }} Poin</div>
                </div>
                
                <div class="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
                    <button @click="router.push(`/loyalty/${coupon.id}/edit`)" class="text-sm text-gray-500 hover:text-indigo-600 font-medium">
                        Edit Detail
                    </button>

                    <button 
                        @click="handlePurchase(coupon)" 
                        :disabled="store.myPoints < coupon.points"
                        class="px-4 py-2 rounded-lg font-semibold text-sm transition"
                        :class="store.myPoints >= coupon.points ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'"
                    >
                        {{ store.myPoints >= coupon.points ? 'Tukar Poin' : 'Poin Kurang' }}
                    </button>
                </div>
            </div>
        </div>
    </section>

    <section>
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Kupon Saya</h2>
        <div v-if="store.myCoupons.length === 0" class="text-gray-500 bg-white p-6 rounded-xl shadow-sm text-center">
            Anda belum memiliki kupon. Tukarkan poin Anda di atas!
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="pc in store.myCoupons" :key="pc.id" class="bg-white border-l-4 border-blue-500 rounded-r-xl shadow-sm p-5 flex justify-between items-center">
                <div>
                    <h4 class="font-bold text-lg text-gray-800">{{ pc.coupon.name }}</h4>
                    <p class="text-sm text-gray-500 mt-1">Diskon {{ pc.coupon.percentOff }}%</p>
                    <div class="mt-2 inline-block bg-gray-100 px-3 py-1 rounded border border-gray-300 font-mono font-bold text-gray-700">
                        {{ pc.code }}
                    </div>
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
import { onMounted } from 'vue'
import { useLoyaltyStore, type Coupon } from '@/stores/loyalty.store'
import { useRouter } from 'vue-router'

const store = useLoyaltyStore()
const router = useRouter()

onMounted(() => {
    store.fetchCoupons()
    store.fetchMyData()
})

const handlePurchase = async (coupon: Coupon) => {
    if(confirm(`Tukar ${coupon.points} poin untuk kupon "${coupon.name}"?`)) {
        await store.purchaseCoupon(coupon.id)
    }
}
</script>