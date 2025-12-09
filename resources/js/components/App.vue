<template>
  <div>
    <nav class="bg-green-600 shadow-lg">
      <div class="max-w-7xl mx-auto py-3 px-3 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between flex-wrap">
          <div class="w-0 flex-1 flex items-center">
            <router-link :to="{ name: 'dashboard' }" class="flex items-center">
              <p class="ml-3 font-medium text-white truncate">
                <span class="md:hidden">Sample Vue Js + Laravel!</span>
                <span class="hidden md:inline">Implementation of login, get data, vuex with laravel and vuejs</span>
              </p>
            </router-link>
          </div>
          <div class="flex items-center space-x-2">
            <template v-if="!isAuthenticated">
              <router-link 
                :to="{ name: 'login' }" 
                class="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-green-600 bg-white hover:bg-green-50 transition duration-150"
              >
                Login
              </router-link>
            </template>
            <template v-else>
              <router-link 
                :to="{ name: 'dashboard' }" 
                class="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-green-600 bg-white hover:bg-green-50 transition duration-150"
                :class="{ 'bg-green-50': $route.name === 'dashboard' }"
              >
                Dashboard
              </router-link>
              <router-link 
                :to="{ name: 'profile' }" 
                class="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-green-600 bg-white hover:bg-green-50 transition duration-150"
                :class="{ 'bg-green-50': $route.name === 'profile' }"
              >
                Profile
              </router-link>
              <button 
                @click="handleLogout" 
                class="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition duration-150"
              >
                Logout
              </button>
            </template>
          </div>
        </div>
      </div>
    </nav>
    <div v-if="loading" class="fixed top-0 left-0 right-0 z-50">
      <div class="bg-green-600 h-1">
        <div class="bg-white h-1 w-1/3 animate-loading"></div>
      </div>
    </div>
    <main class="content max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <router-view></router-view>
    </main>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'App',
  data() {
    return {
      loading: false
    }
  },
  computed: {
    isAuthenticated() {
      return !!localStorage.getItem('token')
    }
  },
  methods: {
    async handleLogout() {
      try {
        this.loading = true
        await axios.post('api/logout')
        localStorage.removeItem('token')
        this.$router.push({ name: 'login' })
      } catch (error) {
        console.error('Logout failed:', error)
      } finally {
        this.loading = true
      }
    }
  },
  watch: {
    $route() {
      // Reset loading state on route change
      this.loading = false
    }
  }
}
</script>

<style scoped>
.animate-loading {
  animation: loading 1s infinite linear;
}

@keyframes loading {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(400%);
  }
}
</style>