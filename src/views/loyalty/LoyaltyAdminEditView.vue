<template>
  <main class="pt-32 pb-20 px-6 bg-gray-50 min-h-screen flex justify-center">
    <div class="w-full max-w-2xl">
        <h1 class="text-3xl font-bold text-gray-800 mb-6">Edit Kupon</h1>
        
        <div v-if="store.loading" class="text-center">Loading...</div>
        
        <div v-else-if="store.selectedCoupon" class="bg-white p-8 rounded-xl shadow-md">
            <div class="space-y-5">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Coupon ID</label>
                    <input :value="store.selectedCoupon.id" readonly class="w-full bg-gray-100 border rounded-lg p-2 text-gray-500" />
                </div>

                <VInput label="Nama Kupon" v-model="form.name" />
                <VInput label="Deskripsi" v-model="form.description" />
                
                <div class="grid grid-cols-2 gap-5">
                    <VInput label="Poin Dibutuhkan" type="number" v-model.number="form.points" />
                    <VInput label="Persen Diskon (%)" type="number" v-model.number="form.percentOff" />
                </div>

                <div class="flex justify-end gap-3 pt-6">
                    <VButton color="secondary" @click="router.push('/loyalty')">Batal</VButton>
                    <VButton color="primary" @click="handleUpdate" :disabled="store.loading">
                        Update Kupon
                    </VButton>
                </div>
            </div>
        </div>
        <div v-else class="text-center text-red-500">Kupon tidak ditemukan</div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { reactive, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useLoyaltyStore } from '@/stores/loyalty.store'
import VInput from '@/components/common/VInput.vue'
import VButton from '@/components/common/VButton.vue'

const router = useRouter()
const route = useRoute()
const store = useLoyaltyStore()
const couponId = route.params.id as string

const form = reactive({
    name: '',
    description: '',
    points: 0,
    percentOff: 0
})

onMounted(async () => {
    await store.fetchCouponById(couponId)
    if (store.selectedCoupon) {
        form.name = store.selectedCoupon.name
        form.description = store.selectedCoupon.description
        form.points = store.selectedCoupon.points
        form.percentOff = store.selectedCoupon.percentOff
    }
})

const handleUpdate = async () => {
    const success = await store.updateCoupon(couponId, form)
    if (success) router.push('/loyalty')
}
</script>