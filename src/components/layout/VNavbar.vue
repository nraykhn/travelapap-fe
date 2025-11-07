<template>
  <nav class="fixed top-0 left-0 right-0 bg-white shadow-md px-8 py-4 flex justify-between items-center z-10">
    <h1 class="text-2xl font-bold text-blue-700">TravelAPAP</h1>

    <div class="flex gap-6 text-lg">
      <RouterLink
        to="/"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/' }"
      >
        Home
      </RouterLink>

      <RouterLink
        to="/activities"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/activities' }"
      >
        Activities
      </RouterLink>

      <RouterLink
        to="/package"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/package' }"
      >
        Packages
      </RouterLink>

      <RouterLink
        to="/statistics"
        class="text-gray-600 hover:text-blue-700 font-medium transition-colors"
        :class="{ 'text-blue-700 border-b-2 border-blue-700 pb-1': $route.path === '/reports' }"
      >
        Reports
      </RouterLink>
    </div>
  </nav>
</template>
