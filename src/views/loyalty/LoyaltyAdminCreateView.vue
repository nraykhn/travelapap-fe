<template>
  <main class="pt-32 pb-20 px-6 bg-gray-50 min-h-screen flex justify-center">
    <div class="w-full max-w-2xl">
        <h1 class="text-3xl font-bold text-gray-800 mb-6">Buat Kupon Baru</h1>
        
        <div class="bg-white p-8 rounded-xl shadow-md">
            <div class="space-y-5">
                <VInput label="Nama Kupon" v-model="form.name" placeholder="Contoh: Diskon Akhir Tahun" />
                <VInput label="Deskripsi" v-model="form.description" placeholder="Keterangan singkat" />
                
                <div class="grid grid-cols-2 gap-5">
                    <VInput label="Poin Dibutuhkan" type="number" v-model.number="form.points" placeholder="0" />
                    <VInput label="Persen Diskon (%)" type="number" v-model.number="form.percentOff" placeholder="0" />
                </div>

                <div class="flex justify-end gap-3 pt-6">
                    <VButton color="secondary" @click="router.push('/loyalty')">Batal</VButton>
                    <VButton color="primary" @click="handleSubmit" :disabled="store.loading">
                        {{ store.loading ? 'Menyimpan...' : 'Simpan Kupon' }}
                    </VButton>
                </div>
            </div>
        </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue' // UPDATE 2: Import ref
import { useRouter } from 'vue-router'
import { useLoyaltyStore } from '@/stores/loyalty.store'
import VInput from '@/components/common/VInput.vue'
import VButton from '@/components/common/VButton.vue'
import { toast } from 'vue-sonner'

const router = useRouter()
const store = useLoyaltyStore()

// UPDATE 3: Buat variabel local state untuk mengunci tombol instan
const isSubmitting = ref(false)

const form = reactive({
    name: '',
    description: '',
    points: 0,
    percentOff: 0
})

const handleSubmit = async () => {
    // UPDATE 4: Cek apakah sedang submit. Jika ya, hentikan fungsi (Block Double Click)
    if (isSubmitting.value) return

    if (!form.name || !form.points || !form.percentOff) {
        toast.error("Mohon lengkapi data")
        return
    }

    // UPDATE 5: Kunci tombol segera
    isSubmitting.value = true

    try {
        const success = await store.createCoupon(form)
        if (success) router.push('/loyalty')
    } catch (error) {
        console.error(error)
    } finally {
        // UPDATE 6: Buka kunci tombol setelah proses selesai (sukses/gagal)
        isSubmitting.value = false
    }
}
</script>