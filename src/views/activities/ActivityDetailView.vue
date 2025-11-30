<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <div v-if="store.loading" class="text-center pt-10 text-gray-500">Loading...</div>
    
    <div v-else-if="store.error" class="text-center text-red-500 pt-10">{{ store.error }}</div>
   
    <div v-else-if="store.selectedActivity">
        <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <h1 class="text-3xl font-bold text-gray-800">{{ store.selectedActivity.activityName }}</h1>
            
            <div class="flex gap-2">
                <VButton color="secondary" @click="router.push('/activities')">Back</VButton>
                
                <template v-if="canModifyLocal(store.selectedActivity.userId) && !store.selectedActivity.isDeleted">
                    <VButton color="primary" @click="router.push(`/activities/${activityId}/edit`)">Edit</VButton>
                    <VButton color="danger" @click="showDeleteModal = true">Delete</VButton>
                </template>
            </div>
        </div>

        <section class="bg-white rounded-2xl shadow-md overflow-hidden p-6 max-w-4xl mx-auto">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700">
                <div><strong class="text-gray-900">ID:</strong> {{ store.selectedActivity.id }}</div>
                <div><strong class="text-gray-900">Type:</strong> {{ store.selectedActivity.activityType }}</div>
                <div><strong class="text-gray-900">Item:</strong> {{ store.selectedActivity.activityItem }}</div>
                <div><strong class="text-gray-900">Price:</strong> Rp {{ store.selectedActivity.price.toLocaleString('id-ID') }}</div>
                <div><strong class="text-gray-900">Capacity:</strong> {{ store.selectedActivity.capacity }}</div>
                <div><strong class="text-gray-900">Start:</strong> {{ formatDateTime(store.selectedActivity.startDate) }}</div>
                <div><strong class="text-gray-900">End:</strong> {{ formatDateTime(store.selectedActivity.endDate) }}</div>
                <div class="md:col-span-2"><strong class="text-gray-900">Route:</strong> {{ store.selectedActivity.startLocation }} ➝ {{ store.selectedActivity.endLocation }}</div>
            </div>
        </section>
    </div>

    <VConfirmationModal
        :visible="showDeleteModal"
        title="Delete Activity"
        message="Are you sure you want to delete this activity? This action cannot be undone if there are dependencies."
        @cancel="showDeleteModal = false"
        @confirm="handleDelete"
    />
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useActivityStore } from '@/stores/activity.store'
// Pastikan path ini benar sesuai struktur folder Anda (utils atau lib)
import { getCurrentUser, isAdmin } from '@/lib/rbac' 
import VButton from '@/components/common/VButton.vue'
import VConfirmationModal from '@/components/common/VConfirmationModal.vue'

const route = useRoute()
const router = useRouter()
const store = useActivityStore()
const activityId = route.params.id as string
const showDeleteModal = ref(false)

/**
 * LOGIKA UTAMA: Menentukan apakah tombol Edit/Delete muncul.
 * * @param activityUserId ID dari user yang membuat activity ini (dari Backend)
 */
const canModifyLocal = (activityUserId: string) => {
    // 1. Jika Superadmin, BOLEH (Tombol muncul untuk semua activity)
    if (isAdmin()) return true;

    // 2. Ambil user yang sedang login
    const currentUser = getCurrentUser();

    // 3. Jika Customer: currentUser.id tidak akan sama dengan activityUserId (milik vendor). -> FALSE
    // 4. Jika Vendor Pemilik: currentUser.id === activityUserId. -> TRUE
    // 5. Jika Vendor Lain: currentUser.id !== activityUserId. -> FALSE
    return currentUser && currentUser.id === activityUserId;
}

const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    })
}

onMounted(() => {
    store.fetchActivityById(activityId)
})

const handleDelete = async () => {
    showDeleteModal.value = false;
    await store.deleteActivity(activityId);
    
    // Jika tidak ada error, redirect ke halaman list
    if (!store.error) {
        router.push('/activities');
    }
}
</script>