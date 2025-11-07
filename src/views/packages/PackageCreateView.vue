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
import { toast } from 'vue-sonner'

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
  
  if (!form.packageName || form.packageName.trim() === '') { 
    toast.error('Package name wajib diisi!')
    return
  }
  if (!form.userId || form.userId.trim() === '') {
    toast.error('User ID wajib diisi!')
    return
  }
  
  if (!form.startDate || form.startDate.trim() === '') { 
    toast.error('Start date wajib diisi!')
    return
  }
  if (!form.endDate || form.endDate.trim() === '') { 
    toast.error('End date wajib diisi!')
    return
  }
  
  if (!form.quota || form.quota < 1) {
    toast.error('Quota minimal 1!')
    return
  }

  const startDate = new Date(form.startDate)
  const endDate = new Date(form.endDate)

  if (endDate < startDate) {
    toast.error('End date tidak boleh lebih awal dari start date!')
    return
  }

  const payload = {
    packageName: form.packageName.trim(),
    userId: form.userId.trim(),
    quota: Number(form.quota),
    startDate: form.startDate,
    endDate: form.endDate,
  }

  console.log('Payload yang dikirim:', JSON.stringify(payload, null, 2))
  
  try {
    await packageStore.createPackage(payload)
    toast.success('Package berhasil dibuat!')
    await packageStore.fetchPackages()
    router.push('/package')
  } catch (error) {
    console.error('Error creating package:', error)
    toast.error('Gagal membuat package. Silakan coba lagi.')
  }
}

const cancel = () => {
  router.push('/package')
}
</script>