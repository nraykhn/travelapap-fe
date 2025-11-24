<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-4 sm:px-16 pb-16">
    <div v-if="store.loading" class="text-center">Loading...</div>
    <div v-else-if="store.error" class="text-center text-red-500">{{ store.error }}</div>
    
    <div v-else-if="store.selectedActivity">
        <div class="flex justify-between items-center mb-6">
            <h1 class="text-3xl font-bold text-gray-800">{{ store.selectedActivity.activityName }}</h1>
            <div class="flex gap-2">
                <VButton color="secondary" @click="router.push('/activities')">Back</VButton>
                <VButton color="primary" @click="router.push(`/activities/${activityId}/edit`)">Edit</VButton>
                <VButton color="danger" @click="showDeleteModal = true">Delete</VButton>
            </div>
        </div>

        <section class="bg-white rounded-2xl shadow-md overflow-hidden p-6 max-w-4xl mx-auto">
            <div class="grid grid-cols-2 gap-6">
                <div><strong>ID:</strong> {{ store.selectedActivity.id }}</div>
                <div><strong>Type:</strong> {{ store.selectedActivity.activityType }}</div>
                <div><strong>Item:</strong> {{ store.selectedActivity.activityItem }}</div>
                <div><strong>Price:</strong> Rp {{ store.selectedActivity.price.toLocaleString('id-ID') }}</div>
                <div><strong>Capacity:</strong> {{ store.selectedActivity.capacity }}</div>
                <div><strong>Start:</strong> {{ formatDateTime(store.selectedActivity.startDate) }}</div>
                <div><strong>End:</strong> {{ formatDateTime(store.selectedActivity.endDate) }}</div>
                <div><strong>Route:</strong> {{ store.selectedActivity.startLocation }} -> {{ store.selectedActivity.endLocation }}</div>
            </div>
        </section>
    </div>

    <VConfirmationModal 
        :visible="showDeleteModal"
        title="Delete Activity"
        message="Are you sure? This action cannot be undone if dependencies exist."
        @cancel="showDeleteModal = false"
        @confirm="handleDelete"
    />
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useActivityStore } from '@/stores/activity.store'
import VButton from '@/components/common/VButton.vue'
import VConfirmationModal from '@/components/common/VConfirmationModal.vue'

const route = useRoute()
const router = useRouter()
const store = useActivityStore()
const activityId = route.params.id as string
const showDeleteModal = ref(false)

const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('en-GB')

onMounted(() => {
    store.fetchActivityById(activityId)
})

const handleDelete = async () => {
    showDeleteModal.value = false
    await store.deleteActivity(activityId)
    // Jika sukses (cek jika error store null), redirect
    if (!store.error) {
        router.push('/activities')
    }
}
</script>