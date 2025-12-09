<template>
  <div>
    <div class="bg-white shadow overflow-hidden sm:rounded-lg">
      <div class="px-4 py-5 sm:px-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900">Profile Information</h3>
        <p class="mt-1 max-w-2xl text-sm text-gray-500">Update your personal information here.</p>
      </div>
      <div class="border-t border-gray-200">
        <form @submit.prevent="updateProfile">
          <div class="bg-white px-4 py-5 sm:p-6">
            <div class="grid grid-cols-6 gap-6">
              <div class="col-span-6 sm:col-span-3">
                <label for="name" class="block text-sm font-medium text-gray-700">Full Name</label>
                <input 
                  v-model="form.name" 
                  type="text" 
                  id="name" 
                  autocomplete="name" 
                  class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  :class="{ 'border-red-300': errors.name }"
                >
                <p v-if="errors.name" class="mt-2 text-sm text-red-600">{{ errors.name[0] }}</p>
              </div>

              <div class="col-span-6 sm:col-span-3">
                <label for="email" class="block text-sm font-medium text-gray-700">Email Address</label>
                <input 
                  v-model="form.email" 
                  type="text" 
                  id="email" 
                  autocomplete="email" 
                  class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  :class="{ 'border-red-300': errors.email }"
                >
                <p v-if="errors.email" class="mt-2 text-sm text-red-600">{{ errors.email[0] }}</p>
              </div>
            </div>
          </div>
          <div class="px-4 py-3 bg-gray-50 text-right sm:px-6">
            <button
              type="submit"
              :disabled="loading"
              class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
              <span v-if="loading" class="mr-2">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </span>
              {{ loading ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'Profile',
  data() {
    return {
      form: {
        name: '',
        email: ''
      },
      errors: {},
      loading: false
    }
  },
  computed: {
    ...mapState({
      user: state => state.user
    })
  },
  created() {
    this.initializeForm()
  },
  methods: {
    ...mapActions(['updateProfile']),
    initializeForm() {
      if (this.user) {
        this.form.name = this.user.name
        this.form.email = this.user.email
      }
    },
    async updateProfile() {
      this.loading = true
      this.errors = {}
      
      try {
        await this.$store.dispatch('updateProfile', this.form)
        this.$toast.success('Profile updated successfully!')
      } catch (error) {
        if (error.response?.status === 422) {
          // Validation errors
          this.errors = error.response.data.data
        } else {
          this.$toast.error(error.response?.data?.message || 'Failed to update profile')
        }
      } finally {
        this.loading = false
      }
    }
  },
  watch: {
    user: {
      handler() {
        this.initializeForm()
      },
      immediate: true
    }
  }
}
</script>