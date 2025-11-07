import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import PackagesView from '@/views/packages/PackagesView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    // { path: '/activities', name: 'activities', component: () => import('@/views/activities/ActivitiesView.vue') },
    { path: '/package', name: 'packages', component: PackagesView },
    { path: '/package/:id', name: 'PackageDetail', component: () => import('@/views/packages/PackageDetailView.vue')},
    { path: '/package/create', name: 'PackageCreate', component: () => import('@/views/packages/PackageCreateView.vue') },
    {path: '/package/:id/edit', name: 'PackageEdit', component: () => import('@/views/packages/PackageEditView.vue')},
    {path: '/package/:id/plan/create', name: 'PlanCreate', component: () => import('@/views/plan/PlanCreateView.vue')},
    {path: '/plan/:id', name: 'PlanDetail', component: () => import('@/views/plan/PlanDetailView.vue')},
    {path: '/plan/:id/edit', name: 'PlanEdit',component: () => import('@/views/plan/PlanEditView.vue')},
    { 
      path: '/statistics', 
      name: 'Statistics', 
      component: () => import('@/views/StatisticView.vue') 
    },
  ],
})

export default router
