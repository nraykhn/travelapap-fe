<template>
  <main class="bg-blue-50 min-h-screen pt-28 px-16 pb-16">
    <h1 class="text-3xl font-bold text-gray-800 mb-6">Create New Package</h1>

    <section class="bg-white rounded-2xl shadow-md overflow-hidden max-w-3xl mx-auto">
      <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3">
        <h2 class="text-white font-semibold text-lg">Package Information</h2>
      </div>

      <div class="p-6 space-y-5">
        <VInput 
          label="Package Name *" 
          v-model="form.packageName" 
          placeholder="Masukkan nama package" 
        />
        
        <VInput 
          label="User ID *" 
          v-model="form.userId" 
          placeholder="Masukkan User ID" 
        />
        
        <VInput 
          label="Start Date *" 
          v-model="form.startDate" 
          type="datetime-local" 
        />
        
        <VInput 
          label="End Date *" 
          v-model="form.endDate" 
          type="datetime-local" 
        />
        
        <VInput 
          label="Quota *" 
          v-model.number="form.quota" 
          type="number" 
          :min="1" 
        />

        <!-- Debug info - hapus setelah selesai testing -->
        <div class="text-xs text-gray-500 p-2 bg-gray-100 rounded">
          <p>Package Name: {{ form.packageName }}</p>
          <p>User ID: {{ form.userId }}</p>
          <p>Start Date: {{ form.startDate }}</p>
          <p>End Date: {{ form.endDate }}</p>
          <p>Quota: {{ form.quota }}</p>
        </div>

        <div class="flex justify-end gap-3 pt-6">
          <VButton color="primary" @click="handleSubmit">Create Package</VButton>
          <VButton color="danger" @click="cancel">Cancel</VButton>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { usePackageStore } from '@/stores/package/package.store'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'

const router = useRouter()
const packageStore = usePackageStore()

const form = reactive({
  packageName: '',
  userId: '',
  quota: 1,
  startDate: '',
  endDate: ''
})

const handleSubmit = async () => {
  if (packageStore.loading) return
  console.log('Form values:', JSON.stringify(form, null, 2))
  
  // Validasi form
  if (!form.packageName || form.packageName.trim() === '') { // [cite: 453]
    alert('Package name wajib diisi!')
    return
  }
  if (!form.userId || form.userId.trim() === '') { // [cite: 457]
    alert('User ID wajib diisi!')
    return
  }
  
  if (!form.startDate || form.startDate.trim() === '') { // [cite: 461]
    alert('Start date wajib diisi!')
    return
  }
  if (!form.endDate || form.endDate.trim() === '') { // [cite: 465]
    alert('End date wajib diisi!')
    return
  }
  
  if (!form.quota || form.quota < 1) {
    alert('Quota minimal 1!')
    return
  }

  // Format datetime ke ISO string yang benar
  // const formatDateTime = (dateStr: string) => {
  //   if (!dateStr) return ''
  //   return dateStr.length === 16 ? `${dateStr}:00` : dateStr
  // }

  const payload = {
    packageName: form.packageName.trim(),
    userId: form.userId.trim(),
    quota: Number(form.quota),
    startDate: form.startDate,
    endDate: form.endDate
  }

  console.log('Payload yang dikirim:', JSON.stringify(payload, null, 2))
  
  try {
    await packageStore.createPackage(payload)
    await packageStore.fetchPackages()
    router.push('/package')
  } catch (error) {
    console.error('Error creating package:', error)
  }
}

const cancel = () => {
  router.push('/package')
}
</script>