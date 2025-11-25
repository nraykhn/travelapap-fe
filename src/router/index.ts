import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import PackagesView from '@/views/packages/PackagesView.vue'
import LoyaltyCustomerView from '@/views/loyalty/LoyaltyCustomerView.vue'
import LoyaltyAdminCreateView from '@/views/loyalty/LoyaltyAdminCreateView.vue'
import LoyaltyAdminEditView from '@/views/loyalty/LoyaltyAdminEditView.vue'
import { toast } from 'vue-sonner'
import { useAuthStore } from '@/stores/auth.store'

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
    {path: '/statistics', name: 'Statistics', component: () => import('@/views/StatisticView.vue')},
    {path: '/activities', name: 'ActivitiesList', component: () => import('@/views/activities/ActivitiesView.vue')},
    {path: '/activities/create', name: 'ActivityCreate', component: () => import('@/views/activities/ActivityCreateView.vue')},
    {path: '/activities/:id', name: 'ActivityDetail', component: () => import('@/views/activities/ActivityDetailView.vue')},
    {path: '/activities/:id/edit', name: 'ActivityEdit', component: () => import('@/views/activities/ActivityEditView.vue')},
    {
      path: '/loyalty',
      name: 'LoyaltyCustomer',
      component: LoyaltyCustomerView
    },
    {
      path: '/loyalty/create',
      name: 'LoyaltyCreate',
      component: LoyaltyAdminCreateView
    },
    {
      path: '/loyalty/:id/edit',
      name: 'LoyaltyEdit',
      component: LoyaltyAdminEditView
    },
  ],
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  // --- 1. TANGKAP TOKEN DARI REDIRECT LOGIN ---
  const tokenFromUrl = to.query.token as string | undefined;
  if (tokenFromUrl) {
    // Simpan ke Pinia (sekaligus localStorage)
    authStore.setToken(tokenFromUrl);

    // Hapus token dari URL agar bersih
    const query = { ...to.query };
    delete query.token;

    return next({ path: to.path, query: query, replace: true });
  }

  // --- 2. PROTEKSI HALAMAN (RBAC) ---
  const publicPaths = ['/']; // Home public
  
  // Jika halaman butuh login & user belum login
  if (!publicPaths.includes(to.path) && !authStore.isLoggedIn) {
    // URL Login Teman (Port 5173 sesuai info)
    const AUTH_FE_URL = 'http://localhost:5175'; 
    
    // Kirim URL saat ini agar bisa balik lagi nanti
    const currentUrl = window.location.href; 
    
    // Redirect ke Login Teman
    window.location.href = `${AUTH_FE_URL}/login?next=${currentUrl}`;
    return;
  }

  next();
});

export default router
