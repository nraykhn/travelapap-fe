<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <h1 class="text-3xl font-bold text-gray-800 mb-6">Edit Activity</h1>
    
    <div v-if="store.loading && !form.activityName" class="text-center">Loading...</div>
   
    <section v-else class="bg-white rounded-2xl shadow-md p-6 max-w-3xl mx-auto">
        <div class="space-y-4">
            <div>
                <label class="block font-medium mb-1 text-gray-700">Activity Type</label>
                <input :value="form.activityType" disabled class="w-full border rounded-lg p-2 bg-gray-200 text-gray-500 cursor-not-allowed" />
            </div>

            <VInput label="Name *" v-model="form.activityName" />
            <VInput label="Item *" v-model="form.activityItem" />
           
            <div class="grid grid-cols-2 gap-4">
                <VInput label="Price *" v-model.number="form.price" type="number" />
                <VInput label="Capacity *" v-model.number="form.capacity" type="number" />
            </div>

            <div class="grid grid-cols-2 gap-4">
                <VInput label="Start Date *" v-model="form.startDate" type="datetime-local" />
                <VInput label="End Date *" v-model="form.endDate" type="datetime-local" />
            </div>

            <div class="grid grid-cols-2 gap-4">
                <VSelect label="Start Location *" v-model="form.startLocation" :options="locationOptions" />
                <VSelect label="End Location *" v-model="form.endLocation" :options="locationOptions" />
            </div>

            <div class="flex justify-end gap-3 pt-4">
                <VButton color="secondary" @click="router.push(`/activities/${activityId}`)">Cancel</VButton>
                <VButton color="primary" @click="handleSubmit" :disabled="store.loading">Update</VButton>
            </div>
        </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useActivityStore } from '@/stores/activity.store'
import { usePlanStore } from '@/stores/plan/plan.store'
import { getCurrentUser, isAdmin } from '@/lib/rbac' // Pake RBAC asli
import { toast } from 'vue-sonner'
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VButton from '@/components/common/VButton.vue'

const route = useRoute()
const router = useRouter()
const store = useActivityStore()
const planStore = usePlanStore()
const activityId = route.params.id as string

const form = reactive({
    activityName: '', activityItem: '', activityType: '', capacity: 0, price: 0,
    startDate: '', endDate: '', startLocation: '', endLocation: ''
})
const locationOptions = reactive([] as {value: string, text: string}[])

const formatForInput = (dateStr: string) => {
    if(!dateStr) return '';
    const date = new Date(dateStr);
    const offset = date.getTimezoneOffset() * 60000;
    return (new Date(date.getTime() - offset)).toISOString().slice(0, 16);
}

onMounted(async () => {
    await planStore.fetchProvinces();
    planStore.provinces.forEach(p => locationOptions.push({ value: p.name, text: p.name }));

    await store.fetchActivityById(activityId);
    
    // VALIDASI KEPEMILIKAN LOKAL
    if (store.selectedActivity) {
        const currentUser = getCurrentUser();
        // Cek: Harus Admin ATAU Pemilik asli
        const isOwner = currentUser && currentUser.id === store.selectedActivity.userId;
        
        if (!isAdmin() && !isOwner) {
             toast.error("You are not authorized to edit this activity.");
             router.push('/activities');
             return;
        }

        const a = store.selectedActivity;
        Object.assign(form, {
            activityName: a.activityName, activityItem: a.activityItem, activityType: a.activityType,
            capacity: a.capacity, price: a.price, startLocation: a.startLocation, endLocation: a.endLocation,
            startDate: formatForInput(a.startDate), endDate: formatForInput(a.endDate)
        });
    }
})

const handleSubmit = async () => {
    if (new Date(form.startDate) >= new Date(form.endDate)) {
        toast.error("End Date must be after Start Date"); return;
    }
    const success = await store.updateActivity(activityId, form);
    if (success) router.push(`/activities/${activityId}`);
}
</script>