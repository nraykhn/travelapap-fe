<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <h1 class="text-3xl font-bold text-gray-800 mb-6">Create New Activity</h1>
    <section class="bg-white rounded-2xl shadow-md p-6 max-w-3xl mx-auto">
        <div class="space-y-4">
            <VInput label="Name *" v-model="form.activityName" placeholder="Activity Name" />
            <VInput label="Item *" v-model="form.activityItem" placeholder="Item detail (e.g. Deluxe Room)" />
            
            <div class="grid grid-cols-2 gap-4">
                <VSelect label="Type *" v-model="form.activityType" :options="typeOptions" />
                <VInput label="Price *" v-model.number="form.price" type="number" :min="1" />
            </div>

            <VInput label="Capacity *" v-model.number="form.capacity" type="number" :min="1" />

            <div class="grid grid-cols-2 gap-4">
                <VInput label="Start Date *" v-model="form.startDate" type="datetime-local" />
                <VInput label="End Date *" v-model="form.endDate" type="datetime-local" />
            </div>

            <div class="grid grid-cols-2 gap-4">
                <VSelect label="Start Location *" v-model="form.startLocation" :options="locationOptions" />
                <VSelect label="End Location *" v-model="form.endLocation" :options="locationOptions" />
            </div>

            <div class="flex justify-end gap-3 pt-4">
                <VButton color="secondary" @click="router.push('/activities')">Cancel</VButton>
                <VButton color="primary" @click="handleSubmit" :disabled="store.loading">
                    {{ store.loading ? 'Saving...' : 'Create' }}
                </VButton>
            </div>
        </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useActivityStore } from '@/stores/activity.store'
import { usePlanStore } from '@/stores/plan/plan.store' // Reuse province store
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VButton from '@/components/common/VButton.vue'
import { toast } from 'vue-sonner'

const router = useRouter()
const store = useActivityStore()
const planStore = usePlanStore()

const form = reactive({
    activityName: '',
    activityItem: '',
    activityType: '',
    capacity: 1,
    price: 0,
    startDate: '',
    endDate: '',
    startLocation: '',
    endLocation: ''
})

const typeOptions = [
    { value: 'Flight', text: 'Flight' },
    { value: 'Accommodation', text: 'Accommodation' },
    { value: 'Vehicle Rental', text: 'Vehicle Rental' }
]

// Ambil data provinsi dari plan store untuk opsi lokasi
const locationOptions = reactive([] as {value: string, text: string}[])

onMounted(async () => {
    await planStore.fetchProvinces()
    planStore.provinces.forEach(p => locationOptions.push({ value: p.name, text: p.name }))
})

const handleSubmit = async () => {
    // Simple client validation
    if (!form.activityName || !form.activityType || !form.startDate || !form.endDate) {
        toast.error("Please fill required fields")
        return
    }
    
    const success = await store.createActivity(form)
    if (success) router.push('/activities')
}
</script>