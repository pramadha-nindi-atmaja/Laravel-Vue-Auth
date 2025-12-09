<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <div class="text-center">
        <h2 class="text-3xl font-extrabold text-gray-900">Welcome back</h2>
        <p class="mt-2 text-sm text-gray-600">
          Sign in to your account to continue
        </p>
      </div>

      <form @submit.prevent="login" class="mt-8 space-y-6">
        <div v-if="errorMessage" class="rounded-md bg-red-50 p-4 mb-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm font-medium text-red-800">{{ errorMessage }}</p>
            </div>
          </div>
        </div>

        <div class="rounded-md shadow-sm -space-y-px">
          <div>
            <label for="email" class="sr-only">Email address</label>
            <input 
              id="email"
              v-model.trim="form.email"
              :class="['appearance-none rounded-none relative block w-full px-3 py-2 border focus:outline-none focus:z-10 sm:text-sm',
                      {'border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500': errors.email},
                      {'border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-green-500 focus:border-green-500': !errors.email}]"
              :disabled="isLoading"
              name="email"
              type="email"
              autocomplete="email"
              required
              placeholder="Email address"
              @input="validateField('email')"
            >
            <p v-if="errors.email" class="mt-2 text-sm text-red-600">{{ errors.email }}</p>
          </div>
          <div class="mt-4">
            <label for="password" class="sr-only">Password</label>
            <div class="relative">
              <input 
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                :class="['appearance-none rounded-none relative block w-full px-3 py-2 border focus:outline-none focus:z-10 sm:text-sm',
                        {'border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500': errors.password},
                        {'border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-green-500 focus:border-green-500': !errors.password}]"
                :disabled="isLoading"
                name="password"
                required
                placeholder="Password"
                @input="validateField('password')"
              >
              <button 
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <svg 
                  class="h-5 w-5 text-gray-400 hover:text-gray-500" 
                  :class="{'text-green-500': showPassword}"
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    v-if="showPassword"
                    stroke-linecap="round" 
                    stroke-linejoin="round" 
                    stroke-width="2" 
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path 
                    v-if="showPassword"
                    stroke-linecap="round" 
                    stroke-linejoin="round" 
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                  <path 
                    v-else
                    stroke-linecap="round" 
                    stroke-linejoin="round" 
                    stroke-width="2" 
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              </button>
            </div>
            <p v-if="errors.password" class="mt-2 text-sm text-red-600">{{ errors.password }}</p>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <input 
              id="remember-me" 
              name="remember-me" 
              type="checkbox"
              v-model="form.remember"
              class="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            >
            <label for="remember-me" class="ml-2 block text-sm text-gray-900">
              Remember me
            </label>
          </div>
        </div>

        <div>
          <button 
            type="submit"
            :disabled="isLoading || !isFormValid"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2"
            :class="isFormValid ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' : 'bg-gray-400 cursor-not-allowed'"
          >
            <span class="absolute left-0 inset-y-0 flex items-center pl-3">
              <svg 
                class="h-5 w-5" 
                :class="isFormValid ? 'text-green-500 group-hover:text-green-400' : 'text-gray-300'"
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 20 20" 
                fill="currentColor" 
                aria-hidden="true"
              >
                <path 
                  fill-rule="evenodd" 
                  d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" 
                  clip-rule="evenodd" 
                />
              </svg>
            </span>
            <span v-if="isLoading" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Signing in...
            </span>
            <span v-else>Sign in</span>
          </button>
        </div>
      </form>
      <div class="mt-6 text-center">
        <p class="text-sm text-gray-600">
          Don't have an account?
          <router-link to="/register" class="font-medium text-green-600 hover:text-green-500">
            Sign up
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'LoginForm',
  data() {
    return {
      form: {
        email: '',
        password: '',
        remember: false
      },
      errors: {
        email: '',
        password: ''
      },
      errorMessage: '',
      isLoading: false,
      showPassword: false,
      debounceTimer: null
    }
  },
  computed: {
    isFormValid() {
      return this.form.email && 
             this.form.password && 
             !this.errors.email && 
             !this.errors.password
    }
  },
  methods: {
    validateField(field) {
      // Clear previous error for this field
      this.errors[field] = ''
      
      // Debounce validation
      clearTimeout(this.debounceTimer)
      this.debounceTimer = setTimeout(() => {
        switch(field) {
          case 'email':
            if (!this.form.email) {
              this.errors.email = 'Email is required'
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
              this.errors.email = 'Please enter a valid email address'
            }
            break
          case 'password':
            if (!this.form.password) {
              this.errors.password = 'Password is required'
            } else if (this.form.password.length < 6) {
              this.errors.password = 'Password must be at least 6 characters'
            }
            break
        }
      }, 300)
    },
    async login() {
      if (!this.isFormValid) return
      
      this.isLoading = true
      this.errorMessage = ''
      
      try {
        const response = await axios.post('api/login', {
          email: this.form.email,
          password: this.form.password,
          remember: this.form.remember
        })
        
        const { token } = response.data.data
        localStorage.setItem('token', token)
        
        if (this.form.remember) {
          localStorage.setItem('email', this.form.email)
        } else {
          localStorage.removeItem('email')
        }
        
        this.$emit('setData')
        await this.$router.push({ name: "dashboard" })
        
      } catch (error) {
        this.errorMessage = error.response?.data?.error || 
                           'Login failed. Please check your credentials and try again.'
        
        if (error.response?.status === 429) {
          this.errorMessage = 'Too many login attempts. Please try again later.'
        }
      } finally {
        this.isLoading = false
      }
    }
  },
  created() {
    // Check for remembered email
    const rememberedEmail = localStorage.getItem('email')
    if (rememberedEmail) {
      this.form.email = rememberedEmail
      this.form.remember = true
    }
  },
  beforeDestroy() {
    clearTimeout(this.debounceTimer)
  }
}
</script>

<style scoped>
.appearance-none {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}
</style>