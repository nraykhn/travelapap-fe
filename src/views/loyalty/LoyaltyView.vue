<template>
  <main class="pt-32 pb-20 px-6 bg-gray-50 min-h-screen">
    <h1 class="text-4xl font-bold text-blue-900 mb-8">Loyalty Program</h1>

    <div class="bg-white p-6 rounded-xl shadow-md mb-8 border-l-4 border-indigo-500">
        <div class="flex justify-between items-center">
            <div>
                <h2 class="text-xl font-semibold text-gray-700">Halo, {{ store.currentCustomerId }}</h2>
                <p class="text-gray-500">Loyalty Points Anda</p>
                <div class="text-4xl font-bold text-indigo-600 mt-2">{{ store.myPoints }} PTS</div>
            </div>
            <button @click="store.debugAddPoints(1000)" class="text-sm text-gray-400 underline hover:text-indigo-500">
                [Debug] Tambah 1000 Poin
            </button>
        </div>
    </div>

    <div class="flex gap-4 mb-6 border-b">
        <button 
            @click="activeTab = 'available'"
            :class="activeTab === 'available' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'"
            class="pb-2 font-semibold px-4"
        >
            Tukar Poin (Available Coupons)
        </button>
        <button 
            @click="activeTab = 'mycoupons'"
            :class="activeTab === 'mycoupons' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'"
            class="pb-2 font-semibold px-4"
        >
            Kupon Saya
        </button>
        <button 
            @click="activeTab = 'admin'"
            :class="activeTab === 'admin' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-500'"
            class="pb-2 font-semibold px-4"
        >
            Admin Panel
        </button>
    </div>

    <div v-if="activeTab === 'available'" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="coupon in store.coupons" :key="coupon.id" class="bg-white rounded-xl shadow hover:shadow-lg transition p-6 relative overflow-hidden">
            <div class="absolute top-0 right-0 bg-green-100 text-green-800 px-3 py-1 rounded-bl-xl font-bold text-sm">
                {{ coupon.percentOff }}% OFF
            </div>
            <h3 class="font-bold text-xl text-gray-800 mb-2">{{ coupon.name }}</h3>
            <p class="text-gray-600 text-sm mb-4 h-12">{{ coupon.description }}</p>
            <div class="flex justify-between items-center mt-4">
                <span class="font-bold text-indigo-600">{{ coupon.points }} Poin</span>
                <VButton 
                    @click="handlePurchase(coupon)" 
                    :disabled="store.myPoints < coupon.points"
                    :color="store.myPoints >= coupon.points ? 'primary' : 'secondary'"
                >
                    {{ store.myPoints >= coupon.points ? 'Tukar' : 'Poin Kurang' }}
                </VButton>
            </div>
        </div>
    </div>

    <div v-if="activeTab === 'mycoupons'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-if="store.myCoupons.length === 0" class="text-gray-500">Belum ada kupon yang dibeli.</div>
        <div v-for="pc in store.myCoupons" :key="pc.id" class="bg-white border border-gray-200 rounded-xl p-4 flex justify-between items-center">
            <div>
                <h4 class="font-bold text-gray-800">{{ pc.coupon.name }}</h4>
                <p class="text-xs text-gray-500">Code: <span class="font-mono font-bold bg-gray-100 px-2 py-1 rounded">{{ pc.code }}</span></p>
                <p class="text-xs mt-1" :class="pc.usedDate ? 'text-red-500' : 'text-green-500'">
                    {{ pc.usedDate ? 'Sudah Digunakan' : 'Belum Digunakan' }}
                </p>
            </div>
            <div class="text-right">
                <div class="text-2xl font-bold text-gray-800">{{ pc.coupon.percentOff }}%</div>
                <div class="text-xs text-gray-400">OFF</div>
            </div>
        </div>
    </div>

    <div v-if="activeTab === 'admin'" class="bg-white p-6 rounded-xl max-w-2xl">
        <h3 class="font-bold text-lg mb-4">Buat Kupon Baru</h3>
        <div class="space-y-4">
            <VInput label="Nama Kupon" v-model="form.name" />
            <VInput label="Deskripsi" v-model="form.description" />
            <div class="grid grid-cols-2 gap-4">
                <VInput label="Poin Dibutuhkan" type="number" v-model.number="form.points" />
                <VInput label="Persen Diskon (%)" type="number" v-model.number="form.percentOff" />
            </div>
            <VButton @click="submitCoupon">Simpan Kupon</VButton>
        </div>
    </div>

  </main>
</template>

<script setup lang="ts">
import { onMounted, ref, reactive } from 'vue'
import { useLoyaltyStore, type Coupon } from '@/stores/loyalty.store'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'

const store = useLoyaltyStore()
const activeTab = ref('available')

const form = reactive({
    name: '',
    description: '',
    points: 0,
    percentOff: 0
})

onMounted(() => {
    store.fetchCoupons()
    store.fetchMyData() // Ambil poin & kupon milik 'user001'
})

const handlePurchase = async (coupon: Coupon) => {
    if(confirm(`Tukar ${coupon.points} poin untuk kupon ini?`)) {
        await store.purchaseCoupon(coupon.id)
    }
}

const submitCoupon = async () => {
    await store.createCoupon(form)
    // Reset form simple
    form.name = ''
    form.description = ''
    form.points = 0
    form.percentOff = 0
}
</script>