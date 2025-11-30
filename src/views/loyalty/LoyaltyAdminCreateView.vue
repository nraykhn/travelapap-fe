<template>
  <main class="pt-32 pb-20 px-6 bg-gray-50 min-h-screen flex justify-center">
    <div class="w-full max-w-2xl">
        <h1 class="text-3xl font-bold text-gray-800 mb-6">Buat Kupon Baru</h1>
        
        <div class="bg-white p-8 rounded-xl shadow-md border border-gray-100">
            <div class="space-y-6">
                <!-- Gunakan VInput component Anda atau input html biasa -->
                <VInput label="Nama Kupon" v-model="form.name" placeholder="Contoh: Diskon Liburan Akhir Tahun" />
                
                <VInput label="Deskripsi" v-model="form.description" placeholder="Jelaskan detail kupon" />
                
                <div class="grid grid-cols-2 gap-6">
                    <VInput label="Poin Dibutuhkan" type="number" v-model.number="form.points" placeholder="Contoh: 500" />
                    <VInput label="Persen Diskon (%)" type="number" v-model.number="form.percentOff" placeholder="Contoh: 10" />
                </div>

                <div class="flex justify-end gap-3 pt-6 border-t mt-4">
                    <VButton color="secondary" @click="router.push('/loyalty')">Batal</VButton>
                    <VButton color="primary" @click="handleSubmit" :disabled="isSubmitting">
                        {{ isSubmitting ? 'Menyimpan...' : 'Simpan Kupon' }}
                    </VButton>
                </div>
            </div>
        </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useLoyaltyStore } from '@/stores/loyalty.store'
import VInput from '@/components/common/VInput.vue' // Pastikan path ini benar
import VButton from '@/components/common/VButton.vue' // Pastikan path ini benar
import { toast } from 'vue-sonner'

const router = useRouter()
const store = useLoyaltyStore()
const isSubmitting = ref(false)

const form = reactive({
    name: '',
    description: '',
    points: 0,
    percentOff: 0
})

const handleSubmit = async () => {
    if (isSubmitting.value) return

    if (!form.name || form.points <= 0 || form.percentOff <= 0) {
        toast.error("Data tidak valid. Pastikan poin dan diskon > 0")
        return
    }

    isSubmitting.value = true
    try {
        const success = await store.createCoupon(form)
        if (success) router.push('/loyalty')
    } finally {
        isSubmitting.value = false
    }
}
</script>