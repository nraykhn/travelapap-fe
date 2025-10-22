<script setup lang="ts">
import { RouterView } from 'vue-router'
import { Toaster } from 'vue-sonner'
import VNavbar from '@/components/layout/VNavbar.vue'
</script>

<template>
  <div class="min-h-screen bg-blue-50">
    <Toaster position="top-center" richColors />
    <VNavbar />
    <RouterView />
  </div>
</template>
