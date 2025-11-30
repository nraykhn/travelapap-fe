<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <h1 class="text-3xl font-bold text-gray-800 mb-6">Create New Activity</h1>
    <section class="bg-white rounded-2xl shadow-md p-6 max-w-3xl mx-auto">
        <div class="space-y-4">
            <VInput label="Name *" v-model="form.activityName" />
            <VInput label="Item *" v-model="form.activityItem" />
           
            <div class="grid grid-cols-2 gap-4">
                <VSelect label="Type *" v-model="form.activityType" :options="allowedTypeOptions" />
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
                <VButton color="primary" @click="handleSubmit" :disabled="store.loading">Create</VButton>
            </div>
        </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useActivityStore } from '@/stores/activity.store'
import { usePlanStore } from '@/stores/plan/plan.store'
import { toast } from 'vue-sonner'
import { isRole, isAdmin, UserRole } from '@/lib/rbac'
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VButton from '@/components/common/VButton.vue'

const router = useRouter()
const store = useActivityStore()
const planStore = usePlanStore()

const form = reactive({
    activityName: '', activityItem: '', activityType: '', capacity: 1, price: 0,
    startDate: '', endDate: '', startLocation: '', endLocation: ''
})

const allowedTypeOptions = computed(() => {
    if (isAdmin() || isRole(UserRole.TOUR_PACKAGE_VENDOR)) {
        return [
            { value: 'Flight', text: 'Flight' },
            { value: 'Accommodation', text: 'Accommodation' },
            { value: 'Vehicle Rental', text: 'Vehicle Rental' }
        ]
    }
    if (isRole(UserRole.FLIGHT_AIRLINE)) return [{ value: 'Flight', text: 'Flight' }]
    if (isRole(UserRole.ACCOMMODATION_OWNER)) return [{ value: 'Accommodation', text: 'Accommodation' }]
    if (isRole(UserRole.RENTAL_VENDOR)) return [{ value: 'Vehicle Rental', text: 'Vehicle Rental' }]
    return []
})

const locationOptions = reactive([] as {value: string, text: string}[])

onMounted(async () => {
    await planStore.fetchProvinces()
    planStore.provinces.forEach(p => locationOptions.push({ value: p.name, text: p.name }))
    
    // PERBAIKAN DI SINI:
    // Menggunakan Optional Chaining (?.) dan fallback string kosong ('')
    if (allowedTypeOptions.value.length === 1) {
        form.activityType = allowedTypeOptions.value[0]?.value || ''
    }
})

const handleSubmit = async () => {
    if (!form.activityName || !form.activityType || !form.startDate || !form.endDate) {
        toast.error("Please fill required fields"); return;
    }
    if (form.price <= 0) { toast.error("Price must be > 0"); return; }
    if (form.capacity <= 0) { toast.error("Capacity must be > 0"); return; }
    
    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const now = new Date();

    if (start < now) { toast.error("Start Date cannot be in the past"); return; }
    if (start >= end) { toast.error("End Date must be after Start Date"); return; }

    const success = await store.createActivity(form)
    if (success) router.push('/activities')
}
</script>