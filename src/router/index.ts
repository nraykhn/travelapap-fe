import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import PackagesView from '@/views/packages/PackagesView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    // rute kosong untuk nanti:
    // { path: '/activities', name: 'activities', component: () => import('@/views/activities/ActivitiesView.vue') },
    { path: '/package', name: 'packages', component: PackagesView },
    // { path: '/reports', name: 'reports', component: () => import('@/views/reports/ReportsView.vue') },
  ],
})

export default router
