<template>
  <div>
    <div class="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
      <div class="px-4 py-5 sm:px-6">
        <div>
          <h3 class="text-lg leading-6 font-medium text-gray-900">Dashboard</h3>
          <p class="mt-1 max-w-2xl text-sm text-gray-500">Welcome back, {{ user?.name || 'User' }}!</p>
        </div>
      </div>
      <div class="border-t border-gray-200">
        <dl v-if="loading">
          <div class="bg-gray-50 px-4 py-5 sm:px-6">
            <div class="flex justify-center">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            </div>
          </div>
        </dl>
        <dl v-else-if="error">
          <div class="bg-red-50 px-4 py-5 sm:px-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-red-800">{{ error }}</p>
              </div>
              <div class="ml-auto pl-3">
                <button @click="retryFetch" class="text-sm text-red-600 hover:text-red-800 font-medium">
                  Retry
                </button>
              </div>
            </div>
          </div>
        </dl>
        <dl v-else-if="user" class="divide-y divide-gray-200">
          <div class="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">Name</dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{{ user.name }}</dd>
          </div>
          <div class="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">Email</dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{{ user.email }}</dd>
          </div>
          <div class="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">Member Since</dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              {{ new Date(user.created_at).toLocaleDateString() }}
            </dd>
          </div>
        </dl>
      </div>
    </div>
    
    <div class="bg-white shadow overflow-hidden sm:rounded-lg">
      <div class="px-4 py-5 sm:px-6">
        <div class="flex justify-between items-center">
          <div>
            <h3 class="text-lg leading-6 font-medium text-gray-900">Subject List</h3>
            <p class="mt-1 max-w-2xl text-sm text-gray-500">Available subjects. Enroll to access course materials.</p>
          </div>
          <button 
            @click="refreshSubjects" 
            class="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            <svg class="h-4 w-4 mr-1" :class="{ 'animate-spin': subjectsLoading }" viewBox="0 0 24 24" fill="none">
              <path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>
      <div class="border-t border-gray-200">
        <div v-if="subjectsLoading" class="bg-gray-50 px-4 py-8 sm:px-6 text-center">
          <div class="flex justify-center">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        </div>
        <div v-else-if="subjectsError" class="bg-red-50 px-4 py-5 sm:px-6 text-center">
          <p class="text-red-500">{{ subjectsError }}</p>
          <button @click="refreshSubjects" class="mt-2 text-sm text-red-600 hover:text-red-800 font-medium">
            Try Again
          </button>
        </div>
        <div v-else-if="!getAllSubjects.length" class="bg-gray-50 px-4 py-5 sm:px-6 text-center">
          <p class="text-gray-500">No subjects available.</p>
        </div>
        <ul v-else class="divide-y divide-gray-200">
          <li v-for="(item, index) in getAllSubjects" :key="item.id" class="px-4 py-4 sm:px-6 hover:bg-gray-50 transition duration-150">
            <div class="flex items-center">
              <div class="min-w-6 mr-4 text-gray-500">{{ index + 1 }}.</div>
              <div class="flex-1">
                <p class="text-sm font-medium text-gray-900">{{ item.name }}</p>
                <p v-if="item.description" class="mt-1 text-sm text-gray-500">{{ item.description }}</p>
              </div>
              <div class="ml-4">
                <button 
                  v-if="!isEnrolled(item.id)"
                  @click="enrollInSubject(item.id)"
                  :disabled="enrollingSubject === item.id"
                  class="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  <span v-if="enrollingSubject === item.id" class="mr-1">
                    <svg class="animate-spin -ml-1 mr-1 h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </span>
                  {{ enrollingSubject === item.id ? 'Enrolling...' : 'Enroll' }}
                </button>
                <button 
                  v-else
                  @click="unenrollFromSubject(item.id)"
                  :disabled="unenrollingSubject === item.id"
                  class="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                >
                  <span v-if="unenrollingSubject === item.id" class="mr-1">
                    <svg class="animate-spin -ml-1 mr-1 h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </span>
                  {{ unenrollingSubject === item.id ? 'Unenrolling...' : 'Unenroll' }}
                </button>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { mapGetters, mapState } from 'vuex'

export default {
  name: 'Dashboard',
  data() {
    return {
      user: null,
      loading: true,
      error: null,
      subjectsLoading: false,
      subjectsError: null,
      enrollingSubject: null,
      unenrollingSubject: null,
      userSubjects: []
    }
  },
  created() {
    this.initializeDashboard()
  },
  methods: {
    async initializeDashboard() {
      await Promise.all([
        this.fetchUserData(),
        this.fetchSubjects(),
        this.fetchUserSubjects()
      ])
    },
    async fetchSubjects() {
      try {
        this.subjectsLoading = true
        this.subjectsError = null
        await this.$store.dispatch('subject/fetchSubjects')
      } catch (error) {
        console.error('Error fetching subjects:', error)
        this.subjectsError = 'Failed to load subjects. Please try again.'
      } finally {
        this.subjectsLoading = false
      }
    },
    async fetchUserData() {
      try {
        this.loading = true
        this.error = null
        
        const token = localStorage.getItem('token')
        if (!token) {
          throw new Error('No authentication token found')
        }

        const response = await axios.get('api/user', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        })
        
        this.user = response.data
      } catch (error) {
        console.error('Error fetching user data:', error)
        this.error = error.response?.data?.message || 'Failed to load user data'
        if (error.response?.status === 401) {
          this.$router.push('/login')
        }
      } finally {
        this.loading = false
      }
    },
    async fetchUserSubjects() {
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          throw new Error('No authentication token found')
        }

        const response = await axios.get('api/user/subjects', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        })
        
        this.userSubjects = response.data.data
      } catch (error) {
        console.error('Error fetching user subjects:', error)
      }
    },
    async enrollInSubject(subjectId) {
      try {
        this.enrollingSubject = subjectId
        await this.$store.dispatch('subject/enrollInSubject', subjectId)
        // Refresh user subjects
        await this.fetchUserSubjects()
        // Show success message
        this.$toast.success('Successfully enrolled in subject!')
      } catch (error) {
        console.error('Error enrolling in subject:', error)
        this.$toast.error(error.response?.data?.message || 'Failed to enroll in subject')
      } finally {
        this.enrollingSubject = null
      }
    },
    async unenrollFromSubject(subjectId) {
      try {
        this.unenrollingSubject = subjectId
        await this.$store.dispatch('subject/unenrollFromSubject', subjectId)
        // Refresh user subjects
        await this.fetchUserSubjects()
        // Show success message
        this.$toast.success('Successfully unenrolled from subject!')
      } catch (error) {
        console.error('Error unenrolling from subject:', error)
        this.$toast.error(error.response?.data?.message || 'Failed to unenroll from subject')
      } finally {
        this.unenrollingSubject = null
      }
    },
    refreshSubjects() {
      this.initializeDashboard()
    },
    retryFetch() {
      this.fetchUserData()
    },
    isEnrolled(subjectId) {
      return this.userSubjects.some(subject => subject.id === subjectId)
    }
  },
  computed: {
    ...mapGetters({
      getAllSubjects: 'subject/getSubjects'
    }),
    ...mapState({
      storeLoading: state => state.loading,
      storeError: state => state.error
    })
  }
}
</script>