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

router.beforeEach((to, _, next) => {


  const token = to.query.token as string | undefined;
  const user = to.query.user as string | undefined;

  if (token) {
    // Save the token (e.g., in Pinia store or local storage)
    localStorage.setItem('token', token);

    // Save the user in localStorage if it exists
    if (user) {
      const parsedUser = JSON.parse(decodeURIComponent(user));
      localStorage.setItem('user', JSON.stringify(parsedUser));
    }

    // Remove the token and user from the URL for security purposes
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { token: _, user: __, ...queryWithoutTokenAndUser } = to.query;
    return next({ path: to.path, query: queryWithoutTokenAndUser, replace: true });
  }
  // const publicPaths = new Set(['/', '/login', '/register']);
  // const protectedPaths = ['/vehicles', '/bookings', '/user-management','/profile/me'];
  // const auth = isAuthenticated();

  // // 🔒 Redirect unauthenticated users trying to access protected routes
  // if (!auth && protectedPaths.some(p => to.path.startsWith(p)) && !publicPaths.has(to.path)) {
  //   toast.error('You are not authorized to see this page.');
  //   const fullNextUrl = `${window.location.origin}${to.fullPath}`; // Include the full URL
  //   return next(`/login?next=${encodeURIComponent(fullNextUrl)}`);
  // }

  // // 🏠 Allow public routes
  // if (publicPaths.has(to.path)) return next();

  // // 👮 RBAC rules
  // if (to.path === '/profiles' && !isAdmin()) {
  //   toast.error('Forbidden');
  //   return next('/');
  // }

  // if (to.path === '/profiles/add' && !isAdmin()) {
  //   toast.error('Forbidden');
  //   return next('/');
  // }

  // if (to.path === '/user-management' && !isAdmin()) {
  //   toast.error('You are not authorized to view this page.');
  //   return next('/');
  // }
  // if (to.path === '/customer' && isRole(UserRole.CUSTOMER)) {
  //   toast.error('You are not authorized to view this page.');
  //   return next('/');
  // }
  // if (to.path.startsWith('/vehicles') && (!isRole(UserRole.RENTAL_VENDOR) && !isRole(UserRole.SUPERADMIN))) {
  //   toast.error('You are not authorized to view this page.');
  //   return next('/');
  // }

  // // ✅ Default allow
  next();
});
export default router
