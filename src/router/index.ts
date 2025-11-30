import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import PackagesView from '@/views/packages/PackagesView.vue'
import LoyaltyCustomerView from '@/views/loyalty/LoyaltyCustomerView.vue'
import LoyaltyAdminCreateView from '@/views/loyalty/LoyaltyAdminCreateView.vue'
import LoyaltyAdminEditView from '@/views/loyalty/LoyaltyAdminEditView.vue'
import { toast } from 'vue-sonner'
import { useAuthStore } from '@/stores/auth.store'
import { isAdmin, isAuthenticated, isRole, UserRole } from '@/lib/rbac'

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
  const authStore = useAuthStore(); // Gunakan store di sini

  // --- 1. TANGKAP TOKEN DARI REDIRECT LOGIN ---
  const token = to.query.token as string | undefined;
  const userStr = to.query.user as string | undefined;

  if (token) {
    let userObj = null;
    if (userStr) {
      try {
         userObj = JSON.parse(decodeURIComponent(userStr));
      } catch (e) {
         console.error("Error parsing user data", e);
      }
    }

    // 🔥 PENTING: Update state Pinia agar Navbar berubah tanpa refresh
    authStore.setAuth(token, userObj);

    // Bersihkan URL
    const { token: _, user: __, ...queryWithoutTokenAndUser } = to.query;
    return next({ path: to.path, query: queryWithoutTokenAndUser, replace: true });
  }

  // --- 2. LOGIKA PROTEKSI ---
  const publicPaths = new Set(['/']);
  const protectedPaths = ['/package', '/plan', '/statistics','/activities','/loyalty'];
  
  // Gunakan getter dari store, bukan function manual
  const auth = authStore.isAuthenticated; 

  if (!auth && protectedPaths.some(p => to.path.startsWith(p)) && !publicPaths.has(to.path)) {
    toast.error('You are not authorized to see this page.');
    const fullNextUrl = `${window.location.origin}${to.fullPath}`; 
    return next(`/login?next=${encodeURIComponent(fullNextUrl)}`);
  }

  if (publicPaths.has(to.path)) return next();

  // 👮 RBAC rules tetap sama, gunakan logic Anda
  if (to.name === 'LoyaltyCreate' && !isAdmin()) {
    toast.error('Access Forbidden: Admin Only');
    return next('/loyalty'); 
  }
  if (to.name === 'LoyaltyEdit' && !isAdmin()) {
    toast.error('Access Forbidden: Admin Only');
    return next('/loyalty');
  }

  next();
});



export default router
